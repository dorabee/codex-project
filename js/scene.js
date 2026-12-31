import { snakeMarkup } from "./snake.js?v=1.15.0";

// Each landscape uses the same viewBox so the snake stays within the scene.
const landscapes = {
  "草原": {
    sky: "#bde4e5", ground: "#83b45a",
    shapes: '<path d="M0 125 Q65 88 135 123 T280 112 T342 115 V220 H0Z" fill="#a5cb73"/><path d="M25 160 l-5 -10 m5 10 l5 -13 M303 153 l-4 -12 m4 12 l7 -9" stroke="#467a38" stroke-width="3" fill="none"/>'
  },
  "森": {
    sky: "#83bcb0", ground: "#58854e",
    shapes: '<path d="M0 130 Q80 92 170 125 T342 112 V220 H0Z" fill="#729e5c"/><g fill="#326648"><path d="M5 128 l22 -62 22 62Z"/><path d="M38 130 l17 -49 17 49Z"/><path d="M280 127 l24 -69 24 69Z"/><path d="M311 130 l17 -49 17 49Z"/></g>'
  },
  "山": {
    sky: "#a5cce0", ground: "#78956a",
    shapes: '<path d="M0 135 L78 43 149 132 222 35 342 138Z" fill="#658294"/><path d="M55 70 L78 43 101 72 80 65Z M195 65 L222 35 252 70 224 59Z" fill="#e7eef0"/><path d="M0 140 Q100 110 210 138 T342 132 V220 H0Z" fill="#78956a"/>'
  },
  "雲": {
    sky: "#8bbad9", ground: "#c7dce8",
    shapes: '<g fill="#eef6fa"><ellipse cx="50" cy="69" rx="49" ry="15"/><circle cx="45" cy="56" r="19"/><ellipse cx="260" cy="88" rx="62" ry="17"/><circle cx="269" cy="72" r="22"/></g><path d="M0 145 Q26 115 56 141 Q85 110 118 139 Q155 117 184 140 Q225 112 262 139 Q309 110 342 140 V220 H0Z" fill="#e4eef4"/>'
  },
  "宇宙": {
    sky: "#273556", ground: "#4a426c",
    shapes: '<g fill="#f1e6ae"><circle cx="28" cy="32" r="2"/><circle cx="93" cy="54" r="2"/><circle cx="156" cy="23" r="3"/><circle cx="238" cy="48" r="2"/><circle cx="311" cy="27" r="3"/></g><circle cx="286" cy="77" r="21" fill="#b7a5d5"/><ellipse cx="286" cy="77" rx="32" ry="7" fill="none" stroke="#e1cbb7" stroke-width="3" transform="rotate(-18 286 77)"/>'
  },
  "月": {
    sky: "#26334f", ground: "#aeb6bd",
    shapes: '<g fill="#f4e8b4"><circle cx="29" cy="31" r="2"/><circle cx="110" cy="46" r="2"/><circle cx="205" cy="28" r="3"/><circle cx="314" cy="42" r="2"/></g><path d="M0 137 Q70 111 151 137 T342 126 V220 H0Z" fill="#c0c6ca"/><g fill="#939da6"><ellipse cx="39" cy="184" rx="18" ry="6"/><ellipse cx="295" cy="192" rx="22" ry="7"/></g>'
  }
};

export function sceneMarkup(stage) {
  const scene = landscapes[stage.name];
  return `<div class="growth-scene" style="background:${scene.sky}">
    <svg class="landscape-art" viewBox="0 0 342 220" aria-hidden="true">
      <path d="M0 133 Q80 115 170 136 T342 130 V220 H0Z" fill="${scene.ground}"/>
      ${scene.shapes}
    </svg>
    ${snakeMarkup(stage)}
  </div>`;
}
