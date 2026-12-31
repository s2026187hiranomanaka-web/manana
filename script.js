// ========================================
// ToDoカレンダー
// 予定・月ごとの目標・デザイン設定を保存
// ========================================

const STORAGE_KEY = 'class-todo-items-v1';
const GOAL_STORAGE_KEY = 'class-todo-month-goals-v1';
const SETTINGS_KEY = 'class-todo-design-settings-v1';

const $ = (id) => document.getElementById(id);

// HTML要素
const form = $('todo-form');
const input = $('todo-input');
const dateInput = $('todo-date');
const categoryInput = $('todo-category');
const priorityInput = $('todo-priority');
const calendarGrid = $('calendar-grid');
const monthHeading = $('month-heading');
const goalForm = $('goal-form');
const goalInput = $('month-goal');
const goalMessage = $('goal-message');
const futureList = $('future-list');
const futureEmpty = $('future-empty');
const undatedSection = $('undated-section');
const undatedList = $('undated-list');

const detailDialog = $('detail-dialog');
const detailForm = $('detail-form');
const detailTaskName = $('detail-task-name');
const detailTaskDate = $('detail-task-date');
const detailSummary = $('detail-summary');
const detailDate = $('detail-date');
const detailStartDate = $('detail-start-date');
const detailEndDate = $('detail-end-date');
const detailTimeStart = $('detail-time-start');
const detailTimeEnd = $('detail-time-end');
const detailCategory = $('detail-category');
const detailPriority = $('detail-priority');
const detailChecklist = $('detail-is-checklist');
const detailStatusGroup = $('detail-status-group');
const detailNotes = $('detail-notes');
const detailStatus = $('detail-status');

// ========================================
// カテゴリー・優先度・進みぐあい
// ========================================

const categoryNames = {
  club: '部活',
  study: '勉強',
  test: 'テスト',
  submit: '提出物',
  event: '学校行事',
  other: 'その他'
};

const priorityNames = {
  high: '高',
  medium: '中',
  low: '低'
};

const priorityOrder = {
  high: 0,
  medium: 1,
  low: 2
};

const statusNames = {
  todo: '未着手',
  doing: '進行中',
  done: '完了'
};

// ========================================
// テーマカラー
// ========================================

const themeChoices = [
  { id: 'cream', name: 'ペールオレンジ', color: '#e9a66f' },
  { id: 'sage', name: 'セージ', color: '#a9b98b' },
  { id: 'pink', name: 'さくら', color: '#e7a9a0' },
  { id: 'blue', name: 'スモークブルー', color: '#9ebbd0' },
  { id: 'lavender', name: 'ラベンダー', color: '#b6a6ce' }
];

const fontChoices = [
  { id: 'rounded', name: '丸ゴシック', sample: 'あいう' },
  { id: 'gothic', name: 'ゴシック', sample: 'あいう' },
  { id: 'serif', name: '明朝', sample: 'あいう' },
  { id: 'hand', name: '手書き風', sample: 'あいう' },
  { id: 'system', name: 'シンプル', sample: 'あいう' }
];

// ========================================
// 動物20種類
// ========================================

const mascotChoices = [
  { number: 1, name: 'ねこ', file: '01_ねこ.png', aliases: ['猫', 'ネコ', 'cat'] },
  { number: 2, name: 'うさぎ', file: '02_うさぎ.png', aliases: ['兎', 'ウサギ', 'rabbit'] },
  { number: 3, name: 'くま', file: '03_くま.png', aliases: ['熊', 'クマ', 'bear'] },
  { number: 4, name: 'くま', file: '04_くま.png', aliases: ['茶色のくま', 'ちゃいろのくま', 'brown bear'] },
  { number: 5, name: 'ライオン', file: '05_ライオン.png', aliases: ['lion'] },
  { number: 6, name: 'さる', file: '06_さる.png', aliases: ['猿', 'サル', 'monkey'] },
  { number: 7, name: 'とら', file: '07_とら.png', aliases: ['虎', 'トラ', 'tiger'] },
  { number: 8, name: 'いぬ', file: '08_いぬ.png', aliases: ['犬', 'イヌ', 'dog'] },
  { number: 9, name: 'パンダ', file: '09_パンダ.png', aliases: ['panda'] },
  { number: 10, name: 'コアラ', file: '10_コアラ.png', aliases: ['koala'] },
  { number: 11, name: 'ぶた', file: '11_ぶた.png', aliases: ['豚', 'ブタ', 'pig'] },
  { number: 12, name: 'ぞう', file: '12_ぞう.png', aliases: ['象', 'ゾウ', 'elephant'] },
  { number: 13, name: 'ペンギン', file: '13_ペンギン.png', aliases: ['penguin'] },
  { number: 14, name: 'きつね', file: '14_きつね.png', aliases: ['狐', 'キツネ', 'fox'] },
  { number: 15, name: 'くま', file: '15_くま.png', aliases: ['茶色のくま', 'ちゃいろのくま'] },
  { number: 16, name: 'うし', file: '16_うし.png', aliases: ['牛', 'ウシ', 'cow'] },
  { number: 17, name: 'ひつじ', file: '17_ひつじ.png', aliases: ['羊', 'ヒツジ', 'sheep'] },
  { number: 18, name: 'にわとり', file: '18_にわとり.png', aliases: ['鶏', 'ニワトリ', 'とり', '鳥', 'chicken'] },
  { number: 19, name: 'ひよこ', file: '19_ひよこ.png', aliases: ['ヒヨコ', 'chick'] },
  { number: 20, name: 'うま', file: '20_うま.png', aliases: ['馬', 'ウマ', 'horse'] }
];

// ========================================
// アプリの状態
// ========================================

let todos = loadTodos();
let monthGoals = loadGoals();
let selectedTodoId = null;

let displayedMonth = new Date(
  new Date().getFullYear(),
  new Date().getMonth(),
  1
);

let currentView = 'calendar';
let boardWeekOffset = 0;

let settings = loadSettings();
const HEALTH_STORAGE_KEY = 'class-todo-health-v1';
let healthRecords = loadHealthRecords();
let healthMonthOffset = 0;
let selectedHealthDate = '';

// ========================================
// データの整理
// ========================================

function normalizeTodo(todo) {
  const status = ['todo', 'doing', 'done'].includes(todo.status)
    ? todo.status
    : (todo.completed ? 'done' : 'todo');

  let category = todo.category || 'other';

  if (category === 'test-study') {
    category = 'study';
  }

  if (!categoryNames[category]) {
    category = 'other';
  }

  return {
    ...todo,
    status,
    completed: status === 'done',
    time: todo.time || '',
    timeStart: todo.timeStart || (todo.time && todo.time.includes('～') ? todo.time.split('～')[0].trim() : todo.time || ''),
    timeEnd: todo.timeEnd || (todo.time && todo.time.includes('～') ? todo.time.split('～')[1].trim() : ''),
    notes: todo.notes || '',
    summary: todo.summary || '',
    startDate: todo.startDate || '',
    endDate: todo.endDate || '',
    isChecklist: todo.isChecklist !== false,
    category,
    priority: priorityNames[todo.priority] ? todo.priority : ''
  };
}

todos = todos.map(normalizeTodo);

// ========================================
// 初期設定
// ========================================

const today = new Date();

dateInput.value = toDateKey(today);

applySettings();
renderAll();
renderMascot();
renderSettingChoices();
renderMascotSettings();
switchView('calendar');

// ========================================
// 予定の追加
// ========================================

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();
  const mode = document.querySelector('[data-date-mode].is-active')?.dataset.dateMode || 'single';
  const date = dateInput.value;
  const startDate = $('todo-start-date').value;
  const endDate = $('todo-end-date').value;
  const timeStart = $('todo-time-start').value;
  const timeEnd = $('todo-time-end').value;
  const message = $('todo-message');

  if (!text) {
    message.textContent = '予定の名前を入力してください。';
    input.focus();
    return;
  }

  if (mode === 'single' && !date) {
    message.textContent = '日付または期間を設定してください。';
    dateInput.focus();
    return;
  }

  if (mode === 'range' && (!startDate || !endDate || endDate < startDate)) {
    message.textContent = '開始日と、開始日以降の終了日を設定してください。';
    return;
  }

  if ((timeStart && !timeEnd) || (!timeStart && timeEnd)) {
    message.textContent = '時間は開始・終了の両方を入力してください。';
    return;
  }

  const isChecklist = $('todo-is-checklist').checked;

  todos.push({
    id: createId(),
    text,
    date: mode === 'single' ? date : '',
    startDate: mode === 'range' ? startDate : '',
    endDate: mode === 'range' ? endDate : '',
    category: categoryInput.value,
    priority: isChecklist ? (priorityInput.value || '') : '',
    timeStart,
    timeEnd,
    time: timeStart ? `${timeStart}${timeEnd ? `～${timeEnd}` : ''}` : '',
    summary: '',
    notes: '',
    isChecklist,
    completed: false,
    status: 'todo'
  });

  input.value = '';
  $('todo-time-start').value = '';
  $('todo-time-end').value = '';
  $('todo-is-checklist').checked = true;
  priorityInput.disabled = false;
  priorityInput.closest('.field-group').classList.remove('is-disabled');
  priorityInput.value = '';

  message.textContent = '予定が追加されました！';
  saveAndRender();

  window.clearTimeout(addMessageTimer);
  addMessageTimer = window.setTimeout(() => {
    message.textContent = '';
  }, 3500);
});

let addMessageTimer = null;

// 日付・期間の切り替え
document.querySelectorAll('[data-date-mode]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-date-mode]').forEach(item => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });

    const rangeMode = button.dataset.dateMode === 'range';
    $('single-date-area').hidden = rangeMode;
    $('date-range-area').hidden = !rangeMode;
  });
});

$('todo-is-checklist').addEventListener('change', () => {
  const enabled = $('todo-is-checklist').checked;
  priorityInput.disabled = !enabled;
  priorityInput.closest('.field-group').classList.toggle('is-disabled', !enabled);
});

detailDate.addEventListener('input', () => {
  if (detailDate.value) {
    detailStartDate.value = '';
    detailEndDate.value = '';
  }
});

detailStartDate.addEventListener('input', () => {
  if (detailStartDate.value) detailDate.value = '';
});

detailEndDate.addEventListener('input', () => {
  if (detailEndDate.value) detailDate.value = '';
});

detailChecklist.addEventListener('change', () => {
  const enabled = detailChecklist.checked;
  detailPriority.disabled = !enabled;
  detailPriority.closest('.field-group').classList.toggle('is-disabled', !enabled);
  detailStatusGroup.hidden = !enabled;
});

// ========================================
// 予定の詳細・編集
// ========================================

detailForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const todo = todos.find(item => item.id === selectedTodoId);
  if (!todo) return;

  const date = detailDate.value;
  const startDate = detailStartDate.value;
  const endDate = detailEndDate.value;
  const timeStart = detailTimeStart.value;
  const timeEnd = detailTimeEnd.value;

  if ((!date && (!startDate || !endDate)) || (startDate && endDate < startDate)) {
    $('detail-message').textContent = '日付、または正しい期間を設定してください。';
    return;
  }

  if ((timeStart && !timeEnd) || (!timeStart && timeEnd)) {
    $('detail-message').textContent = '時間は開始・終了の両方を入力してください。';
    return;
  }

  const isChecklist = detailChecklist.checked;

  todo.text = detailTaskName.value.trim();
  todo.summary = detailSummary.value.trim();
  todo.date = date;
  todo.startDate = date ? '' : startDate;
  todo.endDate = date ? '' : endDate;
  todo.timeStart = timeStart;
  todo.timeEnd = timeEnd;
  todo.time = timeStart ? `${timeStart}～${timeEnd}` : '';
  todo.category = detailCategory.value;
  todo.isChecklist = isChecklist;
  todo.priority = isChecklist ? detailPriority.value : '';

  if (isChecklist) {
    todo.status = detailStatus.value;
    todo.completed = todo.status === 'done';
  } else {
    todo.status = 'todo';
    todo.completed = false;
  }

  todo.notes = detailNotes.value.trim();

  detailDialog.close();
  saveAndRender();
});

detailDialog.addEventListener('close', () => {
  selectedTodoId = null;
});

function openDetail(todo) {
  selectedTodoId = todo.id;
  detailTaskName.value = todo.text;
  detailSummary.value = todo.summary || '';
  detailDate.value = todo.date || '';
  detailStartDate.value = todo.startDate || '';
  detailEndDate.value = todo.endDate || '';
  detailTimeStart.value = todo.timeStart || '';
  detailTimeEnd.value = todo.timeEnd || '';
  detailCategory.value = todo.category;
  detailPriority.value = todo.priority || '';
  detailChecklist.checked = todo.isChecklist !== false;
  detailNotes.value = todo.notes || '';
  detailStatus.value = getStatus(todo);
  detailStatusGroup.hidden = !detailChecklist.checked;
  detailPriority.disabled = !detailChecklist.checked;
  detailPriority.closest('.field-group').classList.toggle('is-disabled', !detailChecklist.checked);
  $('detail-message').textContent = '';
  detailDialog.showModal();
}

// ========================================
// 予定の削除
// ========================================

$('delete-todo-button').addEventListener('click', () => {
  if (!selectedTodoId) return;
  if (!window.confirm('この予定を削除しますか？')) return;

  todos = todos.filter(todo => todo.id !== selectedTodoId);
  detailDialog.close();
  saveAndRender();
});

// ========================================
// カレンダーの移動
// ========================================

$('prev-month').addEventListener('click', () => {
  displayedMonth.setMonth(displayedMonth.getMonth() - 1);
  renderAll();
});

$('next-month').addEventListener('click', () => {
  displayedMonth.setMonth(displayedMonth.getMonth() + 1);
  renderAll();
});

$('today-button').addEventListener('click', () => {
  displayedMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  renderAll();
});

// ========================================
// 月ごとの目標
// ========================================

goalForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const key = `${displayedMonth.getFullYear()}-${String(displayedMonth.getMonth() + 1).padStart(2, '0')}`;
  const value = goalInput.value.trim();

  if (value) {
    monthGoals[key] = value;
  } else {
    delete monthGoals[key];
  }

  localStorage.setItem(GOAL_STORAGE_KEY, JSON.stringify(monthGoals));
  renderGoal();

  goalMessage.textContent = '保存しました';
  window.setTimeout(() => {
    goalMessage.textContent = '';
  }, 2500);
});

// ========================================
// ボードの週移動
// ========================================

$('prev-week').addEventListener('click', () => {
  boardWeekOffset--;
  renderBoard();
  renderHealth();
});

$('next-week').addEventListener('click', () => {
  boardWeekOffset++;
  renderBoard();
  renderHealth();
});

// ========================================
// 健康チェック
// ========================================

function loadHealthRecords() {
  try {
    const saved = localStorage.getItem(HEALTH_STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

function saveHealthRecords() {
  localStorage.setItem(HEALTH_STORAGE_KEY, JSON.stringify(healthRecords));
}

function getHealthWeekDates() {
  const now = new Date();
  const base = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + boardWeekOffset * 7
  );

  const day = base.getDay();
  const sunday = new Date(base);
  sunday.setDate(base.getDate() - day);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(sunday);
    date.setDate(sunday.getDate() + index);
    return toDateKey(date);
  });
}

function getAverage(values) {
  if (!values.length) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function sheepSvg(value, max = 8, large = false) {
  const percent = Math.max(0, Math.min(100, value / max * 100));
  const clipId = `sheep-clip-${Math.random().toString(36).slice(2)}`;

  const wool = 'M13 43 C8 36 12 27 21 26 C20 16 32 12 40 19 C45 9 60 10 65 19 C75 13 87 20 84 31 C94 36 91 48 82 51 C82 61 70 66 61 60 C53 69 39 66 35 60 C25 66 13 58 16 49 C11 48 10 46 13 43 Z';

  const line = 'fill="none" stroke="var(--health-accent)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';

  return `<svg class="stamp-svg sheep-stamp${large ? " large" : ""}" viewBox="0 0 120 82" aria-hidden="true">
    <defs>
      <clipPath id="${clipId}">
        <rect x="0" y="0" width="${percent}%" height="82"/>
      </clipPath>
    </defs>
    <g ${line}>
      <path d="M27 57 L25 72 L31 72 L34 58 M62 59 L64 72 L70 72 L69 57"/>
    </g>
    <path d="${wool}" fill="#fffdf8" stroke="var(--health-accent)" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="${wool}" fill="var(--health-accent)" clip-path="url(#${clipId})"/>
    <path d="${wool}" ${line}/>
    <g ${line} opacity=".9">
      <path d="M23 34 C19 29 25 25 29 29 C32 32 29 36 26 35"/>
      <path d="M39 24 C35 19 42 16 45 21 C47 24 44 27 41 26"/>
      <path d="M55 20 C52 15 59 13 62 18 C64 21 61 24 58 22"/>
      <path d="M72 25 C69 20 76 18 79 22 C81 25 78 28 75 27"/>
      <path d="M73 48 C70 43 77 40 80 44 C82 47 79 50 76 49"/>
    </g>
    <g ${line}>
      <path d="M39 59 L38 74 L45 74 L47 60 M75 57 L77 73 L84 73 L83 53"/>
      <path d="M37 74 L46 74 M76 73 L85 73"/>
    </g>
    <path d="M79 34 C82 23 91 20 101 25 C110 30 113 41 108 51 C104 60 92 62 83 56 C78 51 76 42 79 34 Z" fill="#fffdf8" ${line}/>
    <path d="M82 39 C73 36 71 30 75 27 C80 25 85 31 86 35" fill="#fffdf8" ${line}/>
    <path d="M88 28 C82 24 83 15 90 12 C98 8 106 14 105 22 C104 29 96 31 92 26 C89 22 92 17 96 18 C99 19 99 22 97 23" fill="none" stroke="var(--health-accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="101" cy="39" r="1.8" fill="var(--health-accent)"/>
    <path d="M109 46 L113 47 L109 49 M101 53 Q105 56 109 52" ${line}/>
  </svg>`;
}

function heartSvg(value, max = 5, large = false) {
  const percent = Math.max(0, Math.min(100, value / max * 100));
  const clipId = `heart-clip-${Math.random().toString(36).slice(2)}`;
  const path = 'M50 61 C43 54 17 37 17 23 C17 7 37 5 50 22 C63 5 83 7 83 23 C83 37 57 54 50 61 Z';

  return `<svg class="stamp-svg heart-stamp${large ? " large" : ""}" viewBox="0 0 100 72" aria-hidden="true">
    <defs>
      <clipPath id="${clipId}">
        <rect x="0" y="0" width="${percent}%" height="72"/>
      </clipPath>
    </defs>
    <path d="${path}" fill="none" stroke="#d6ccc2" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${path}" fill="var(--health-accent)" clip-path="url(#${clipId})"/>
    <path d="${path}" fill="none" stroke="var(--health-accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

function renderHealth() {
  const dates = getHealthWeekDates();

  $('health-week-label').textContent = `${formatDate(dates[0])} ～ ${formatDate(dates[6])}`;

  renderHealthDays('sleep', dates);
  renderHealthDays('mood', dates);

  const sleeps = dates
    .map(key => healthRecords[key]?.sleep)
    .filter(value => Number.isFinite(value));

  const moods = dates
    .map(key => healthRecords[key]?.mood)
    .filter(value => Number.isFinite(value));

  const sleepAverage = getAverage(sleeps);
  const moodAverage = getAverage(moods);

  $('sleep-average').textContent = sleepAverage === null
    ? '--'
    : sleepAverage.toFixed(1);

  $('mood-average').textContent = moodAverage === null
    ? '--'
    : moodAverage.toFixed(1);

  $('sleep-count').textContent = `${sleeps.length}日`;
  $('mood-count').textContent = `${moods.length}日`;

  renderHealthMonth();
}

function renderHealthDays(type, dates) {
  const container = type === 'sleep'
    ? $('sleep-week-stamps')
    : $('mood-week-stamps');

  if (!container) return;

  container.replaceChildren();

  dates.forEach(dateKey => {
    const record = healthRecords[dateKey];
    const value = type === 'sleep' ? record?.sleep : record?.mood;

    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'health-day-stamp';
    item.setAttribute('aria-label', `${formatDate(dateKey)}の${type === 'sleep' ? '睡眠' : '心の調子'}を記録`);

    const stamp = document.createElement('span');
    stamp.className = 'health-stamp-icon';

    if (Number.isFinite(value)) {
      stamp.innerHTML = type === 'sleep'
        ? sheepSvg(value)
        : heartSvg(value);
    } else {
      stamp.textContent = type === 'sleep' ? '羊' : '♡';
    }

    const label = document.createElement('span');
    label.className = 'health-day-label';
    label.textContent = formatShortDate(dateKey);

    item.append(stamp, label);

    item.addEventListener('click', () => {
      selectedHealthDate = dateKey;

      if (type === 'sleep') {
        openSleepDialog(dateKey);
      } else {
        openMoodDialog(dateKey);
      }
    });

    container.append(item);
  });
}

function renderHealthMonth() {
  const base = new Date();
  base.setMonth(base.getMonth() + healthMonthOffset);

  $('health-month-label').textContent =
    `${base.getFullYear()}年${base.getMonth() + 1}月`;

  const sleepContainer = $('monthly-sleep-stamps');
  const moodContainer = $('monthly-mood-stamps');

  if (!sleepContainer || !moodContainer) return;

  sleepContainer.replaceChildren();
  moodContainer.replaceChildren();

  const days = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();

  for (let day = 1; day <= days; day++) {
    const date = new Date(base.getFullYear(), base.getMonth(), day);
    const key = toDateKey(date);
    const record = healthRecords[key];

    if (record?.sleep !== undefined) {
      const item = document.createElement('span');
      item.className = 'monthly-health-stamp';
      item.innerHTML = sheepSvg(record.sleep);
      sleepContainer.append(item);
    }

    if (record?.mood !== undefined) {
      const item = document.createElement('span');
      item.className = 'monthly-health-stamp';
      item.innerHTML = heartSvg(record.mood);
      moodContainer.append(item);
    }
  }
}

function openSleepDialog(dateKey) {
  const dialog = $('sleep-dialog');
  const input = $('sleep-hours');

  $('sleep-date-label').textContent = formatDate(dateKey);
  input.value = healthRecords[dateKey]?.sleep ?? '';
  dialog.showModal();
}

function openMoodDialog(dateKey) {
  const dialog = $('mood-dialog');

  $('mood-date-label').textContent = formatDate(dateKey);

  const current = healthRecords[dateKey]?.mood ?? 0;

  document.querySelectorAll('[data-mood-value]').forEach(button => {
    button.setAttribute(
      'aria-pressed',
      String(Number(button.dataset.moodValue) === current)
    );
  });

  dialog.showModal();
}

$('sleep-form').addEventListener('submit', event => {
  event.preventDefault();

  const value = Number($('sleep-hours').value);

  if (!Number.isFinite(value) || value < 0 || value > 24) return;

  healthRecords[selectedHealthDate] ||= {};
  healthRecords[selectedHealthDate].sleep = value;

  saveHealthRecords();
  $('sleep-dialog').close();
  renderHealth();
});

$('sleep-close').addEventListener('click', () => {
  $('sleep-dialog').close();
});

document.querySelectorAll('[data-mood-value]').forEach(button => {
  button.addEventListener('click', () => {
    const value = Number(button.dataset.moodValue);

    healthRecords[selectedHealthDate] ||= {};
    healthRecords[selectedHealthDate].mood = value;

    saveHealthRecords();
    $('mood-dialog').close();
    renderHealth();
  });
});

$('mood-close').addEventListener('click', () => {
  $('mood-dialog').close();
});

$('health-prev-month').addEventListener('click', () => {
  healthMonthOffset--;
  renderHealthMonth();
});

$('health-next-month').addEventListener('click', () => {
  healthMonthOffset++;
  renderHealthMonth();
});

// ========================================
// 以下、予定・ボード・設定の表示処理
// ========================================

function loadTodos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function loadGoals() {
  try {
    const saved = localStorage.getItem(GOAL_STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

function loadSettings() {
  const defaults = {
    theme: 'cream',
    font: 'rounded',
    mascotMode: 'random',
    favoriteMascot: 1
  };

  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
  } catch {
    return defaults;
  }
}

function saveSettings() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  renderAll();
  renderBoard();
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function formatDate(dateKey) {
  if (!dateKey) return '';

  const date = new Date(`${dateKey}T00:00:00`);

  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

function formatShortDate(dateKey) {
  const date = new Date(`${dateKey}T00:00:00`);
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function getStatus(todo) {
  return todo.status || (todo.completed ? 'done' : 'todo');
}

function getTodoDateText(todo) {
  if (todo.date) return formatDate(todo.date);

  if (todo.startDate && todo.endDate) {
    return `${formatDate(todo.startDate)} ～ ${formatDate(todo.endDate)}`;
  }

  return '日付未設定';
}

function isTodoOnDate(todo, dateKey) {
  if (todo.date) return todo.date === dateKey;

  if (todo.startDate && todo.endDate) {
    return dateKey >= todo.startDate && dateKey <= todo.endDate;
  }

  return false;
}

function renderAll() {
  renderCalendar();
  renderGoal();
  renderFuture();
  renderUndated();
}

function renderGoal() {
  const key = `${displayedMonth.getFullYear()}-${String(displayedMonth.getMonth() + 1).padStart(2, '0')}`;

  goalInput.value = monthGoals[key] || '';

  $('month-heading').textContent =
    `${displayedMonth.getFullYear()}年${displayedMonth.getMonth() + 1}月`;
}

function renderCalendar() {
  const year = displayedMonth.getFullYear();
  const month = displayedMonth.getMonth();

  monthHeading.textContent = `${year}年${month + 1}月`;

  calendarGrid.replaceChildren();

  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];

  weekdays.forEach((day, index) => {
    const heading = document.createElement('div');
    heading.className = `weekday ${index === 0 ? 'weekday-sun' : ''} ${index === 6 ? 'weekday-sat' : ''}`;
    heading.textContent = day;
    calendarGrid.append(heading);
  });

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();
  const previousLastDate = new Date(year, month, 0).getDate();

  const totalCells = Math.ceil((firstDay + lastDate) / 7) * 7;

  const todayKey = toDateKey(new Date());

  for (let index = 0; index < totalCells; index++) {
    const dayNumber = index - firstDay + 1;

    let date;

    if (dayNumber < 1) {
      date = new Date(year, month - 1, previousLastDate + dayNumber);
    } else if (dayNumber > lastDate) {
      date = new Date(year, month + 1, dayNumber - lastDate);
    } else {
      date = new Date(year, month, dayNumber);
    }

    const dateKey = toDateKey(date);

    const cell = document.createElement('div');
    cell.className = 'calendar-day';

    if (date.getMonth() !== month) {
      cell.classList.add('outside-month');
    }

    if (dateKey === todayKey) {
      cell.classList.add('is-today');
    }

    const number = document.createElement('button');
    number.type = 'button';
    number.className = 'day-number';
    number.textContent = date.getDate();

    number.addEventListener('click', () => {
      dateInput.value = dateKey;
      switchView('board');
      $('todo-form').scrollIntoView({ behavior: 'smooth', block: 'center' });
      input.focus();
    });

    const events = document.createElement('div');
    events.className = 'day-events';

    todos
      .filter(todo => isTodoOnDate(todo, dateKey))
      .forEach(todo => {
        events.append(createCalendarEvent(todo));
      });

    cell.append(number, events);
    calendarGrid.append(cell);
  }
}

function createCalendarEvent(todo) {
  const item = document.createElement('div');

  item.className = `calendar-event category-${todo.category || 'other'}`;

  if (getStatus(todo) === 'done') {
    item.classList.add('completed');
  }

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = getStatus(todo) === 'done';
  checkbox.setAttribute('aria-label', `${todo.text}を完了`);

  checkbox.addEventListener('change', () => {
    todo.status = checkbox.checked ? 'done' : 'todo';
    todo.completed = checkbox.checked;
    saveAndRender();
  });

  const detailButton = document.createElement('button');
  detailButton.type = 'button';
  detailButton.className = 'event-details-button';

  if (todo.time) {
    const time = document.createElement('span');
    time.className = 'event-time';
    time.textContent = todo.time;
    detailButton.append(time);
  }

  const text = document.createElement('span');
  text.className = 'event-text';
  text.textContent = todo.text;

  detailButton.append(text);
  detailButton.addEventListener('click', () => openDetail(todo));

  item.append(checkbox, detailButton);

  return item;
}

function renderFuture() {
  futureList.replaceChildren();

  const todayKey = toDateKey(new Date());

  const futureTodos = todos
    .filter(todo => {
      const date = todo.date || todo.startDate;
      return todo.priority === 'high' && date && date > todayKey;
    })
    .sort((a, b) => {
      const dateA = a.date || a.startDate;
      const dateB = b.date || b.startDate;
      return dateA.localeCompare(dateB);
    });

  futureEmpty.hidden = futureTodos.length > 0;

  futureTodos.forEach(todo => {
    futureList.append(createTaskItem(todo));
  });
}

function renderUndated() {
  undatedList.replaceChildren();

  const undatedTodos = todos.filter(todo =>
    !todo.date && !todo.startDate
  );

  undatedSection.hidden = undatedTodos.length === 0;

  undatedTodos.forEach(todo => {
    undatedList.append(createTaskItem(todo));
  });
}

function createTaskItem(todo) {
  const item = document.createElement('li');
  item.className = 'task-item';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = getStatus(todo) === 'done';

  checkbox.addEventListener('change', () => {
    todo.status = checkbox.checked ? 'done' : 'todo';
    todo.completed = checkbox.checked;
    saveAndRender();
  });

  const content = document.createElement('div');
  content.className = 'task-content';

  const date = document.createElement('span');
  date.className = 'task-date';
  date.textContent = getTodoDateText(todo);

  const name = document.createElement('button');
  name.type = 'button';
  name.className = 'task-detail-button';
  name.textContent = todo.text;

  if (getStatus(todo) === 'done') {
    name.classList.add('completed');
  }

  name.addEventListener('click', () => openDetail(todo));

  content.append(date, name);

  if (todo.time) {
    const time = document.createElement('span');
    time.className = 'task-time';
    time.textContent = todo.time;
    content.append(time);
  }

  const meta = document.createElement('div');
  meta.className = 'task-meta';

  const category = document.createElement('span');
  category.className = 'category-tag';
  category.textContent = categoryNames[todo.category] || 'その他';

  meta.append(category);

  if (todo.priority) {
    const priority = document.createElement('span');
    priority.className = `priority-tag priority-tag-${todo.priority}`;
    priority.textContent = `重要度 ${priorityNames[todo.priority]}`;
    meta.append(priority);
  }

  content.append(meta);

  item.append(checkbox, content);

  return item;
}

// ========================================
// ボード
// ========================================

function renderBoard() {
  const dates = getHealthWeekDates();

  const start = dates[0];
  const end = dates[6];

  $('board-week-label').textContent =
    `${formatDate(start)} ～ ${formatDate(end)}`;

  const statuses = ['todo', 'doing', 'done'];

  statuses.forEach(status => {
    const container = $(`board-${status}`);
    const count = $(`count-${status}`);

    if (!container || !count) return;

    container.replaceChildren();

    const items = todos.filter(todo => {
      const date = todo.date || todo.startDate;
      return todo.isChecklist !== false &&
        getStatus(todo) === status &&
        (!date || (date >= start && date <= end));
    });

    count.textContent = items.length;

    items.forEach(todo => {
      container.append(createBoardCard(todo));
    });
  });

  const otherContainer = $('board-other');

  if (otherContainer) {
    otherContainer.replaceChildren();

    const otherTodos = todos.filter(todo =>
      todo.isChecklist === false
    );

    $('count-other').textContent = otherTodos.length;

    otherTodos.forEach(todo => {
      otherContainer.append(createBoardCard(todo));
    });
  }

  renderHealth();
}

function createBoardCard(todo) {
  const card = document.createElement('article');
  card.className = 'board-card';

  const date = document.createElement('div');
  date.className = 'board-date';
  date.textContent = getTodoDateText(todo);

  const name = document.createElement('button');
  name.type = 'button';
  name.className = 'task-detail-button';
  name.textContent = todo.text;
  name.addEventListener('click', () => openDetail(todo));

  const select = document.createElement('select');
  select.setAttribute('aria-label', `${todo.text}の進みぐあい`);

  statusesForBoard().forEach(status => {
    const option = document.createElement('option');
    option.value = status;
    option.textContent = statusNames[status];
    option.selected = getStatus(todo) === status;
    select.append(option);
  });

  select.addEventListener('change', () => {
    todo.status = select.value;
    todo.completed = select.value === 'done';
    saveAndRender();
    renderBoard();
  });

  card.append(date, name, select);

  return card;
}

function statusesForBoard() {
  return ['todo', 'doing', 'done'];
}

// ========================================
// 表示切り替え
// ========================================

function switchView(view) {
  currentView = view;

  const calendarView = $('calendar-view');
  const boardView = $('board-view');

  if (calendarView) calendarView.hidden = view !== 'calendar';
  if (boardView) boardView.hidden = view !== 'board';

  document.querySelectorAll('[data-view]').forEach(button => {
    button.classList.toggle('is-active', button.dataset.view === view);
    button.setAttribute('aria-pressed', String(button.dataset.view === view));
  });

  if (view === 'board') {
    renderBoard();
  }
}

document.querySelectorAll('[data-view]').forEach(button => {
  button.addEventListener('click', () => {
    switchView(button.dataset.view);
  });
});

// ========================================
// 折りたたみボタン
// ========================================

document.querySelectorAll('[data-collapse-target]').forEach(button => {
  button.addEventListener('click', () => {
    const target = $(button.dataset.collapseTarget);
    if (!target) return;

    const collapsed = target.hidden;
    target.hidden = !collapsed;

    button.setAttribute('aria-expanded', String(collapsed));
    button.textContent = collapsed ? '⌃' : '⌄';
  });
});

// ========================================
// 動物の表示
// ========================================

function getDailyMascot() {
  const today = new Date();
  const dayNumber = Math.floor(
    new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime() / 86400000
  );

  return mascotChoices[dayNumber % mascotChoices.length];
}

function getSelectedMascot() {
  if (settings.mascotMode === 'favorite') {
    return mascotChoices.find(item =>
      item.number === Number(settings.favoriteMascot)
    ) || mascotChoices[0];
  }

  return getDailyMascot();
}

function renderMascot() {
  const image = $('mascot-image');

  if (!image) return;

  if (settings.mascotMode === 'hidden') {
    image.hidden = true;
    return;
  }

  const mascot = getSelectedMascot();

  image.hidden = false;
  image.src = `image/mascots/${mascot.file}`;
  image.alt = mascot.name;
}

function renderMascotSettings() {
  document.querySelectorAll('[data-mascot-mode]').forEach(button => {
    button.setAttribute(
      'aria-pressed',
      String(button.dataset.mascotMode === settings.mascotMode)
    );
  });

  $('favorite-mascot').value = String(settings.favoriteMascot);
}

document.querySelectorAll('[data-mascot-mode]').forEach(button => {
  button.addEventListener('click', () => {
    settings.mascotMode = button.dataset.mascotMode;
    saveSettings();
    renderMascot();
    renderMascotSettings();
  });
});

$('favorite-mascot').addEventListener('change', event => {
  settings.favoriteMascot = Number(event.target.value);
  settings.mascotMode = 'favorite';
  saveSettings();
  renderMascot();
  renderMascotSettings();
});

// ========================================
// デザイン設定
// ========================================

function applySettings() {
  const theme = themeChoices.find(item => item.id === settings.theme)
    || themeChoices[0];

  document.documentElement.style.setProperty('--health-accent', theme.color);
  document.documentElement.style.setProperty('--orange', theme.color);

  document.body.dataset.theme = settings.theme;
  document.body.dataset.font = settings.font;

  const fonts = {
    rounded: "'Yu Gothic','Hiragino Maru Gothic ProN',Meiryo,sans-serif",
    gothic: "'Yu Gothic',Meiryo,sans-serif",
    serif: "'Yu Mincho',serif",
    hand: "'Comic Sans MS',cursive",
    system: "system-ui,sans-serif"
  };

  document.documentElement.style.setProperty(
    '--font',
    fonts[settings.font] || fonts.rounded
  );
}

function renderSettingChoices() {
  const themeArea = $('theme-options');
  const fontArea = $('font-options');

  if (!themeArea || !fontArea) return;

  themeArea.replaceChildren();
  fontArea.replaceChildren();

  themeChoices.forEach(choice => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice-button';
    button.setAttribute('aria-pressed', String(settings.theme === choice.id));

    const swatch = document.createElement('span');
    swatch.className = 'theme-swatch';
    swatch.style.setProperty('--swatch', choice.color);

    const label = document.createElement('span');
    label.textContent = choice.name;

    button.append(swatch, label);

    button.addEventListener('click', () => {
      settings.theme = choice.id;
      saveSettings();
      applySettings();
      renderSettingChoices();
    });

    themeArea.append(button);
  });

  fontChoices.forEach(choice => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice-button';
    button.setAttribute('aria-pressed', String(settings.font === choice.id));

    const sample = document.createElement('strong');
    sample.textContent = choice.sample;

    sample.style.fontFamily =
      choice.id === 'serif'
        ? "'Yu Mincho', serif"
        : choice.id === 'hand'
          ? "'Comic Sans MS', cursive"
          : choice.id === 'rounded'
            ? "'Hiragino Maru Gothic ProN', sans-serif"
            : 'sans-serif';

    const label = document.createElement('span');
    label.textContent = choice.name;

    button.append(sample, label);

    button.addEventListener('click', () => {
      settings.font = choice.id;
      saveSettings();
      applySettings();
      renderSettingChoices();
    });

    fontArea.append(button);
  });
}

// ========================================
// 設定画面の開閉
// ========================================

$('settings-button').addEventListener('click', () => {
  $('settings-page').hidden = false;
});

$('settings-close').addEventListener('click', () => {
  $('settings-page').hidden = true;
});

$('settings-reset').addEventListener('click', () => {
  settings = {
    theme: 'cream',
    font: 'rounded',
    mascotMode: 'random',
    favoriteMascot: 1
  };

  saveSettings();
  applySettings();
  renderSettingChoices();
  renderMascot();
  renderMascotSettings();
});

// ========================================
// 動物横の「予定の追加」ボタン
// ========================================

$('mascot-add-button').addEventListener('click', () => {
  switchView('board');

  $('todo-form').scrollIntoView({
    behavior: 'smooth',
    block: 'center'
  });

  window.setTimeout(() => {
    input.focus();
  }, 450);
});

// ========================================
// カレンダー画面からも予定追加欄へ
// ========================================

// 日付を選んでからボードに移動する場合も、
// 選んだ日付をそのまま予定追加欄に反映する。
