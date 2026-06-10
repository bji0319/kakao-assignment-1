import { useState } from 'react'

const formClass = 'grid grid-cols-[1fr_auto] gap-2.5 max-[560px]:grid-cols-1'
const inputClass =
  'min-h-12 w-full rounded-lg border border-[#e6e2ee] px-3.5 outline-none transition focus:border-[#672be0] focus:shadow-[0_0_0_3px_rgba(103,43,224,0.14)]'
const primaryButtonClass =
  'min-h-10 min-w-[76px] rounded-lg bg-[#672be0] px-3.5 font-bold text-white transition-colors hover:bg-[#5120b6] max-[560px]:w-full'

function TodoForm({ onAddTodo }) {
  const [todoText, setTodoText] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    const isAdded = onAddTodo(todoText)

    if (isAdded) {
      setTodoText('')
    }
  }

  return (
    <form className={formClass} onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="todoInput">
        Todo 입력
      </label>
      <input
        id="todoInput"
        className={inputClass}
        type="text"
        value={todoText}
        onChange={(event) => setTodoText(event.target.value)}
        placeholder="선택한 날짜에 할 일을 입력하세요"
        autoComplete="off"
      />
      <button className={primaryButtonClass} type="submit">
        추가
      </button>
    </form>
  )
}

export default TodoForm
