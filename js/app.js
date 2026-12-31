import { getActiveHabit, addHabit, completeHabit, selectHabit, updateHabitName, deleteHabit } from "./habitService.js?v=1.15.0";
import { renderHabitList } from "./habitList.js?v=1.15.0";
import { getCompletionHistory, countMonthCompletions, groupCompletionHistory } from "./completionHistory.js?v=1.15.0";
import { calendarMonth } from "./calendar.js?v=1.15.0";
import { toLocalDateKey, recentDateKeys, getPreviousDateKey } from "./date.js?v=1.15.0";
import { calculateStreak, longestStreak } from "./streak.js?v=1.15.0";
import { getGrowth, GROWTH_STAGES } from "./growth.js?v=1.15.0";
import { journeyMapMarkup } from "./journeyMap.js?v=1.15.0";
import { sceneMarkup } from "./scene.js?v=1.15.0";
import { bindEditCancel } from "./editCancel.js?v=1.15.0";
import { getDebugState, setDebugEnabled, advanceDebugDay, resetDebugDays, previewHabit } from "./debugPreview.js?v=1.15.0";
import { clearState, isHabitStorageEvent } from "./storage.js?v=1.15.0";

const root = document.querySelector("#app");
const SAVE_ERROR = "保存できませんでした。もう一度お試しください。";
const asset = name => `./assets/${name}.svg`;
const icon = name => `<img class="screen-icon" src="${asset(name)}" alt="">`;
const categories = [
  { label: "運動", icon: "imgStretchIcon" },
  { label: "読書", icon: "imgBookIcon" },
  { label: "その他", icon: "imgSunIcon" }
];

function header(chip) {
  const date = new Intl.DateTimeFormat("ja-JP", { month: "long", day: "numeric", weekday: "short" }).format(new Date()).replace("日(", "日・").replace(")", "");
  return `<header class="journey-header"><span class="header-badge">${icon("imgSnakeIcon")}</span><strong>MICHIRU</strong><span class="date-chip">${chip ?? date}</span></header>`;
}

function nav(current = "home") {
  const items = [
    ["home", "ホーム", "imgHomeIcon"], ["habits", "習慣", "imgHabitIcon"],
    ["journey", "蛇の旅", "imgSnakeIcon1"], ["history", "記録", "imgLogIcon"],
    ["settings", "設定", "imgGearIcon"]
  ];
  return `<nav class="journey-nav" aria-label="メインナビゲーション">${items.map(([page, label, image]) =>
    `<button type="button" class="nav-tab" ${page ? `data-page="${page}"` : "disabled"} ${page === current ? 'aria-current="page"' : ""}><span>${icon(image)}</span>${label}</button>`
  ).join("")}</nav>`;
}

function bindNavigation() {
  const pages = { home, habits: showCurrentHabit, history: showHistory, journey: showJourney, settings: showSettings };
  for (const button of root.querySelectorAll("[data-page]")) {
    button.onclick = () => {
      pages[button.dataset.page]();
      focusScreenHeading();
    };
  }
}

function focusScreenHeading() {
  const title = root.querySelector("main h1");
  if (!title) return;
  title.tabIndex = -1;
  title.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function bindNameValidation(input, error) {
  const clear = () => {
    input.removeAttribute("aria-invalid");
    error.textContent = "";
  };
  input.addEventListener("input", clear);
  return message => {
    input.setAttribute("aria-invalid", "true");
    error.textContent = message;
    input.focus();
  };
}

function heading(eyebrow, title, description) {
  return `<div class="screen-heading"><p class="eyebrow">${eyebrow}</p><h1 tabindex="-1">${title}</h1><p class="subtitle">${description}</p></div>`;
}


function getDisplayHabit() {
  return previewHabit(getActiveHabit(), toLocalDateKey(new Date()), getPreviousDateKey);
}

function home() {
  const habit = getDisplayHabit();
  const growth = getGrowth(habit?.completionDates);
  root.innerHTML = `${header()}<main class="journey-content">
    ${heading("TODAY", "今日のひと歩き", "小さな一歩が、月へつながる。")}
    ${getDebugState().enabled ? '<p class="note-strip">デバッグプレビュー中</p>' : ""}
    ${sceneMarkup(growth.stage)}
    <section class="journey-card growth-card" aria-label="蛇の成長">
      <strong id="growth-stage"></strong>
      <span id="growth-total" class="subtitle"></span>
      <progress id="growth-progress" max="75" aria-label="月までの進捗"></progress>
      <span id="growth-next" class="subtitle"></span>
      <span id="month-total" class="subtitle"></span>
    </section>
    <section class="journey-card today-card">
      <div class="card-heading"><span class="eyebrow">TODAY’S HABIT</span><span class="status-chip" id="status"></span></div>
      <div class="habit-identity"><span class="identity-icon" id="category-icon"></span>
        <div><h2 id="habit-name"></h2><p class="subtitle" id="habit-meta"></p></div>
      </div>
    </section>
    <button class="journey-primary" id="home-action"></button>
    <section class="journey-card" aria-label="直近7日間">
      <h2>直近7日間</h2>
      <div id="recent-days" class="recent-days"></div>
    </section>
    <div class="streak-strip">${icon("imgLeafIcon")}<strong id="streak"></strong><span>達成の継続日数</span></div>
  </main>${nav()}`;
  root.querySelector("#growth-stage").textContent = `現在の段階　${growth.stage.name}`;
  root.querySelector("#growth-total").textContent = `累計 ${growth.totalDays} 日 · エリア ${growth.nextStage ? `${growth.areaDays} / ${growth.areaTarget} 日` : "到達済み"}`;
  root.querySelector("#growth-progress").value = Math.min(growth.totalDays, 75);
  root.querySelector("#growth-next").textContent = growth.nextStage
    ? `${growth.nextStage.name}まであと ${growth.remainingDays} 日` : "月に到達済み";
  const today = toLocalDateKey(new Date());
  root.querySelector("#month-total").textContent = `今月の達成 ${countMonthCompletions(habit, today.slice(0, 7))} 日`;
  const recent = root.querySelector("#recent-days");
  const completed = new Set(getCompletionHistory(habit));
  for (const date of recentDateKeys(today).reverse()) {
    const day = document.createElement("div");
    day.className = "recent-day" + (completed.has(date) ? " recent-day--done" : "");
    const label = document.createElement("time");
    label.dateTime = date;
    label.textContent = date.slice(5);
    const status = document.createElement("span");
    status.textContent = completed.has(date) ? "達成" : "未達";
    day.append(label, status);
    recent.append(day);
  }
  const done = habit?.completionDates?.includes(today);
  root.querySelector("#status").textContent = done ? "達成済み" : "未達成";
  root.querySelector("#habit-name").textContent = habit?.name ?? "習慣をつくろう";
  root.querySelector("#habit-meta").textContent = habit
    ? [habit.category || "その他", habit.reminderEnabled ? `リマインダー ${habit.reminderTime}` : "毎日"].join(" ・ ")
    : "まずは毎日できる、小さなことから。";
  root.querySelector("#category-icon").innerHTML = icon(categories.find(c => c.label === habit?.category)?.icon || "imgBookIcon");
  root.querySelector("#streak").textContent = `連続 ${calculateStreak(habit?.completionDates, today)} 日`;
  const action = root.querySelector("#home-action");
  action.innerHTML = habit ? `${icon("imgCheckIcon")} ${done ? "今日は達成済み" : "今日を達成"}` : `${icon("imgPlusIcon")} 習慣をつくる`;
  action.disabled = Boolean(done) || getDebugState().enabled;
  action.addEventListener("click", () => {
    if (!habit) { createScreen(); focusScreenHeading(); return; }
    if (getDebugState().enabled) {
      advanceDebugDay();
      home();
      return;
    }
    const date = toLocalDateKey(new Date());
    const before = getGrowth(habit.completionDates).totalDays;
    if (completeHabit(habit.id, date)) {
      const after = getGrowth(getActiveHabit()?.completionDates).totalDays;
      home();
      if (before < 75 && after >= 75) showMoonSuccess();
    } else {
      showError(SAVE_ERROR);
    }
  });
  bindNavigation();
}

function showMoonSuccess() {
  const dialog = document.createElement("dialog");
  dialog.className = "moon-dialog";
  dialog.setAttribute("aria-labelledby", "moon-success-title");
  dialog.innerHTML = `<h2 id="moon-success-title">習慣化成功！月に到達しました</h2>
    <p class="subtitle">毎日の小さな一歩が月につながりました。</p>
    <form method="dialog"><button class="journey-primary">閉じる</button></form>`;
  root.append(dialog);
  dialog.addEventListener("close", () => dialog.remove(), { once: true });
  dialog.showModal();
}

function showError(message) {
  let error = root.querySelector("[role=alert]");
  if (!error) {
    error = document.createElement("p");
    error.className = "field__error";
    error.setAttribute("role", "alert");
    root.querySelector("main").append(error);
  }
  error.textContent = message;
}

function handleHabitSelect(id) {
  if (selectHabit(id)) {
    home();
  } else {
    showError(SAVE_ERROR);
  }
}

function confirmDeleteHabit(habit) {
  const dialog = document.createElement("dialog");
  dialog.className = "moon-dialog";
  dialog.setAttribute("aria-labelledby", "delete-title");
  dialog.innerHTML = `<h2 id="delete-title">習慣を削除しますか？</h2>
    <p id="delete-name"></p>
    <p>この習慣の達成記録も削除されます。取り消せません。</p>
    <p class="field__error" role="alert"></p>
    <div class="reset-actions">
      <button type="button" class="habit-list__select" id="delete-cancel" autofocus>キャンセル</button>
      <button type="button" class="journey-primary" id="delete-confirm">削除する</button>
    </div>`;
  dialog.querySelector("#delete-name").textContent = habit.name;
  dialog.querySelector("#delete-cancel").onclick = () => dialog.close();
  dialog.querySelector("#delete-confirm").onclick = () => {
    if (!deleteHabit(habit.id)) {
      dialog.querySelector("[role=alert]").textContent = SAVE_ERROR;
      return;
    }
    dialog.close();
    showCurrentHabit();
  };
  root.append(dialog);
  dialog.addEventListener("close", () => dialog.remove(), { once: true });
  dialog.showModal();
}

function editHabit(habit) {
  const dialog = document.createElement("dialog");
  dialog.className = "moon-dialog";
  dialog.setAttribute("aria-labelledby", "edit-title");
  dialog.innerHTML = `<h2 id="edit-title">習慣名を編集</h2>
    <form class="habit-form" novalidate>
      <div class="form-group">
        <label for="edit-name">習慣の名前</label>
        <input id="edit-name" name="name" maxlength="50" required aria-describedby="edit-error">
        <p id="edit-error" class="field__error" role="alert"></p>
      </div>
      <button type="submit" class="journey-primary">保存する</button>
      <button type="button" class="habit-list__select" id="edit-cancel">キャンセル</button>
    </form>`;
  const form = dialog.querySelector("form");
  const input = form.elements.name;
  input.value = habit.name;
  const invalidName = bindNameValidation(input, dialog.querySelector("#edit-error"));
  bindEditCancel(dialog.querySelector("#edit-cancel"), dialog);
  form.onsubmit = event => {
    event.preventDefault();
    const error = dialog.querySelector("#edit-error");
    if (!input.value.trim() || input.value.trim().length > 50) {
      invalidName("習慣名を1〜50文字で入力してください。");
      return;
    }
    if (!updateHabitName(habit.id, input.value)) {
      error.textContent = SAVE_ERROR;
      return;
    }
    dialog.close();
    showCurrentHabit();
  };
  root.append(dialog);
  dialog.addEventListener("close", () => dialog.remove(), { once: true });
  dialog.showModal();
  input.focus();
}

function showCurrentHabit() {
  root.innerHTML = `${header()}<main class="journey-content">
    ${heading("MY HABIT", "習慣一覧", "登録した習慣を確認できます。")}
    <div id="habit-list" aria-live="polite"></div>
    <button class="journey-primary" id="create-habit">${icon("imgPlusIcon")} 習慣をつくる</button>
  </main>${nav("habits")}`;
  renderHabitList(root.querySelector("#habit-list"), undefined, { onSelect: handleHabitSelect, onEdit: editHabit, onDelete: confirmDeleteHabit });
  bindNavigation();
  root.querySelector("#create-habit").onclick = () => { createScreen(); focusScreenHeading(); };
}

function showJourney() {
  const growth = getGrowth(getDisplayHabit()?.completionDates);
  root.innerHTML = `${header(`CH. ${String(GROWTH_STAGES.indexOf(growth.stage) + 1).padStart(2, "0")}`)}<main class="journey-content">
    ${heading("GROWTH", "蛇の旅", "1日達成するごとに、蛇が1マス伸びます。")}
    ${getDebugState().enabled ? '<p class="note-strip">デバッグプレビュー中</p>' : ""}
    <button type="button" class="habit-list__select" id="jump-current">現在地へ移動</button>
    ${journeyMapMarkup(growth.totalDays)}
    <section class="journey-card">
      <div class="card-heading"><span class="eyebrow" id="journey-chapter"></span>
      <span class="status-chip" id="journey-count"></span></div>
      <h2 id="journey-stage"></h2>
      <p class="subtitle" id="journey-next"></p>
    </section>
    <details class="journey-card">
      <summary>成長チェックポイント</summary>
      <ol id="journey-checkpoints" class="checkpoint-list"></ol>
    </details>
  </main>${nav("journey")}`;
  root.querySelector("#journey-chapter").textContent = "CURRENT STAGE";
  root.querySelector("#journey-count").textContent = `累計 ${growth.totalDays} 日 · エリア ${growth.nextStage ? `${growth.areaDays} / ${growth.areaTarget} 日` : "到達済み"}`;
  root.querySelector("#journey-stage").textContent = growth.stage.name;
  root.querySelector("#journey-next").textContent = growth.nextStage
    ? `あと${growth.remainingDays}日で「${growth.nextStage.name}」へ。` : "月に到達済み";
  const checkpoints = root.querySelector("#journey-checkpoints");
  for (const stage of GROWTH_STAGES) {
    const item = document.createElement("li");
    item.textContent = `${stage.name} · ${stage.days} 日 · ${growth.totalDays >= stage.days ? "到達済み" : "未到達"}`;
    checkpoints.append(item);
  }
  root.querySelector("#jump-current").onclick = () => {
    root.querySelector("[data-current-position]").scrollIntoView({ block: "center", behavior: "auto" });
  };
  bindNavigation();
}

function showSettings() {
  root.innerHTML = `${header()}<main class="journey-content">
    ${heading("SETTINGS", "設定", "アプリ情報と保存データを確認できます。")}
    <section class="journey-card">
      <h2>アプリ情報</h2>
      <p>蛇習慣化アプリ（MICHIRU）</p>
      <p class="subtitle">バージョン 1.0.0</p>
    </section>
    <section class="journey-card">
      <h2>デバッグモード</h2>
      <p class="subtitle">このタブだけで成長をプレビューします。保存済みの習慣は変更しません。</p>
      <label class="schedule-row"><span>デバッグモードを有効にする</span>
        <input type="checkbox" class="switch" id="debug-enabled">
      </label>
      <div id="debug-controls" hidden>
        <p id="debug-count" class="subtitle"></p>
        <div class="reset-actions">
          <button type="button" class="journey-primary" id="debug-advance">1日達成したことにする</button>
          <button type="button" class="habit-list__select" id="debug-reset">プレビューを戻す</button>
        </div>
      </div>
    </section>
    <section class="journey-card">
      <h2>保存データ</h2>
      <p class="subtitle">習慣と達成記録は、このブラウザの localStorage に保存されます。</p>
      <button type="button" class="habit-list__select" id="reset-data">保存データを初期化</button>
    </section>
    <button type="button" class="journey-primary" id="settings-back">ホームへ戻る</button>
  </main>${nav("settings")}`;
  const toggle = root.querySelector("#debug-enabled");
  const controls = root.querySelector("#debug-controls");
  const advance = root.querySelector("#debug-advance");
  function refreshDebugControls() {
    const state = getDebugState();
    toggle.checked = state.enabled;
    controls.hidden = !state.enabled;
    root.querySelector("#debug-count").textContent = `プレビュー累計 ${state.days} / 75 日`;
    advance.disabled = state.days >= 75;
  }
  toggle.onchange = () => { setDebugEnabled(toggle.checked); refreshDebugControls(); };
  advance.onclick = () => { advanceDebugDay(); refreshDebugControls(); };
  root.querySelector("#debug-reset").onclick = () => { resetDebugDays(); refreshDebugControls(); };
  refreshDebugControls();
  root.querySelector("#settings-back").onclick = home;
  root.querySelector("#reset-data").onclick = confirmReset;
  bindNavigation();
}

function confirmReset() {
  const dialog = document.createElement("dialog");
  dialog.className = "moon-dialog";
  dialog.setAttribute("aria-labelledby", "reset-title");
  dialog.innerHTML = `<h2 id="reset-title">保存データを初期化しますか？</h2>
    <p>すべての習慣と達成記録を削除します。この操作は取り消せません。</p>
    <p class="field__error" role="alert"></p>
    <div class="reset-actions">
      <button type="button" class="habit-list__select" id="reset-cancel" autofocus>キャンセル</button>
      <button type="button" class="journey-primary" id="reset-confirm">すべて削除する</button>
    </div>`;
  root.append(dialog);
  const origin = root.querySelector("#reset-data");
  let resetSucceeded = false;
  dialog.querySelector("#reset-cancel").onclick = () => dialog.close();
  dialog.querySelector("#reset-confirm").onclick = () => {
    if (clearState()) {
      resetSucceeded = true;
      setDebugEnabled(false);
      dialog.close();
      home();
      focusScreenHeading();
    } else {
      dialog.querySelector("[role=alert]").textContent = SAVE_ERROR;
    }
  };
  dialog.addEventListener("close", () => {
    dialog.remove();
    if (!resetSucceeded) origin?.focus();
  }, { once: true });
  dialog.showModal();
}

function showHistory() {
  const habit = getDisplayHabit();
  root.innerHTML = `${header()}<main class="journey-content">
    ${heading("HISTORY", "達成記録", "挑戦中の習慣の達成日を振り返ります。")}
    <section class="journey-card" aria-labelledby="history-name">
      <h2 id="history-name"></h2>
      <p id="best-streak" class="subtitle"></p>
      <div id="history-list"></div>
      <details><summary>月別の達成日一覧</summary><div id="history-groups"></div></details>
    </section>
    <button type="button" class="journey-primary" id="history-back">ホームへ戻る</button>
  </main>${nav("history")}`;
  root.querySelector("#history-name").textContent = habit?.name ?? "挑戦中の習慣はありません";
  const container = root.querySelector("#history-list");
  root.querySelector("#best-streak").textContent = `連続記録の自己ベスト ${longestStreak(habit?.completionDates)} 日`;
  const groups = root.querySelector("#history-groups");
  const historyGroups = groupCompletionHistory(habit);
  if (!historyGroups.length) groups.textContent = "達成記録はありません。";
  for (const group of historyGroups) {
    const section = document.createElement("section");
    const title = document.createElement("h3");
    title.textContent = `${group.month} · ${new Set(group.dates).size} 日`;
    const list = document.createElement("ul");
    for (const date of new Set(group.dates)) {
      const item = document.createElement("li");
      item.textContent = date;
      list.append(item);
    }
    section.append(title, list);
    groups.append(section);
  }
  const dates = new Set(getCompletionHistory(habit));
  const today = toLocalDateKey(new Date());
  let offset = 0;
  function renderCalendar() {
    const month = calendarMonth(today, offset);
    container.replaceChildren();
    const controls = document.createElement("div");
    controls.className = "calendar-controls";
    const previous = document.createElement("button");
    previous.type = "button";
    previous.className = "habit-list__select";
    previous.textContent = "前月";
    const title = document.createElement("h3");
    title.textContent = month.key + ` · ${countMonthCompletions(habit, month.key)} 日`;
    title.setAttribute("aria-live", "polite");
    const next = document.createElement("button");
    next.type = "button";
    next.className = "habit-list__select";
    next.textContent = "翌月";
    previous.onclick = () => { offset--; renderCalendar(); container.querySelector("button").focus(); };
    next.onclick = () => { offset++; renderCalendar(); container.querySelector(".calendar-next").focus(); };
    next.classList.add("calendar-next");
    controls.append(previous, title, next);
    const grid = document.createElement("div");
    grid.className = "calendar-grid";
    for (const weekday of ["日", "月", "火", "水", "木", "金", "土"]) {
      const label = document.createElement("span");
      label.className = "calendar-weekday";
      label.textContent = weekday;
      grid.append(label);
    }
    for (let i = 0; i < month.leading; i++) {
      const blank = document.createElement("span");
      blank.setAttribute("aria-hidden", "true");
      grid.append(blank);
    }
    for (const date of month.days) {
      const day = document.createElement("span");
      const completed = dates.has(date);
      day.className = "calendar-day" + (completed ? " calendar-day--done" : "");
      day.textContent = String(Number(date.slice(-2))) + (completed ? " ✓" : "");
      day.setAttribute("aria-label", date + (completed ? " 達成" : " 記録なし"));
      if (date === today) day.setAttribute("aria-current", "date");
      grid.append(day);
    }
    container.append(controls, grid);
    if (!month.days.some(date => dates.has(date))) {
      const empty = document.createElement("p");
      empty.className = "subtitle";
      empty.textContent = "この月の達成記録はありません。";
      container.append(empty);
    }
  }
  renderCalendar();
  root.querySelector("#history-back").onclick = home;
  bindNavigation();
}

function createScreen() {
  root.innerHTML = `<header class="journey-header">
    <button class="header-badge" type="button" id="back" aria-label="キャンセルしてホームに戻る" title="キャンセル">${icon("imgBackIcon")}</button>
    <strong>習慣の設定</strong><span class="date-chip">新規作成</span></header>
    <main class="journey-content">
    ${heading("NEW HABIT", "習慣をつくる", "まずは毎日できる、小さなことから。")}
    <p class="note-strip">${icon("imgLeafIcon")} 一度に取り組める習慣は1つです。</p>
    <form id="habit-form" class="habit-form" novalidate>
      <div class="form-group"><label for="habit-name-input">習慣の名前</label>
        <input id="habit-name-input" name="name" maxlength="50" placeholder="朝5分ストレッチ" aria-describedby="name-help name-error" required>
        <p id="name-help" class="form-help">「何を・どれくらい」を決めておくと続けやすくなります。</p>
        <p id="name-error" class="field__error" role="alert"></p>
      </div>
      <fieldset class="form-group"><legend>カテゴリ</legend><div class="category-options">
        ${categories.map((c, i) => `<label class="category-option"><input type="radio" name="category" value="${c.label}" ${i === 0 ? "checked" : ""}>${icon(c.icon)} ${c.label}</label>`).join("")}
      </div></fieldset>
      <div class="form-group"><span class="form-label">頻度とリマインダー</span>
        <div class="schedule-card">
          <div class="schedule-row">${icon("imgLogIcon")}<span>繰り返し</span><strong>毎日</strong></div>
          <label class="schedule-row">${icon("imgBellIcon")}<span>リマインダー</span><input type="checkbox" name="reminder" class="switch" checked></label>
          <label class="schedule-row">${icon("imgClockIcon")}<span>通知時刻</span><input type="time" name="time" value="07:30" required></label>
        </div>
      </div>
    </form>
    <section class="journey-card" aria-labelledby="added-heading">
      <h2 id="added-heading">習慣一覧</h2>
      <div id="added-habits" aria-live="polite"></div>
    </section></main>
    <footer class="form-footer"><button class="journey-primary" type="submit" form="habit-form">${icon("imgPlusIcon")} 追加</button></footer>`;
  root.querySelector("#back").onclick = () => { home(); focusScreenHeading(); };
  const form = root.querySelector("#habit-form");
  const list = root.querySelector("#added-habits");
  renderHabitList(list, undefined, { onSelect: handleHabitSelect, onEdit: editHabit, onDelete: confirmDeleteHabit });
  const invalidName = bindNameValidation(form.elements.name, root.querySelector("#name-error"));
  const reminder = form.elements.reminder;
  const time = form.elements.time;
  reminder.onchange = () => { time.disabled = !reminder.checked; };
  form.onsubmit = event => {
    event.preventDefault();
    const name = form.elements.name.value;
    const error = root.querySelector("#name-error");
    if (form.dataset.submitting === "true") return;
    error.textContent = "";
    if (reminder.checked && !time.value) {
      error.textContent = "通知時刻を入力してください。";
      time.focus();
      return;
    }
    form.dataset.submitting = "true";
    const submit = root.querySelector('[type="submit"]');
    submit.disabled = true;
    try {
      addHabit(name, undefined, {
        category: form.elements.category.value,
        reminderEnabled: reminder.checked,
        reminderTime: time.value
      });
    } catch (cause) {
      if (cause instanceof TypeError) invalidName("習慣名を1〜50文字で入力してください。");
      else error.textContent = SAVE_ERROR;
      form.dataset.submitting = "false";
      submit.disabled = false;
      form.elements.name.focus();
      return;
    }
    form.elements.name.value = "";
    renderHabitList(list, undefined, { onSelect: handleHabitSelect, onEdit: editHabit, onDelete: confirmDeleteHabit });
    form.dataset.submitting = "false";
    submit.disabled = false;
    form.elements.name.focus();
  };
}


let displayedDate = toLocalDateKey(new Date());
let pendingRefresh = false;
function refreshVisibleScreen() {
  if (root.querySelector("dialog[open]")) {
    pendingRefresh = true;
    return;
  }
  pendingRefresh = false;
  if (root.querySelector("#habit-form")) {
    renderHabitList(root.querySelector("#added-habits"), undefined, {
      onSelect: handleHabitSelect, onEdit: editHabit, onDelete: confirmDeleteHabit
    });
    return;
  }
  const page = root.querySelector('[aria-current="page"]')?.dataset.page;
  const pages = { home, habits: showCurrentHabit, history: showHistory, journey: showJourney, settings: showSettings };
  pages[page]?.();
}
window.addEventListener("storage", event => {
  if (isHabitStorageEvent(event)) refreshVisibleScreen();
});
root.addEventListener("close", () => {
  if (pendingRefresh) queueMicrotask(refreshVisibleScreen);
}, true);
function checkLocalDay() {
  const today = toLocalDateKey(new Date());
  if (today === displayedDate) return;
  displayedDate = today;
  if (root.querySelector('[aria-current="page"][data-page="home"]')) refreshVisibleScreen();
}
window.setInterval(checkLocalDay, 15000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) checkLocalDay();
});
window.addEventListener("focus", checkLocalDay);
home();
