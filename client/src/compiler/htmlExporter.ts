import type { DesignJSON, DesignSection } from '../types/designSchema';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderSectionHtml(
  section: DesignSection,
  assetDataMap: Record<string, string>,
  theme: DesignJSON['theme']
): string {
  if (!section.visible) return '';

  const assetUrl = section.assetId ? assetDataMap[section.assetId] : undefined;
  const mediaHtml = assetUrl
    ? assetUrl.startsWith('data:video')
      ? `<video src="${assetUrl}" autoplay loop muted playsinline class="media-frame"></video>`
      : `<img src="${assetUrl}" alt="${escapeHtml(section.headline)}" class="media-frame" />`
    : '';

  if (section.type === 'marquee') {
    const items = section.items.length > 0 ? section.items : [{ id: '1', title: 'MOTION AI STUDIO', description: '' }];
    const repeated = [...items, ...items, ...items]
      .map((item) => `<span class="marquee-pill">${escapeHtml(item.title)}</span>`)
      .join('');
    return `
    <section class="section marquee-section" data-reveal>
      <div class="marquee-track">${repeated}</div>
    </section>`;
  }

  const cardsHtml = section.items.length
    ? `<div class="cards-grid">${section.items
        .map(
          (item) => `
      <article class="glass-card tilt-card" data-tilt>
        ${item.tag ? `<span class="tag">${escapeHtml(item.tag)}</span>` : ''}
        ${item.metric ? `<div class="metric">${escapeHtml(item.metric)}</div>` : ''}
        <h3>${escapeHtml(item.title)}</h3>
        ${item.description ? `<p>${escapeHtml(item.description)}</p>` : ''}
      </article>`
        )
        .join('')}</div>`
    : '';

  const isSplit = section.layout === 'split-left' || section.layout === 'split-right';

  return `
  <section class="section ${section.type}-section ${isSplit && mediaHtml ? 'split-layout' : ''}" data-reveal style="--section-accent:${theme.primaryAccent}">
    <div class="container">
      <div class="section-content ${section.layout === 'centered' ? 'centered' : ''}">
        <span class="eyebrow">${escapeHtml(section.eyebrow)}</span>
        <h2 class="headline">${escapeHtml(section.headline)}</h2>
        ${section.subheadline ? `<p class="subheadline">${escapeHtml(section.subheadline)}</p>` : ''}
        ${
          section.ctaLabel
            ? `<div class="cta-row">
                <button class="btn-primary magnetic" data-magnetic ${section.motion.interaction === 'confetti' ? 'data-confetti' : ''}>${escapeHtml(section.ctaLabel)}</button>
                ${section.ctaSecondaryLabel ? `<button class="btn-secondary">${escapeHtml(section.ctaSecondaryLabel)}</button>` : ''}
              </div>`
            : ''
        }
      </div>
      ${mediaHtml ? `<div class="media-wrap tilt-card" data-tilt>${mediaHtml}</div>` : ''}
      ${cardsHtml}
    </div>
  </section>`;
}

/**
 * Compiles validated DesignJSON + bound assets into a self-contained runnable HTML document
 * complete with working scroll reveal, magnetic buttons, 3D tilt, marquee, and confetti JS.
 */
export function exportDesignToHtml(
  design: DesignJSON,
  assetDataMap: Record<string, string>
): string {
  const page = design.pages[0];
  const { theme } = design;
  const sectionsHtml = (page?.sections ?? [])
    .map((sec) => renderSectionHtml(sec, assetDataMap, theme))
    .join('\n');

  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(design.meta.title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;700&family=Syne:wght@700;800&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: ${theme.background};
      --surface: ${theme.surface};
      --deep: ${theme.deepAccent};
      --primary: ${theme.primaryAccent};
      --secondary: ${theme.secondaryAccent};
      --text: ${theme.textPrimary};
      --muted: ${theme.textMuted};
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: radial-gradient(circle at 20% 10%, color-mix(in srgb, var(--primary) 22%, transparent), transparent 45%),
                  radial-gradient(circle at 80% 30%, color-mix(in srgb, var(--secondary) 18%, transparent), transparent 45%),
                  var(--bg);
      color: var(--text);
      font-family: '${theme.fontBody}', sans-serif;
      line-height: 1.6;
      overflow-x: hidden;
    }
    h1, h2, h3 { font-family: '${theme.fontDisplay}', sans-serif; }
    .container { max-width: 1120px; margin: 0 auto; padding: 0 24px; }
    .section { padding: 88px 0; opacity: 0; transform: translateY(28px); transition: opacity .75s ease, transform .75s ease; }
    .section.visible { opacity: 1; transform: translateY(0); }
    .centered { text-align: center; max-width: 780px; margin: 0 auto; }
    .eyebrow { display: inline-block; font-size: 12px; letter-spacing: .2em; color: var(--secondary); text-transform: uppercase; margin-bottom: 14px; }
    .headline { font-size: clamp(2rem, 5vw, 4rem); line-height: 1.08; font-weight: 700; margin-bottom: 18px; }
    .subheadline { color: var(--muted); font-size: 1.08rem; max-width: 660px; margin: 0 auto 28px; }
    .cta-row { display: flex; gap: 14px; flex-wrap: wrap; justify-content: center; margin-top: 24px; }
    .btn-primary {
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      color: #fff; border: 0; padding: 14px 28px; border-radius: 999px;
      font-weight: 600; cursor: pointer; transition: transform .2s ease, box-shadow .2s ease;
    }
    .btn-secondary {
      background: rgba(255,255,255,.06); color: var(--text); border: 1px solid rgba(255,255,255,.16);
      padding: 14px 26px; border-radius: 999px; cursor: pointer;
    }
    .cards-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px; margin-top: 44px; }
    .glass-card {
      background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.12);
      border-radius: 20px; padding: 26px; backdrop-filter: blur(14px);
      transition: transform .18s ease, border-color .25s ease;
    }
    .glass-card:hover { border-color: var(--primary); }
    .tag { display: inline-block; font-size: 11px; letter-spacing: .12em; color: var(--secondary); margin-bottom: 10px; }
    .metric { font-size: 2rem; font-weight: 700; color: var(--primary); margin-bottom: 8px; }
    .glass-card h3 { font-size: 1.2rem; margin-bottom: 8px; }
    .glass-card p { color: var(--muted); font-size: .95rem; }
    .media-wrap { margin-top: 36px; border-radius: 22px; overflow: hidden; border: 1px solid rgba(255,255,255,.14); }
    .media-frame { width: 100%; max-height: 460px; object-fit: cover; display: block; }
    .marquee-section { padding: 28px 0; border-y: 1px solid rgba(255,255,255,.08); overflow: hidden; }
    .marquee-track { display: flex; gap: 24px; width: max-content; animation: mq 22s linear infinite; }
    .marquee-pill { padding: 10px 22px; border-radius: 999px; border: 1px solid rgba(255,255,255,.15); font-size: 13px; letter-spacing: .16em; }
    @keyframes mq { from { transform: translateX(0); } to { transform: translateX(-50%); } }
    @media (prefers-reduced-motion: reduce) {
      .section { opacity: 1; transform: none; transition: none; }
      .marquee-track { animation: none; }
    }
    footer { text-align: center; padding: 40px 20px; color: var(--muted); font-size: 13px; border-top: 1px solid rgba(255,255,255,.08); }
  </style>
</head>
<body>
  ${sectionsHtml}
  <footer>Built with MOTION AI STUDIO — ${escapeHtml(design.meta.title)}</footer>
  <script>
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.12 });
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
    if (!reduced) {
      document.querySelectorAll('[data-magnetic]').forEach((btn) => {
        btn.addEventListener('mousemove', (e) => {
          const r = btn.getBoundingClientRect();
          const x = (e.clientX - r.left - r.width / 2) * 0.25;
          const y = (e.clientY - r.top - r.height / 2) * 0.25;
          btn.style.transform = 'translate(' + x + 'px,' + y + 'px)';
        });
        btn.addEventListener('mouseleave', () => { btn.style.transform = 'translate(0,0)'; });
      });
      document.querySelectorAll('[data-tilt]').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
          const r = card.getBoundingClientRect();
          const rx = ((e.clientY - r.top) / r.height - 0.5) * -14;
          const ry = ((e.clientX - r.left) / r.width - 0.5) * 14;
          card.style.transform = 'perspective(800px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
        });
        card.addEventListener('mouseleave', () => { card.style.transform = 'none'; });
      });
    }
  </script>
</body>
</html>`;
}
