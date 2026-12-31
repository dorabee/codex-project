import { GROWTH_STAGES } from "./growth.js?v=1.15.0";

// Each panel follows the Figma path from bottom to top. Panels are joined
// in chronological order so a completed day never moves backwards.
const panelPoints = [
  [181.5, 637], [246.5, 580], [223.5, 519], [128.5, 475], [87.5, 416],
  [125.5, 357], [190, 303], [238.5, 253], [214.5, 203], [159, 169]
];
const panelHeight = 728;
const panelSizes = [10, 15, 15, 15, 20];
const panelCount = panelSizes.length;
const totalPoints = panelSizes.reduce((sum, size) => sum + size, 0);
const boundaries = panelSizes.slice(0, -1).map((_, i) =>
  panelSizes.slice(0, i + 1).reduce((sum, size) => sum + size, 0) - 1
);

function position(index) {
  let panel = 0;
  let offset = index;
  while (offset >= panelSizes[panel]) offset -= panelSizes[panel++];
  const t = offset / (panelSizes[panel] - 1) * (panelPoints.length - 1);
  const low = Math.floor(t);
  const high = Math.min(low + 1, panelPoints.length - 1);
  const fraction = t - low;
  const [x, y] = panelPoints[low].map((v, axis) => v + (panelPoints[high][axis] - v) * fraction);
  return [x, y + (panelCount - 1 - panel) * panelHeight];
}

function routePath(points) {
  if (!points.length) return "";
  let path = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i];
    const next = points[i + 1];
    if (next) path += ` Q ${x} ${y} ${(x + next[0]) / 2} ${(y + next[1]) / 2}`;
    else path += ` L ${x} ${y}`;
  }
  return path;
}

export function journeyMapMarkup(totalDays) {
  const completed = Math.min(totalPoints, Math.max(0, Math.floor(Number(totalDays) || 0)));
  const height = panelHeight * panelCount;
  const points = Array.from({ length: totalPoints }, (_, i) => position(i));
  const asset = name => `./assets/journey/journey-${name}.svg`;
  // The panels run from space at the top to the grassland at the start.
  const landscapes = ["space", "cloud", "mountain", "forest", "meadow"];
  // Extend adjacent landscapes into a shared band and crossfade the upper
  // landscape over the lower one. Both sides remain visible in the band.
  const overlap = 120;
  const backgrounds = landscapes.map((landscape, i) => {
    const top = i * panelHeight - (i > 0 ? overlap : 0);
    const bottom = (i + 1) * panelHeight + (i < panelCount - 1 ? overlap : 0);
    const image = `<image href="${asset(landscape)}" x="0" y="${top}" width="342"
      height="${bottom - top}" preserveAspectRatio="none"`;
    if (i === panelCount - 1) return `${image}/>`;
    const boundary = (i + 1) * panelHeight;
    return `<defs>
      <linearGradient id="landscape-fade-${i}" gradientUnits="userSpaceOnUse"
        x1="0" y1="${boundary - overlap}" x2="0" y2="${boundary + overlap}">
        <stop offset="0" stop-color="white"/>
        <stop offset=".25" stop-color="white" stop-opacity=".84"/>
        <stop offset=".75" stop-color="white" stop-opacity=".16"/>
        <stop offset="1" stop-color="white" stop-opacity="0"/>
      </linearGradient>
      <mask id="landscape-mask-${i}" maskUnits="userSpaceOnUse" x="0" y="${top}"
        width="342" height="${bottom - top}">
        <rect x="0" y="${top}" width="342" height="${bottom - top}" fill="url(#landscape-fade-${i})"/>
      </mask>
    </defs>${image} mask="url(#landscape-mask-${i})"/>`;
  }).reverse().join("");
  const paths = landscapes.map((_, i) => `
    <image href="${asset("path")}" x="0" y="${i * panelHeight}" width="342" height="${panelHeight}"/>`).join("");
  const panels = backgrounds + paths;
  // Connect adjacent panels across their boundaries.
  const links = boundaries.map(i => {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    return `<path d="M ${x} ${y} C ${x - 60} ${y - 75}, ${nx - 55} ${ny + 75}, ${nx} ${ny}"
      fill="none" stroke="#afc3a6" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round"/>`;
  }).join("");
  const start = [120, height - 32];
  const traversed = [start, ...points.slice(0, completed)];
  const body = completed ? `
    <path d="${routePath(traversed)}" fill="none" stroke="#315b35" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${routePath(traversed)}" fill="none" stroke="#a6c86c" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${routePath(traversed)}" fill="none" stroke="#c7df91" stroke-width="3" stroke-linecap="round" opacity=".65"/>` : "";
  const marks = points.map(([x, y], i) => {
    const reached = i < completed;
    const stage = GROWTH_STAGES.find(s => s.days === i + 1);
    const label = stage ? ` · ${stage.name}` : "";
    return `<g><title>${i + 1}日目${label}、${reached ? "達成済み" : "未到達"}</title>
      <circle cx="${x}" cy="${y}" r="11" fill="${reached ? "#91b75b" : "#284d40"}"
        stroke="${stage ? "#f0deab" : "#afc3a6"}" stroke-width="1.5"/>
      <text x="${x}" y="${y + 3.5}" text-anchor="middle" fill="#f7f6ee" font-size="10" font-weight="700">${i + 1}</text>
      ${stage ? `<text x="${Math.min(285, x + 16)}" y="${y - 14}" fill="#f0deab"
        stroke="#163729" stroke-width="3" paint-order="stroke" font-size="11" font-weight="700">${stage.name}</text>` : ""}</g>`;
  }).join("");
  const [cx, cy] = completed ? points[completed - 1] : start;
  const head = completed ? `<svg x="${cx - 25}" y="${cy - 25}" width="50" height="50" viewBox="165 278 50 50">
    <image href="${asset("snake")}" width="342" height="728"/>
  </svg>` : "";
  const markerX = Math.max(8, Math.min(210, cx - 126));
  const markerY = Math.max(68, cy - 39);
  const current = completed ? `現在地 ${completed}日目` : "現在地 スタート";
  return `<div class="journey-map" data-journey-map>
    <svg class="journey-map__full" viewBox="0 0 342 ${height}" role="img"
      aria-label="月までの道のり。累計 ${totalDays} 日、現在地 ${current}">
      ${panels}${links}${body}${marks}${head}
      <g font-family="Noto Sans JP, sans-serif" font-weight="700">
        <text x="166" y="136" fill="#f0deab" font-size="11">月</text>
        <text x="90" y="${height - 20}" fill="#dfe7cd" font-size="10">スタート · 草原</text>
        <g data-current-position transform="translate(${markerX} ${markerY})">
          <rect width="124" height="25" rx="11" fill="#d8eaae"/>
          <text x="10" y="16" font-size="11" fill="#20372a">● ${current}</text>
        </g>
      </g>
    </svg>
    <div class="journey-map__heading"><small>JOURNEY MAP</small><strong>月までの道のり</strong></div>
  </div>`;
}
