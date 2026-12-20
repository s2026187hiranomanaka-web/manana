// 月間カレンダー形式のToDoアプリ。予定と月ごとの目標はlocalStorageに保存します。
const STORAGE_KEY = 'class-todo-items-v1';
const GOAL_STORAGE_KEY = 'class-todo-month-goals-v1';
const SETTINGS_KEY = 'class-todo-design-settings-v1';

const $ = (id) => document.getElementById(id);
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
const detailTime = $('detail-time');
const detailNotes = $('detail-notes');
const detailStatus = $('detail-status');

const categoryNames = {
  club: '部活',
  study: 'テスト・勉強',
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

const themeChoices = [
  {id:'cream',name:'ペールオレンジ',color:'#e9a66f'},
  {id:'sage',name:'セージ',color:'#a9b98b'},
  {id:'pink',name:'さくら',color:'#e7a9a0'},
  {id:'blue',name:'スモークブルー',color:'#9ebbd0'},
  {id:'lavender',name:'ラベンダー',color:'#b6a6ce'}
];

const fontChoices = [
  {id:'rounded',name:'丸ゴシック',sample:'あいう'},
  {id:'gothic',name:'ゴシック',sample:'あいう'},
  {id:'serif',name:'明朝',sample:'あいう'},
  {id:'hand',name:'手書き風',sample:'あいう'},
  {id:'system',name:'シンプル',sample:'あいう'}
];

let todos = loadTodos();
let monthGoals = loadGoals();
let selectedTodoId = null;
let displayedMonth = new Date(new Date().getFullYear(),new Date().getMonth(),1);
let currentView = 'calendar';
let settings = loadSettings();

function normalizeTodo(todo) {
  const status = ['todo','doing','done'].includes(todo.status)
    ? todo.status
    : (todo.completed ? 'done' : 'todo');

  return {
    ...todo,
    status,
    completed: status === 'done',
    time: todo.time || '',
    notes: todo.notes || '',
    category: categoryNames[todo.category] ? todo.category : 'other',
    priority: priorityNames[todo.priority] ? todo.priority : 'medium'
  };
}

todos = todos.map(normalizeTodo);

const today = new Date();
dateInput.value = toDateKey(today);

applySettings();
renderAll();
renderMascot();
renderSettingChoices();

// 予定の追加
form.addEventListener('submit',(event)=>{
  event.preventDefault();

  const text = input.value.trim();
  const date = dateInput.value;

  if (!text || !date) return;

  todos.push({
    id:createId(),
    text,
    date,
    category:categoryInput.value,
    priority:priorityInput.value,
    time:'',
    notes:'',
    completed:false,
    status:'todo'
  });

  input.value = '';
  saveAndRender();
  input.focus();
});

// 月ごとの目標の保存
goalForm.addEventListener('submit',(event)=>{
  event.preventDefault();

  const key = toMonthKey(displayedMonth);
  const goal = goalInput.value.trim();

  if (goal) {
    monthGoals[key] = goal;
  } else {
    delete monthGoals[key];
  }

  localStorage.setItem(GOAL_STORAGE_KEY,JSON.stringify(monthGoals));

  goalMessage.textContent = goal
    ? '今月の目標を保存しました。'
    : '今月の目標を消しました。';
});

// 月の移動
$('prev-month').addEventListener('click',()=>{
  displayedMonth = new Date(
    displayedMonth.getFullYear(),
    displayedMonth.getMonth()-1,
    1
  );
  renderAll();
});

$('next-month').addEventListener('click',()=>{
  displayedMonth = new Date(
    displayedMonth.getFullYear(),
    displayedMonth.getMonth()+1,
    1
  );
  renderAll();
});

$('today-button').addEventListener('click',()=>{
  displayedMonth = new Date(today.getFullYear(),today.getMonth(),1);
  dateInput.value = toDateKey(today);
  renderAll();
});

// 詳細画面
$('close-detail').addEventListener('click',closeDetail);
$('cancel-detail').addEventListener('click',closeDetail);

// 詳細画面の保存
detailForm.addEventListener('submit',(event)=>{
  event.preventDefault();

  const todo = todos.find(item=>item.id===selectedTodoId);

  if (!todo) {
    closeDetail();
    return;
  }

  todo.time = detailTime.value;
  todo.notes = detailNotes.value.trim();
  todo.status = detailStatus.value;
  todo.completed = todo.status === 'done';

  saveAndRender();
  closeDetail();
});

// ビュー切り替え
$('calendar-tab').addEventListener('click',()=>{
  switchView('calendar');
});

$('board-tab').addEventListener('click',()=>{
  switchView('board');
});

// デザイン設定
$('settings-tab').addEventListener('click',()=>{
  $('settings-page').hidden = false;
});

$('close-settings').addEventListener('click',()=>{
  $('settings-page').hidden = true;
});

$('settings-page').addEventListener('click',(event)=>{
  if(event.target === $('settings-page')) {
    $('settings-page').hidden = true;
  }
});

$('reset-settings').addEventListener('click',()=>{
  settings = {
    theme:'cream',
    font:'gothic'
  };

  saveSettings();
  applySettings();
  renderSettingChoices();
});

// データの読み込み
function loadTodos(){
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function loadGoals(){
  try {
    const data = JSON.parse(localStorage.getItem(GOAL_STORAGE_KEY)||'{}');

    return data && typeof data === 'object' && !Array.isArray(data)
      ? data
      : {};
  } catch {
    return {};
  }
}

function loadSettings(){
  try {
    return {
      ...{theme:'cream',font:'gothic'},
      ...JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}')
    };
  } catch {
    return {
      theme:'cream',
      font:'gothic'
    };
  }
}

// IDの作成
function createId(){
  return crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// 日付の変換
function toDateKey(date){
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}

function toMonthKey(date){
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`;
}

function formatDate(key){
  if(!key) return '日付未設定';

  const [y,m,d] = key.split('-').map(Number);
  return `${y}年${m}月${d}日`;
}

// 進みぐあいの取得
function getStatus(todo){
  return ['todo','doing','done'].includes(todo.status)
    ? todo.status
    : (todo.completed ? 'done' : 'todo');
}

// 時間順に並べる
function sortByTime(a,b){
  return (a.time||'99:99').localeCompare(b.time||'99:99')
    || (priorityOrder[a.priority]??1)-(priorityOrder[b.priority]??1)
    || a.text.localeCompare(b.text,'ja');
}

// 重要度・日付順に並べる
function sortByPriorityAndDate(a,b){
  return (priorityOrder[a.priority]??1)-(priorityOrder[b.priority]??1)
    || (a.date||'').localeCompare(b.date||'')
    || (a.time||'99:99').localeCompare(b.time||'99:99');
}

// 保存して画面を更新
function saveAndRender(){
  localStorage.setItem(STORAGE_KEY,JSON.stringify(todos));
  renderAll();
}

// 全体の表示
function renderAll(){
  renderCalendar();
  renderGoal();
  renderFuturePlans();
  renderUndatedTodos();
  renderBoard();
  renderCount();
}

// 未完了の予定数
function renderCount(){
  const count = todos.filter(t=>getStatus(t)!=='done').length;
  $('remaining-count').textContent = `未完了 ${count}件`;
}

// 月ごとの目標
function renderGoal(){
  goalInput.value = monthGoals[toMonthKey(displayedMonth)]||'';
  goalMessage.textContent = '';
}

// カレンダーの表示
function renderCalendar(){
  const year = displayedMonth.getFullYear();
  const month = displayedMonth.getMonth();

  monthHeading.textContent = `${year}年 ${month+1}月`;

  while(calendarGrid.children.length>7) {
    calendarGrid.lastElementChild.remove();
  }

  const startOffset = new Date(year,month,1).getDay();
  const daysInMonth = new Date(year,month+1,0).getDate();
  const cellCount = Math.ceil((startOffset+daysInMonth)/7)*7;
  const todayKey = toDateKey(today);

  for(let index=0;index<cellCount;index++){
    const dayNumber = index-startOffset+1;
    const cell = document.createElement('div');

    cell.className = 'calendar-day';
    cell.setAttribute('role','gridcell');

    if(dayNumber<1 || dayNumber>daysInMonth){
      cell.classList.add('outside-month');
      cell.setAttribute('aria-hidden','true');
      calendarGrid.append(cell);
      continue;
    }

    const date = new Date(year,month,dayNumber);
    const dateKey = toDateKey(date);

    if(dateKey===todayKey) {
      cell.classList.add('is-today');
    }

    const dayButton = document.createElement('button');
    dayButton.type = 'button';
    dayButton.className = 'day-number';
    dayButton.textContent = String(dayNumber);
    dayButton.setAttribute(
      'aria-label',
      `${year}年${month+1}月${dayNumber}日の予定を追加`
    );

    dayButton.addEventListener('click',()=>{
      dateInput.value = dateKey;
      input.focus();

      $('todo-form').scrollIntoView({
        behavior:'smooth',
        block:'center'
      });
    });

    cell.append(dayButton);

    const events = document.createElement('div');
    events.className = 'day-events';

    todos
      .filter(todo=>todo.date===dateKey)
      .sort(sortByTime)
      .forEach(todo=>events.append(createCalendarTodo(todo)));

    cell.append(events);
    calendarGrid.append(cell);
  }
}

// カレンダー内の予定
function createCalendarTodo(todo){
  const event = document.createElement('div');

  event.className =
    `calendar-event category-${todo.category} priority-${todo.priority}`
    + (getStatus(todo)==='done'?' completed':'');

  const check = document.createElement('input');
  check.type = 'checkbox';
  check.checked = getStatus(todo)==='done';
  check.setAttribute('aria-label',`${todo.text}を完了にする`);

  check.addEventListener('change',()=>{
    todo.status = check.checked ? 'done' : 'todo';
    todo.completed = check.checked;
    saveAndRender();
  });

  const detailButton = document.createElement('button');
  detailButton.type = 'button';
  detailButton.className = 'event-details-button';
  detailButton.title = 'クリックすると詳細を編集できます';

  if(todo.time){
    const time = document.createElement('span');
    time.className = 'event-time';
    time.textContent = todo.time;
    detailButton.append(time);
  }

  const text = document.createElement('span');
  text.className = 'event-text';
  text.textContent = todo.text;

  detailButton.append(text);
  detailButton.addEventListener('click',()=>openDetail(todo));

  event.append(check,detailButton,createDeleteButton(todo));

  return event;
}

// 詳細画面を開く
function openDetail(todo){
  selectedTodoId = todo.id;

  detailTaskName.textContent = todo.text;
  detailTaskDate.textContent = formatDate(todo.date);
  detailTime.value = todo.time||'';
  detailNotes.value = todo.notes||'';
  detailStatus.value = getStatus(todo);

  detailDialog.showModal();
}

// 詳細画面を閉じる
function closeDetail(){
  detailDialog.close();
  selectedTodoId = null;
}

// 一覧表示用の予定
function createTaskRow(todo,showDate){
  const item = document.createElement('li');

  item.className =
    `task-item category-${todo.category} priority-${todo.priority}`
    + (getStatus(todo)==='done'?' completed':'');

  const check = document.createElement('input');
  check.type = 'checkbox';
  check.checked = getStatus(todo)==='done';
  check.setAttribute('aria-label',`${todo.text}を完了にする`);

  check.addEventListener('change',()=>{
    todo.status = check.checked ? 'done' : 'todo';
    todo.completed = check.checked;
    saveAndRender();
  });

  const content = document.createElement('div');
  content.className = 'task-content';

  if(showDate && todo.date){
    const date = document.createElement('span');
    date.className = 'task-date';
    date.textContent = formatDate(todo.date);
    content.append(date);
  }

  if(todo.time){
    const time = document.createElement('span');
    time.className = 'task-time';
    time.textContent = todo.time;
    content.append(time);
  }

  const text = document.createElement('button');
  text.type = 'button';
  text.className = 'task-detail-button';
  text.textContent = todo.text;
  text.addEventListener('click',()=>openDetail(todo));
  content.append(text);

  const meta = document.createElement('div');
  meta.className = 'task-meta';

  const cat = document.createElement('span');
  cat.className = 'category-tag';
  cat.textContent = categoryNames[todo.category];

  const priority = document.createElement('span');
  priority.className = `priority-tag priority-tag-${todo.priority}`;
  priority.textContent = `重要度 ${priorityNames[todo.priority]}`;

  meta.append(cat,priority);

  item.append(check,content,meta,createDeleteButton(todo));

  return item;
}

// 削除ボタン
function createDeleteButton(todo){
  const button = document.createElement('button');

  button.type = 'button';
  button.className = 'delete-button';
  button.textContent = '削除';
  button.setAttribute('aria-label',`${todo.text}を削除`);

  button.addEventListener('click',()=>{
    if(!confirm(`「${todo.text}」を削除しますか？`)) return;

    todos = todos.filter(item=>item.id!==todo.id);
    saveAndRender();
  });

  return button;
}

// 今後の予定
function renderFuturePlans(){
  futureList.replaceChildren();

  const monthEnd = toDateKey(
    new Date(
      displayedMonth.getFullYear(),
      displayedMonth.getMonth()+1,
      0
    )
  );

  const futureTodos = todos
    .filter(todo=>
      todo.date
      && todo.date>monthEnd
      && todo.priority==='high'
      && getStatus(todo)!=='done'
    )
    .sort(sortByPriorityAndDate);

  futureTodos.forEach(todo=>{
    futureList.append(createTaskRow(todo,true));
  });

  futureEmpty.hidden = futureTodos.length>0;
}

// 日付未設定のToDo
function renderUndatedTodos(){
  undatedList.replaceChildren();

  const items = todos.filter(todo=>!todo.date);

  items.sort(sortByPriorityAndDate).forEach(todo=>{
    undatedList.append(createTaskRow(todo,false));
  });

  undatedSection.hidden = items.length===0;
}

// ボード表示
function renderBoard(){
  const columns = {
    todo:$('todo-board'),
    doing:$('doing-board'),
    done:$('done-board')
  };

  const counts = {
    todo:0,
    doing:0,
    done:0
  };

  Object.values(columns).forEach(column=>column.replaceChildren());

  [...todos].sort(sortByPriorityAndDate).forEach(todo=>{
    const status = getStatus(todo);
    counts[status]++;

    const card = document.createElement('article');
    card.className = `board-card category-${todo.category}`;

    const date = document.createElement('div');
    date.className = 'board-date';
    date.textContent = formatDate(todo.date);

    const title = document.createElement('button');
    title.type = 'button';
    title.className = 'task-detail-button';
    title.textContent = todo.text;
    title.addEventListener('click',()=>openDetail(todo));

    const select = document.createElement('select');
    select.setAttribute('aria-label',`${todo.text}の進みぐあい`);

    Object.entries(statusNames).forEach(([value,label])=>{
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      select.append(option);
    });

    select.value = status;

    select.addEventListener('change',()=>{
      todo.status = select.value;
      todo.completed = todo.status==='done';
      saveAndRender();
    });

    const meta = document.createElement('div');
    meta.className = 'task-meta';

    const cat = document.createElement('span');
    cat.className = 'category-tag';
    cat.textContent = categoryNames[todo.category];

    const pr = document.createElement('span');
    pr.className = `priority-tag priority-tag-${todo.priority}`;
    pr.textContent = `重要度 ${priorityNames[todo.priority]}`;

    meta.append(cat,pr);

    card.append(date,title,select,meta);
    columns[status].append(card);
  });

  Object.keys(columns).forEach(key=>{
    if(!columns[key].children.length){
      const empty = document.createElement('p');
      empty.className = 'board-empty';
      empty.textContent = '予定はありません';
      columns[key].append(empty);
    }
  });

  $('todo-count').textContent = counts.todo;
  $('doing-count').textContent = counts.doing;
  $('done-count').textContent = counts.done;
}

// 表示切り替え
function switchView(view){
  currentView = view;

  $('calendar-view').hidden = view!=='calendar';
  $('board-view').hidden = view!=='board';

  $('calendar-tab').classList.toggle('is-active',view==='calendar');
  $('board-tab').classList.toggle('is-active',view==='board');
}

// 週替わりの応援動物
function renderMascot(){
  // ISO週番号を使い、同じ週は同じ動物、翌週に切り替わるようにする。
  const now = new Date();

  const utc = new Date(
    Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())
  );

  const day = utc.getUTCDay()||7;
  utc.setUTCDate(utc.getUTCDate()+4-day);

  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(),0,1));
  const week = Math.ceil((((utc-yearStart)/86400000)+1)/7);

  const index = ((utc.getUTCFullYear()*53+week)%16)+1;

  const image = $('weekly-mascot');

  image.src = `image/mascots/mascot-${String(index).padStart(2,'0')}.png`;

  image.onerror = ()=>{
    image.onerror = null;
    image.src = 'image/mascots/mascot-01.png';
  };
}

// デザイン設定の保存
function saveSettings(){
  localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings));
}

// デザイン設定の反映
function applySettings(){
  document.body.dataset.theme =
    themeChoices.some(x=>x.id===settings.theme)
      ? settings.theme
      : 'cream';

  document.body.dataset.font =
    fontChoices.some(x=>x.id===settings.font)
      ? settings.font
      : 'gothic';
}

// デザイン設定の選択肢
function renderSettingChoices(){
  const themeArea = $('theme-options');
  themeArea.replaceChildren();

  themeChoices.forEach(choice=>{
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice-button';

    button.setAttribute(
      'aria-pressed',
      String(settings.theme===choice.id)
    );

    const swatch = document.createElement('span');
    swatch.className = 'theme-swatch';
    swatch.style.setProperty('--swatch',choice.color);

    const label = document.createElement('span');
    label.textContent = choice.name;

    button.append(swatch,label);

    button.addEventListener('click',()=>{
      settings.theme = choice.id;
      saveSettings();
      applySettings();
      renderSettingChoices();
    });

    themeArea.append(button);
  });

  const fontArea = $('font-options');
  fontArea.replaceChildren();

  fontChoices.forEach(choice=>{
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice-button';

    button.setAttribute(
      'aria-pressed',
      String(settings.font===choice.id)
    );

    const sample = document.createElement('strong');
    sample.textContent = choice.sample;

    sample.style.fontFamily =
      choice.id==='serif'
        ? "'Yu Mincho',serif"
        : choice.id==='hand'
          ? "'Comic Sans MS',cursive"
          : choice.id==='rounded'
            ? "'Hiragino Maru Gothic ProN',sans-serif"
            : 'sans-serif';

    const label = document.createElement('span');
    label.textContent = choice.name;

    button.append(sample,label);

    button.addEventListener('click',()=>{
      settings.font = choice.id;
      saveSettings();
      applySettings();
      renderSettingChoices();
    });

    fontArea.append(button);
  });
}