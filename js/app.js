import { getActiveHabit, addHabit, completeHabit, selectHabit } from "./habitService.js";
import { renderHabitList } from "./habitList.js";
import { getCompletionHistory } from "./completionHistory.js";
import { toLocalDateKey, getPreviousDateKey } from "./date.js";

const root = document.querySelector("#app");
const asset = name => `./assets/${name}.svg`;
const icon = name => `<img class="screen-icon" src="${asset(name)}" alt="">`;
const categories = [
  { label: "運動", icon: "imgStretchIcon" },
  { label: "読書", icon: "imgBookIcon" },
  { label: "その他", icon: "imgSunIcon" }
];
const illustration = [
  ["imgFrame", 0, 0, 342, 240], ["imgMoon", 275.8, 19, 23.2, 23.7],
  ["imgNightSpecks", 93.2, 20.9, 218.9, 32], ["imgValley", 0, 67, 342, 173],
  ["imgLeftPine", 5, 68, 31, 44], ["imgSmallPine", 27, 87, 20, 29],
  ["imgRightPine", 312, 73, 29, 38], ["imgRestingShadow", 58.75, 170.65, 189.3, 22.5],
  ["imgSnake", 63.61, 54.91, 213.38, 132.95], ["imgFernLeft", 7, 182, 44, 40],
  ["imgFernRight", 290, 182, 37, 40], ["imgOchreSprouts", 45, 174, 231, 51],
  ["imgFieldStipple", 61, 149.3, 224.7, 66.7]
];

function illustrationMarkup() {
  return `<div class="forest-art" role="img" aria-label="森で月を目指す蛇">
    ${illustration.map(([name, x, y, w, h]) => `<img alt="" src="${asset(name)}" style="left:${x / 342 * 100}%;top:${y / 240 * 100}%;width:${w / 342 * 100}%;height:${h / 240 * 100}%">`).join("")}
  </div>`;
}

function header() {
  const date = new Intl.DateTimeFormat("ja-JP", { month: "long", day: "numeric", weekday: "short" }).format(new Date()).replace("日(", "日・").replace(")", "");
  return `<header class="journey-header"><span class="header-badge">${icon("imgSnakeIcon")}</span><strong>MICHIRU</strong><span class="date-chip">${date}</span></header>`;
}

function nav(current = "home") {
  const items = [
    ["home", "ホーム", "imgHomeIcon"], ["habits", "習慣", "imgHabitIcon"],
    [null, "蛇の旅", "imgSnakeIcon1"], ["history", "記録", "imgLogIcon"],
    [null, "設定", "imgGearIcon"]
  ];
  return `<nav class="journey-nav" aria-label="メインナビゲーション">${items.map(([page, label, image]) =>
    `<button type="button" class="nav-tab" ${page ? `data-page="${page}"` : "disabled"} ${page === current ? 'aria-current="page"' : ""}><span>${icon(image)}</span>${label}</button>`
  ).join("")}</nav>`;
}

function bindNavigation() {
  const pages = { home, habits: showCurrentHabit, history: showHistory };
  for (const button of root.querySelectorAll("[data-page]")) {
    button.onclick = pages[button.dataset.page];
  }
}

function heading(eyebrow, title, description) {
  return `<div class="screen-heading"><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p class="subtitle">${description}</p></div>`;
}

function currentStreak(dates) {
  const set = new Set(Array.isArray(dates) ? dates : []);
  const today = toLocalDateKey(new Date());
  let day = set.has(today) ? today : getPreviousDateKey(today);
  let count = 0;
  while (set.has(day)) {
    count++;
    day = getPreviousDateKey(day);
  }
  return count;
}

function home() {
  const habit = getActiveHabit();
  root.innerHTML = `${header()}<main class="journey-content">
    ${heading("TODAY", "今日のひと歩き", "小さな一歩が、月へつながる。")}
    ${illustrationMarkup()}
    <section class="journey-card today-card">
      <div class="card-heading"><span class="eyebrow">TODAY’S HABIT</span><span class="status-chip" id="status"></span></div>
      <div class="habit-identity"><span class="identity-icon" id="category-icon"></span>
        <div><h2 id="habit-name"></h2><p class="subtitle" id="habit-meta"></p></div>
      </div>
    </section>
    <button class="journey-primary" id="home-action"></button>
    <div class="streak-strip">${icon("imgLeafIcon")}<strong id="streak"></strong><span>昨日までの記録</span></div>
  </main>${nav()}`;
  const today = toLocalDateKey(new Date());
  const done = habit?.completionDates?.includes(today);
  root.querySelector("#status").textContent = done ? "達成済み" : "未達成";
  root.querySelector("#habit-name").textContent = habit?.name ?? "習慣をつくろう";
  root.querySelector("#habit-meta").textContent = habit
    ? [habit.category || "その他", habit.reminderEnabled ? `リマインダー ${habit.reminderTime}` : "毎日"].join(" ・ ")
    : "まずは毎日できる、小さなことから。";
  root.querySelector("#category-icon").innerHTML = icon(categories.find(c => c.label === habit?.category)?.icon || "imgBookIcon");
  root.querySelector("#streak").textContent = `${currentStreak(habit?.completionDates)}日連続`;
  const action = root.querySelector("#home-action");
  action.innerHTML = habit ? `${icon("imgCheckIcon")} ${done ? "今日は達成済み" : "今日を達成"}` : `${icon("imgPlusIcon")} 習慣をつくる`;
  action.disabled = Boolean(done);
  action.addEventListener("click", () => {
    if (!habit) return createScreen();
    if (completeHabit(habit.id, toLocalDateKey(new Date()))) home();
    else showError("保存できませんでした。もう一度お試しください。");
  });
  bindNavigation();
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
    showError("習慣を切り替えられませんでした。もう一度お試しください。");
  }
}

function showCurrentHabit() {
  root.innerHTML = `${header()}<main class="journey-content">
    ${heading("MY HABIT", "習慣一覧", "登録した習慣を確認できます。")}
    <div id="habit-list" aria-live="polite"></div>
    <button class="journey-primary" id="create-habit">${icon("imgPlusIcon")} 習慣をつくる</button>
  </main>${nav("habits")}`;
  renderHabitList(root.querySelector("#habit-list"), undefined, { onSelect: handleHabitSelect });
  bindNavigation();
  root.querySelector("#create-habit").onclick = createScreen;
}

function showHistory() {
  const habit = getActiveHabit();
  root.innerHTML = `${header()}<main class="journey-content">
    ${heading("HISTORY", "達成記録", "挑戦中の習慣の達成日を振り返ります。")}
    <section class="journey-card" aria-labelledby="history-name">
      <h2 id="history-name"></h2>
      <div id="history-list"></div>
    </section>
    <button type="button" class="journey-primary" id="history-back">ホームへ戻る</button>
  </main>${nav("history")}`;
  root.querySelector("#history-name").textContent = habit?.name ?? "挑戦中の習慣はありません";
  const container = root.querySelector("#history-list");
  const dates = getCompletionHistory(habit);
  if (!dates.length) {
    const empty = document.createElement("p");
    empty.className = "subtitle";
    empty.textContent = "まだ達成記録がありません。ホームから今日の達成を記録しましょう。";
    container.append(empty);
  } else {
    const list = document.createElement("ul");
    list.className = "history-list";
    for (const date of dates) {
      const item = document.createElement("li");
      const time = document.createElement("time");
      time.dateTime = date;
      time.textContent = date;
      item.append(time);
      list.append(item);
    }
    container.append(list);
  }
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
  root.querySelector("#back").onclick = home;
  const form = root.querySelector("#habit-form");
  const list = root.querySelector("#added-habits");
  renderHabitList(list, undefined, { onSelect: handleHabitSelect });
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
      error.textContent = cause instanceof TypeError
        ? "習慣名を1〜50文字で入力してください。"
        : "保存できませんでした。もう一度お試しください。";
      form.dataset.submitting = "false";
      submit.disabled = false;
      form.elements.name.focus();
      return;
    }
    form.elements.name.value = "";
    renderHabitList(list, undefined, { onSelect: handleHabitSelect });
    form.dataset.submitting = "false";
    submit.disabled = false;
    form.elements.name.focus();
  };
}

home();
