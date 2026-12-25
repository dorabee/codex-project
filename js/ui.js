// Create navigation once screen routes are available.
export function createBottomNav(items, currentPage) {
  const nav = document.createElement("nav");
  nav.className = "bottom-nav";
  nav.setAttribute("aria-label", "メインナビゲーション");
  const list = document.createElement("ul");
  list.className = "bottom-nav__list";
  for (const { id, label, href } of items) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.className = "bottom-nav__link";
    link.href = href;
    link.textContent = label;
    if (id === currentPage) link.setAttribute("aria-current", "page");
    item.append(link);
    list.append(item);
  }
  nav.append(list);
  return nav;
}
