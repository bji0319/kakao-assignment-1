import Calendar from './components/Calendar'
import TodoForm from './components/TodoForm'
import FilterTabs from './components/FilterTabs'
import TodoList from './components/TodoList'
import { useEffect, useRef, useState } from 'react'
import { formatDateKey, getMonthStart } from './utils/date'
import { loadTodos, saveTodos } from './utils/storage'

function App() {
  const today = new Date()
  const isInitialRender = useRef(true)
  const [todos, setTodos] = useState(loadTodos)
  const [currentFilter, setCurrentFilter] = useState('all')
  const [selectedDate, setSelectedDate] = useState(today)
  const [visibleDate, setVisibleDate] = useState(() => getMonthStart(today))
  const [message, setMessage] = useState({ type: '', text: '' })
  const selectedDateKey = formatDateKey(selectedDate)
  const visibleTodos = todos.filter((todo) => {
    const isSelectedDate = todo.date === selectedDateKey

    if (currentFilter === 'active') {
      return isSelectedDate && !todo.isCompleted
    }

    if (currentFilter === 'completed') {
      return isSelectedDate && todo.isCompleted
    }

    return isSelectedDate
  })

  useEffect(() => {
    if (isInitialRender.current) {
      isInitialRender.current = false
      return
    }

    saveTodos(todos)
  }, [todos])

  function handleDateSelect(nextDate) {
    setSelectedDate(nextDate)
    setVisibleDate(getMonthStart(nextDate))
  }

  function handleMonthMove(monthOffset) {
    setVisibleDate(
      (prevDate) =>
        new Date(prevDate.getFullYear(), prevDate.getMonth() + monthOffset, 1),
    )
  }

  function addTodo(todoText) {
    const trimmedText = todoText.trim()

    if (!trimmedText) {
      setMessage({ type: 'error', text: 'Todo 내용을 입력해주세요.' })
      return false
    }

    const newTodo = {
      id: Date.now(),
      text: trimmedText,
      isCompleted: false,
      date: formatDateKey(selectedDate),
    }

    setTodos((prevTodos) => [...prevTodos, newTodo])
    setMessage({ type: 'success', text: '선택한 날짜에 Todo가 추가되었습니다.' })
    return true
  }

  function toggleTodo(todoId) {
    setTodos((prevTodos) =>
      prevTodos.map((todo) =>
        todo.id === todoId
          ? { ...todo, isCompleted: !todo.isCompleted }
          : todo,
      ),
    )
  }

  function deleteTodo(todoId) {
    setTodos((prevTodos) => prevTodos.filter((todo) => todo.id !== todoId))
  }

  function editTodo(todoId, nextText) {
    const trimmedText = nextText.trim()

    if (!trimmedText) {
      setMessage({ type: 'error', text: '수정할 Todo 내용을 입력해주세요.' })
      return false
    }

    setTodos((prevTodos) =>
      prevTodos.map((todo) =>
        todo.id === todoId ? { ...todo, text: trimmedText } : todo,
      ),
    )
    return true
  }

  return (
    <main className="flex min-h-screen items-start justify-center bg-[#f7f5fb] px-5 py-16 text-[#202124] max-[560px]:px-3.5 max-[560px]:py-8">
      <section
        className="w-full max-w-[680px] rounded-lg border border-[#e6e2ee] bg-white p-8 shadow-[0_20px_50px_rgba(45,31,78,0.08)] max-[560px]:p-6"
        aria-labelledby="appTitle"
      >
        <div className="mb-6">
          <p className="mb-2 text-[13px] font-bold uppercase text-[#672be0]">
            Productivity
          </p>
          <h1 id="appTitle" className="m-0 text-[34px] leading-tight">
            Todo App
          </h1>
        </div>

        <Calendar
          selectedDate={selectedDate}
          visibleDate={visibleDate}
          onDateSelect={handleDateSelect}
          onMonthMove={handleMonthMove}
        />
        <TodoForm onAddTodo={addTodo} />
        <p
          className={[
            'my-3 min-h-[22px] text-sm text-[#777482]',
            message.type === 'success' ? 'text-[#188038]' : '',
            message.type === 'error' ? 'text-[#d93025]' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-live="polite"
        >
          {message.text}
        </p>
        <FilterTabs
          currentFilter={currentFilter}
          onFilterChange={setCurrentFilter}
        />
        <TodoList
          todos={visibleTodos}
          onToggleTodo={toggleTodo}
          onDeleteTodo={deleteTodo}
          onEditTodo={editTodo}
        />
      </section>
    </main>
  )
}

export default App
