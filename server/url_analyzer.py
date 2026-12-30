from __future__ import annotations

import ipaddress
import json
import os
import re
import socket
import urllib.parse
from typing import Any

import httpx
from bs4 import BeautifulSoup

DEFAULT_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

BROWSER_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7",
}

BOT_CHALLENGE_MARKERS = (
    "just a moment",
    "verify you are human",
    "cf-browser-verification",
    "captcha",
    "access denied",
)


def _normalize_url(raw: str) -> str:
    cleaned = raw.strip()
    if cleaned and not re.match(r"^https?://", cleaned, re.IGNORECASE):
        cleaned = f"https://{cleaned}"
    return cleaned


def _is_safe_public_url(url: str) -> tuple[bool, str]:
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme not in ("http", "https"):
        return False, "http:// 또는 https:// 형식의 주소를 입력해 주세요."
    host = parsed.hostname
    if not host or "." not in host:
        return False, "유효한 웹사이트 도메인 주소를 입력해 주세요. (예: stripe.com)"
    if host.lower() in ("localhost", "127.0.0.1", "0.0.0.0", "::1"):
        return False, "로컬 내부 주소는 보안상 분석할 수 없습니다."
    try:
        infos = socket.getaddrinfo(host, None)
        for info in infos:
            ip = ipaddress.ip_address(info[4][0])
            if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved:
                return False, "사설 네트워크 주소는 보안상 분석할 수 없습니다."
    except Exception:
        pass
    return True, ""


def _extract_colors(html: str, soup: BeautifulSoup) -> list[str]:
    colors: list[str] = []
    theme_meta = soup.find("meta", attrs={"name": re.compile(r"theme-color", re.I)})
    if theme_meta and theme_meta.get("content"):
        m = re.search(r"#([0-9a-fA-F]{6})\b", str(theme_meta["content"]))
        if m:
            colors.append(f"#{m.group(1).lower()}")

    for hx in re.findall(r"#([0-9a-fA-F]{6})\b", html):
        low = f"#{hx.lower()}"
        if low in (
            "#000000",
            "#ffffff",
            "#111111",
            "#222222",
            "#333333",
            "#eeeeee",
            "#f5f5f5",
            "#fafafa",
        ):
            continue
        if low not in colors:
            colors.append(low)
        if len(colors) >= 4:
            break
    return colors


def _tavily_lookup(url: str) -> str:
    tavily_key = os.getenv("TAVILY_API_KEY", "").strip()
    if not tavily_key:
        return ""
    try:
        from tavily import TavilyClient

        client = TavilyClient(api_key=tavily_key)
        host = urllib.parse.urlparse(url).hostname or url
        res = client.search(
            query=f"{host} official website design brand overview",
            max_results=3,
            search_depth="basic",
        )
        snippets = []
        for item in res.get("results", []):
            snippets.append(f"{item.get('title', '')}: {item.get('content', '')[:300]}")
        return "\n".join(snippets)
    except Exception:
        return ""


def _synthesize_style_with_gemini(url: str, context_text: str, raw_colors: list[str]) -> dict[str, Any] | None:
    api_key = (os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or "").strip()
    if not api_key:
        return None
    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)
        prompt = (
            f"Analyze this reference website for a web design studio user (answer strictly in Korean JSON).\n"
            f"URL: {url}\n"
            f"Extracted Context:\n{context_text[:2000]}\n"
            f"Detected Hex Colors: {raw_colors}\n\n"
            "Return ONLY valid JSON with keys:\n"
            '- "title": short site/brand name\n'
            '- "description": 1-2 sentence Korean summary of its design vibe, layout, and tone\n'
            '- "stylePreset": one of "dark-futuristic", "cyber-luxury", "spatial-minimal", "neon-editorial"\n'
            '- "colors": array of 2 to 3 harmonious hex colors (#xxxxxx) suited for a dark futuristic redesign inspired by this site\n'
            '- "recommendedConcept": 1 concise Korean prompt sentence ready to generate a website inspired by this site\n'
        )
        response = client.models.generate_content(
            model=DEFAULT_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.4,
            ),
        )
        parsed = json.loads((response.text or "").strip())
        if isinstance(parsed, dict) and parsed.get("title"):
            return parsed
    except Exception:
        pass
    return None


def analyze_reference_url(raw_url: str) -> dict[str, Any]:
    """
    3-tier safe reference URL analyzer:
    1) Direct HTTP fetch via httpx + BeautifulSoup (stops immediately if bot-challenge/403).
    2) Legitimate Tavily public web search summary if direct fetch is refused.
    3) Gemini Korean design-style synthesis so non-designers get actionable colors & concept.
    """
    url = _normalize_url(raw_url)
    ok, reason = _is_safe_public_url(url)
    if not ok:
        return {"ok": False, "url": url, "message": reason}

    host = urllib.parse.urlparse(url).hostname or url
    direct_title = ""
    direct_desc = ""
    headings: list[str] = []
    colors: list[str] = []
    direct_ok = False
    direct_status = ""

    # Tier 1: Direct HTML fetch (respects anti-bot blocks without bypassing them)
    try:
        with httpx.Client(follow_redirects=True, timeout=6.0, headers=BROWSER_HEADERS) as client:
            resp = client.get(url)
            direct_status = f"HTTP {resp.status_code}"
            content_type = resp.headers.get("content-type", "").lower()
            if resp.status_code == 200 and ("html" in content_type or "<html" in resp.text[:500].lower()):
                html = resp.text[:250_000]
                low_sample = html[:4000].lower()
                if not any(marker in low_sample for marker in BOT_CHALLENGE_MARKERS):
                    soup = BeautifulSoup(html, "html.parser")
                    og_title = soup.find("meta", attrs={"property": "og:title"})
                    direct_title = (
                        str(og_title["content"]).strip()
                        if og_title and og_title.get("content")
                        else (soup.title.get_text(" ", strip=True) if soup.title else "")
                    )
                    desc_tag = soup.find("meta", attrs={"name": re.compile(r"description", re.I)}) or soup.find(
                        "meta", attrs={"property": "og:description"}
                    )
                    direct_desc = (
                        str(desc_tag["content"]).strip()
                        if desc_tag and desc_tag.get("content")
                        else ""
                    )
                    headings = [
                        h.get_text(" ", strip=True)
                        for h in soup.find_all(["h1", "h2"])
                        if 2 <= len(h.get_text(" ", strip=True)) <= 90
                    ][:5]
                    colors = _extract_colors(html, soup)
                    direct_ok = True
    except Exception as exc:
        direct_status = type(exc).__name__

    if direct_ok:
        context = f"Title: {direct_title}\nDescription: {direct_desc}\nHeadings: {headings}"
        ai_summary = _synthesize_style_with_gemini(url, context, colors)
        return {
            "ok": True,
            "url": url,
            "method": "direct-html",
            "title": (ai_summary or {}).get("title") or direct_title or host,
            "description": (ai_summary or {}).get("description") or direct_desc or f"{host} 페이지 구조를 분석했습니다.",
            "headings": headings,
            "colors": colors[:4] if colors else (ai_summary or {}).get("colors", ["#8b5cf6", "#38bdf8"]),
            "stylePreset": (ai_summary or {}).get("stylePreset", "dark-futuristic"),
            "recommendedConcept": (ai_summary or {}).get("recommendedConcept")
            or f"{direct_title or host}의 세련된 레이아웃과 브랜드 톤을 참고한 인터랙티브 웹사이트",
            "message": "참고 웹사이트의 구조·색상·분위기를 성공적으로 분석했습니다!",
        }

    # Tier 2 & 3: Direct fetch was refused (e.g., 403/WAF) -> use Tavily Search + Gemini Style Inference
    search_context = _tavily_lookup(url)
    ai_inferred = _synthesize_style_with_gemini(
        url,
        search_context or f"Direct fetch returned {direct_status}. Infer brand/site style for domain {host}.",
        [],
    )
    if ai_inferred:
        return {
            "ok": True,
            "url": url,
            "method": "tavily-ai" if search_context else "gemini-brand",
            "title": ai_inferred.get("title") or host,
            "description": ai_inferred.get("description") or f"{host} 스타일을 AI가 분석해 추천 디자인을 구성했습니다.",
            "headings": [],
            "colors": ai_inferred.get("colors", ["#8b5cf6", "#38bdf8"]),
            "stylePreset": ai_inferred.get("stylePreset", "dark-futuristic"),
            "recommendedConcept": ai_inferred.get("recommendedConcept")
            or f"{host}에서 영감을 받은 모던 인터랙티브 웹사이트",
            "message": (
                f"사이트가 직접 수집을 제한해({direct_status}) AI 검색·스타일 분석으로 자동 보완했습니다!"
            ),
        }

    # Final graceful fallback when both direct fetch & APIs are unavailable
    return {
        "ok": True,
        "url": url,
        "method": "domain-fallback",
        "title": host,
        "description": f"{host} 참고 주소를 기반으로 세련된 다크 퓨처리스틱 스타일을 추천합니다.",
        "headings": [],
        "colors": ["#8b5cf6", "#38bdf8"],
        "stylePreset": "dark-futuristic",
        "recommendedConcept": f"{host} 느낌의 깔끔하고 인터랙티브한 브랜드 웹사이트",
        "message": f"외부 사이트 직접 접근이 제한되어({direct_status}) 기본 스타일 추천으로 연결했습니다.",
    }
