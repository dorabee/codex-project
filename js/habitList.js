import { getHabits, getActiveHabit } from "./habitService.js?v=1.15.0";

// Render from the service each time so the list reflects the latest saved data.
export function renderHabitList(container, storage, { onSelect, onEdit, onDelete } = {}) {
  const document = container.ownerDocument;
  const habits = [...getHabits(storage)].sort((a, b) =>
    String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""))
  );
  const activeId = getActiveHabit(storage)?.id;
  container.replaceChildren();
  if (!habits.length) {
    const empty = document.createElement("p");
    empty.className = "habit-list__empty";
    empty.textContent = "まだ習慣がありません。最初の習慣を追加しましょう！";
    container.append(empty);
    return;
  }

  const list = document.createElement("ul");
  list.className = "habit-list";
  for (const habit of habits) {
    const item = document.createElement("li");
    item.className = "journey-card habit-list__item";
    item.dataset.habitId = habit.id;
    const name = document.createElement("h3");
    name.textContent = habit.name;
    const actions = document.createElement("div");
    actions.className = "habit-list__actions";
    if (onSelect) {
      const select = document.createElement("button");
      select.type = "button";
      select.className = "habit-list__select";
      select.textContent = habit.id === activeId ? "選択中" : "この習慣に切り替える";
      select.disabled = habit.id === activeId;
      select.addEventListener("click", () => onSelect(habit.id));
      actions.append(select);
    }
    if (onEdit) {
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "habit-list__select";
      edit.textContent = "名前を編集";
      edit.addEventListener("click", () => onEdit(habit));
      actions.append(edit);
    }
    if (onDelete) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "habit-list__select";
      remove.textContent = "削除";
      remove.addEventListener("click", () => onDelete(habit));
      actions.append(remove);
    }
    item.append(name, actions);
    if (habit.id === activeId) {
      const status = document.createElement("span");
      status.className = "status-chip";
      status.textContent = "挑戦中";
      item.append(status);
    }
    list.append(item);
  }
  container.append(list);
}
