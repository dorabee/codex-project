// Draw a responsive snake with one circle per growth segment.
export function snakeMarkup(stage) {
  const count = Math.max(2, Math.min(7, stage.segments));
  const points = Array.from({ length: count }, (_, i) => {
    const x = (342 - (count - 1) * 24) / 2 - 5 + i * 24;
    const y = 148 + Math.sin(i * Math.PI / 2) * 13;
    return { x, y };
  });
  const body = points.map(({ x, y }, i) =>
    `<circle cx="${x}" cy="${y}" r="${i === 0 ? 10 : 17}" fill="#6b9d47" stroke="#315b35" stroke-width="3"/>`
  ).join("");
  const head = points[count - 1];
  return `<svg class="snake-art" viewBox="0 0 342 220" role="img" aria-label="${stage.name}の蛇">
    ${body}<ellipse cx="${head.x + 5}" cy="${head.y - 4}" rx="23" ry="20" fill="#82ad50" stroke="#315b35" stroke-width="3"/>
    <circle cx="${head.x + 13}" cy="${head.y - 10}" r="3.5" fill="#20382b"/>
    <path d="M ${head.x + 16} ${head.y + 3} q 5 4 9 -1" fill="none" stroke="#315b35" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
}
