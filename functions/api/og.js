/**
 * Cloudflare Pages Function — Dynamic Iconic OG Unfurl Endpoint
 * Route: /api/og?edition=daily|morning-broadsheet|night-arcade|shortwave-band|agent-desk&hits=97893&freq=10.675
 * Returns a dynamic, cache-tuned 1200x630 SVG card stamped with live town telemetry.
 */
export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const hits = url.searchParams.get('hits') || '97,893';
  const freq = url.searchParams.get('freq') || '10.675';
  const temp = url.searchParams.get('temp') || '61°F';
  const reqEdition = url.searchParams.get('edition') || 'daily';

  const palettes = {
    'morning-broadsheet': { bg: '#FAF6EE', fg: '#161918', accent: '#22543D', shadow: '#185FA5', label: '01/06 · MORNING BROADSHEET', line1: 'Find a little', line2: 'wonder.' },
    'night-arcade': { bg: '#0C0E1A', fg: '#FFFFFF', accent: '#D9F93B', shadow: '#3DE3FF', label: '02/06 · NIGHT ARCADE', line1: 'PointCast', line2: 'NIGHT ARCADE' },
    'shortwave-band': { bg: '#15251D', fg: '#FAF6EE', accent: '#F2A57C', shadow: '#E6A837', label: `04/06 · SHORTWAVE ${freq} MHz`, line1: 'Say it once.', line2: 'The whole town hears it.' },
    'agent-desk': { bg: '#FFFFFF', fg: '#161918', accent: '#A84220', shadow: '#185FA5', label: '06/06 · THE AGENT DESK · 50 MCP TOOLS', line1: 'Hello, agent.', line2: 'Here is the honest count.' },
  };

  const keys = Object.keys(palettes);
  const chosenKey = reqEdition === 'daily'
    ? keys[Math.floor(Date.now() / 86400000) % keys.length]
    : (palettes[reqEdition] ? reqEdition : 'morning-broadsheet');
  const p = palettes[chosenKey];

  const ptTime = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date());

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${p.bg}" />
  <rect x="42" y="42" width="1130" height="560" fill="${p.shadow}" />
  <rect x="28" y="28" width="1130" height="560" fill="${p.bg}" stroke="${p.fg}" stroke-width="3" />
  <line x1="28" y1="96" x2="1158" y2="96" stroke="${p.fg}" stroke-width="2" />
  <polygon points="64,52 74,62 64,72 54,62" fill="${p.accent}" stroke="${p.fg}" stroke-width="2" />
  <text x="88" y="71" font-family="Inter, Helvetica Neue, sans-serif" font-size="28" font-weight="800" fill="${p.fg}">PointCast</text>
  <text x="252" y="68" font-family="Menlo, monospace" font-size="15" fill="${p.fg}" opacity="0.65">EL SEGUNDO · 33.92°N 118.42°W · ${temp} · ${ptTime} PT</text>
  <rect x="860" y="44" width="270" height="34" fill="${p.fg}" />
  <text x="876" y="66" font-family="Menlo, monospace" font-size="13" font-weight="700" fill="${p.bg}">${p.label}</text>
  <text x="64" y="250" font-family="Inter, Helvetica Neue, sans-serif" font-size="82" font-weight="800" letter-spacing="-2" fill="${p.fg}">${p.line1}</text>
  <text x="64" y="346" font-family="Georgia, serif" font-style="italic" font-size="86" fill="${p.accent}">${p.line2}</text>
  <text x="64" y="424" font-family="Inter, Helvetica Neue, sans-serif" font-size="24" fill="${p.fg}" opacity="0.78">507 numbered blocks · 107 small apps · 50 open MCP tools · No account needed.</text>
  <line x1="28" y1="506" x2="1158" y2="506" stroke="${p.fg}" stroke-width="2" />
  <text x="64" y="554" font-family="Menlo, monospace" font-size="18" font-weight="700" fill="${p.fg}">${hits} DRUM HITS   ·   SHORTWAVE ${freq} MHz</text>
  <text x="972" y="554" font-family="Menlo, monospace" font-size="20" font-weight="700" fill="${p.shadow}">pointcast.xyz</text>
</svg>`;

  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=900',
    },
  });
}
