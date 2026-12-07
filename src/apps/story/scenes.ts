/** Story backgrounds: drawn as SVG so the same picture shows on screen and in the saved PNG. */
export interface Scene {
  id: string;
  title: string;
  emoji: string;
  svg: string;
}

export const W = 1200;
export const H = 900;

const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`;

/** Small deterministic pseudo-random numbers so scenes look the same every time. */
function dots(n: number, seed: number, draw: (x: number, y: number, k: number) => string) {
  let s = seed;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: n }, (_, k) => draw(r(), r(), k)).join('');
}

export const SCENES: Scene[] = [
  {
    id: 'sea',
    title: 'Under the sea',
    emoji: '🌊',
    svg: svg(`
      <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FD3F7"/><stop offset="1" stop-color="#1C6FB0"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#g)"/>
      ${dots(8, 3, (x, y) => `<path d="M${x * W - 160} ${60 + y * 120} q40 -14 80 0 t80 0" stroke="#BDEBFF" stroke-width="6" fill="none" opacity="0.6"/>`)}
      <path d="M0 760 Q200 720 420 765 T840 750 T1200 770 V900 H0 Z" fill="#F4D58D"/>
      ${dots(14, 11, (x, y) => `<circle cx="${x * W}" cy="${800 + y * 80}" r="${4 + y * 5}" fill="#E2BC66"/>`)}
      <path d="M120 780 q-30 -70 0 -140 q30 -70 0 -140 M150 780 q30 -60 0 -120 q-30 -60 0 -110" stroke="#2F9E44" stroke-width="16" fill="none" stroke-linecap="round"/>
      <path d="M1050 790 q-30 -70 0 -150 q30 -70 0 -150" stroke="#37B24D" stroke-width="18" fill="none" stroke-linecap="round"/>
      ${dots(12, 7, (x, y) => `<circle cx="${100 + x * 1000}" cy="${200 + y * 450}" r="${6 + x * 12}" fill="none" stroke="#E7F8FF" stroke-width="4" opacity="0.8"/>`)}
    `),
  },
  {
    id: 'space',
    title: 'Outer space',
    emoji: '🚀',
    svg: svg(`
      <defs><radialGradient id="g" cx="0.3" cy="0.3" r="1"><stop offset="0" stop-color="#3B2C7A"/><stop offset="1" stop-color="#0B0B23"/></radialGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#g)"/>
      ${dots(90, 5, (x, y, k) => `<circle cx="${x * W}" cy="${y * H}" r="${k % 9 === 0 ? 4 : 2}" fill="#fff" opacity="${0.5 + (k % 5) / 10}"/>`)}
      <circle cx="1020" cy="170" r="90" fill="#F59F00"/><ellipse cx="1020" cy="170" rx="150" ry="32" fill="none" stroke="#FFE066" stroke-width="12" transform="rotate(-18 1020 170)"/>
      <circle cx="160" cy="760" r="260" fill="#ADB5BD"/>
      ${dots(7, 21, (x, y) => `<circle cx="${40 + x * 260}" cy="${560 + y * 200}" r="${14 + x * 22}" fill="#868E96"/>`)}
    `),
  },
  {
    id: 'farm',
    title: 'On the farm',
    emoji: '🚜',
    svg: svg(`
      <rect width="${W}" height="${H}" fill="#A5E3FF"/>
      <circle cx="1050" cy="130" r="70" fill="#FFD43B"/>
      <ellipse cx="260" cy="150" rx="110" ry="38" fill="#fff"/><ellipse cx="620" cy="110" rx="90" ry="30" fill="#fff"/>
      <path d="M0 560 Q300 440 640 540 T1200 520 V900 H0 Z" fill="#8CD867"/>
      <path d="M0 680 Q400 600 800 680 T1200 670 V900 H0 Z" fill="#69C04A"/>
      <rect x="820" y="380" width="230" height="200" fill="#E03131"/><path d="M800 390 L935 290 L1070 390 Z" fill="#C92A2A"/>
      <rect x="900" y="470" width="70" height="110" fill="#fff"/><path d="M900 470 L970 580 M970 470 L900 580" stroke="#E03131" stroke-width="8"/>
      <path d="M40 640 H600 M40 690 H600" stroke="#B07A45" stroke-width="12"/>
      ${Array.from({ length: 8 }, (_, k) => `<rect x="${50 + k * 76}" y="610" width="16" height="110" rx="4" fill="#B07A45"/>`).join('')}
    `),
  },
  {
    id: 'park',
    title: 'In the park',
    emoji: '🌳',
    svg: svg(`
      <rect width="${W}" height="${H}" fill="#C5EBFF"/>
      <circle cx="140" cy="120" r="64" fill="#FFD43B"/>
      <ellipse cx="760" cy="140" rx="120" ry="40" fill="#fff"/>
      <rect y="560" width="${W}" height="${H - 560}" fill="#82C91E"/>
      <path d="M520 900 Q600 720 700 560 H780 Q700 720 760 900 Z" fill="#E9D8A6"/>
      <rect x="990" y="320" width="44" height="270" fill="#8D5B33"/><circle cx="1012" cy="300" r="130" fill="#2F9E44"/><circle cx="940" cy="360" r="80" fill="#37B24D"/>
      <rect x="120" y="470" width="30" height="140" fill="#8D5B33"/><circle cx="135" cy="440" r="90" fill="#40C057"/>
      ${dots(16, 9, (x, y, k) => `<circle cx="${x * W}" cy="${640 + y * 240}" r="9" fill="${['#FF6B6B', '#FFD43B', '#fff', '#CC5DE8'][k % 4]}"/>`)}
    `),
  },
  {
    id: 'snow',
    title: 'Snowy day',
    emoji: '⛄',
    svg: svg(`
      <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9BB7D4"/><stop offset="1" stop-color="#DDE8F3"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#g)"/>
      <path d="M0 520 L220 260 L420 520 L640 220 L900 520 L1060 330 L1200 470 V900 H0 Z" fill="#748FAA"/>
      <path d="M180 307 L220 260 L262 310 L240 300 L220 320 L200 300 Z M600 268 L640 220 L684 270 L660 262 L640 282 L620 262 Z" fill="#fff"/>
      <path d="M0 600 Q300 540 600 600 T1200 590 V900 H0 Z" fill="#F8FBFF"/>
      ${dots(60, 13, (x, y) => `<circle cx="${x * W}" cy="${y * 600}" r="${3 + x * 5}" fill="#fff" opacity="0.9"/>`)}
    `),
  },
  {
    id: 'blank',
    title: 'Plain paper',
    emoji: '📄',
    svg: svg(`<rect width="${W}" height="${H}" fill="#fff"/>`),
  },
];

export const sceneUrl = (s: Scene) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s.svg)}`;
