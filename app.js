const todoForm = document.querySelector("#todoForm");
const todoInput = document.querySelector("#todoInput");
const todoList = document.querySelector("#todoList");
const message = document.querySelector("#message");
const filterTabs = document.querySelectorAll(".filter-tab");
const monthDisplay = document.querySelector("#monthDisplay");
const calendarDays = document.querySelector("#calendarDays");
const previousMonthButton = document.querySelector("#previousMonthButton");
const nextMonthButton = document.querySelector("#nextMonthButton");

const TODO_STORAGE_KEY = "todo-app-items";

let todos = [];
let currentFilter = "all";
let selectedDate = new Date();
let visibleYear = selectedDate.getFullYear();
let visibleMonth = selectedDate.getMonth();

// 로컬스토리지에서 저장된 Todo 문자열을 가져와 배열로 복원합니다.
function loadTodos() {
  const savedTodos = localStorage.getItem(TODO_STORAGE_KEY);

  if (!savedTodos) {
    return [];
  }

  return JSON.parse(savedTodos);
}

// 현재 Todo 배열을 문자열로 바꾼 뒤 로컬스토리지에 저장합니다.
function saveTodos() {
  localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todos));
}

// 날짜를 Todo에 저장하기 좋은 YYYY-MM-DD 형식으로 변환합니다.
function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// 화면 상단에는 현재 보고 있는 년과 월만 표시합니다.
function formatMonthLabel(year, month) {
  return `${year}년 ${month + 1}월`;
}

// 현재 달의 마지막 날짜를 구합니다.
function getLastDateOfMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

// 월 이동 또는 날짜 선택 후 상단의 년/월 표시를 갱신합니다.
function updateMonthDisplay() {
  monthDisplay.textContent = formatMonthLabel(visibleYear, visibleMonth);
}

// 캘린더에서 하루를 클릭했을 때 선택 날짜를 변경합니다.
function selectDate(day) {
  selectedDate = new Date(visibleYear, visibleMonth, day);
  renderCalendar();
  renderTodoList();
}

// 이전 달 또는 다음 달로 이동한 뒤 캘린더를 다시 그립니다.
function moveVisibleMonth(monthOffset) {
  const movedDate = new Date(visibleYear, visibleMonth + monthOffset, 1);
  visibleYear = movedDate.getFullYear();
  visibleMonth = movedDate.getMonth();
  renderCalendar();
}

// 현재 보고 있는 월의 날짜 버튼들을 캘린더 형태로 그립니다.
function renderCalendar() {
  calendarDays.innerHTML = "";
  updateMonthDisplay();

  const todayKey = formatDateKey(new Date());
  const selectedDateKey = formatDateKey(selectedDate);
  const firstDayOfWeek = new Date(visibleYear, visibleMonth, 1).getDay();
  const lastDate = getLastDateOfMonth(visibleYear, visibleMonth);

  for (let index = 0; index < firstDayOfWeek; index += 1) {
    const emptyDay = document.createElement("span");
    emptyDay.className = "calendar-empty-day";
    calendarDays.append(emptyDay);
  }

  for (let day = 1; day <= lastDate; day += 1) {
    const date = new Date(visibleYear, visibleMonth, day);
    const dateKey = formatDateKey(date);
    const dayButton = document.createElement("button");

    dayButton.type = "button";
    dayButton.className = "calendar-day";
    dayButton.textContent = day;
    dayButton.setAttribute("aria-label", `${formatMonthLabel(visibleYear, visibleMonth)} ${day}일`);

    if (dateKey === selectedDateKey) {
      dayButton.classList.add("selected");
    }

    if (dateKey === todayKey) {
      dayButton.classList.add("today");
    }

    dayButton.addEventListener("click", () => selectDate(day));
    calendarDays.append(dayButton);
  }
}

// 현재 선택된 날짜와 필터에 맞는 Todo만 골라냅니다.
function getFilteredTodos() {
  const selectedDateKey = formatDateKey(selectedDate);
  const todosByDate = todos.filter((todo) => todo.date === selectedDateKey);

  if (currentFilter === "active") {
    return todosByDate.filter((todo) => !todo.isCompleted);
  }

  if (currentFilter === "completed") {
    return todosByDate.filter((todo) => todo.isCompleted);
  }

  return todosByDate;
}

// 현재 Todo 배열, 선택 날짜, 필터 상태를 기준으로 화면의 목록을 다시 그립니다.
function renderTodoList() {
  todoList.innerHTML = "";

  const filteredTodos = getFilteredTodos();

  filteredTodos.forEach((todo) => {
    const todoItem = document.createElement("li");
    todoItem.className = "todo-item";

    if (todo.isCompleted) {
      todoItem.classList.add("completed");
    }

    const todoText = document.createElement("span");
    todoText.className = "todo-text";
    todoText.textContent = todo.text;

    const actionGroup = document.createElement("div");
    actionGroup.className = "todo-actions";

    const editButton = createActionButton("수정", "edit", () => editTodo(todo.id));
    const completeButton = createActionButton(
      todo.isCompleted ? "취소" : "완료",
      "complete",
      () => toggleTodoComplete(todo.id)
    );
    const deleteButton = createActionButton("삭제", "delete", () => deleteTodo(todo.id));

    actionGroup.append(editButton, completeButton, deleteButton);
    todoItem.append(todoText, actionGroup);
    todoList.append(todoItem);
  });
}

// 버튼 생성 로직을 한 곳에 모아 Todo 항목 렌더링을 단순하게 유지합니다.
function createActionButton(label, className, clickHandler) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `todo-action-button ${className}`;
  button.textContent = label;
  button.addEventListener("click", clickHandler);
  return button;
}

// 현재 선택된 필터 탭에만 active 클래스를 적용합니다.
function updateFilterTabStyle() {
  filterTabs.forEach((tab) => {
    const isSelectedTab = tab.dataset.filter === currentFilter;
    tab.classList.toggle("active", isSelectedTab);
  });
}

// 사용자에게 필요한 안내 문구를 표시합니다.
function showMessage(text, type = "error") {
  message.textContent = text;
  message.classList.toggle("success", type === "success");
}

// 입력값을 검증한 뒤 현재 선택된 날짜의 새 Todo를 배열에 추가합니다.
function addTodo(todoText) {
  const trimmedTodoText = todoText.trim(); //  앞뒤 공백을 제거

  if (!trimmedTodoText) {
    showMessage("Todo 내용을 입력해주세요.");
    return;
  }

  const newTodo = {
    id: Date.now(),
    text: trimmedTodoText,
    isCompleted: false,
    date: formatDateKey(selectedDate),
  };

  todos.push(newTodo);
  saveTodos();
  todoInput.value = "";
  showMessage("선택한 날짜에 Todo가 추가되었습니다.", "success");
  renderTodoList();
}

// prompt로 새 내용을 입력받아 기존 Todo의 텍스트를 수정합니다.
function editTodo(todoId) {
  const targetTodo = todos.find((todo) => todo.id === todoId);

  if (!targetTodo) {
    return;
  }

  const updatedText = window.prompt("수정할 Todo를 입력하세요.", targetTodo.text);

  if (updatedText === null) {
    return;
  }

  const trimmedUpdatedText = updatedText.trim();

  if (!trimmedUpdatedText) {
    showMessage("수정할 Todo 내용을 입력해주세요.");
    return;
  }

  targetTodo.text = trimmedUpdatedText;
  saveTodos();
  showMessage("Todo가 수정되었습니다.", "success");
  renderTodoList();
}

// 완료 상태를 true와 false로 번갈아 변경합니다.
function toggleTodoComplete(todoId) {
  todos = todos.map((todo) => {
    if (todo.id !== todoId) {
      return todo;
    }

    return {
      ...todo,
      isCompleted: !todo.isCompleted,
    };
  });

  saveTodos();
  showMessage("Todo 상태가 변경되었습니다.", "success");
  renderTodoList();
}

// 선택한 Todo를 배열에서 제거합니다.
function deleteTodo(todoId) {
  
  const isConfirmed = window.confirm("정말 삭제할까요?");
  
  if(!isConfirmed) {
    return;
  }
  
  todos = todos.filter((todo) => todo.id !== todoId);
  saveTodos();
  showMessage("Todo가 삭제되었습니다.", "success");
  renderTodoList();
}

// 필터 탭 클릭 시 현재 필터를 바꾸고 목록과 탭 스타일을 갱신합니다.
filterTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    currentFilter = tab.dataset.filter;
    updateFilterTabStyle();
    renderTodoList();
  });
});

previousMonthButton.addEventListener("click", () => {
  moveVisibleMonth(-1);
});

nextMonthButton.addEventListener("click", () => {
  moveVisibleMonth(1);
});

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTodo(todoInput.value);
});

todos = loadTodos();
renderCalendar();
renderTodoList();
