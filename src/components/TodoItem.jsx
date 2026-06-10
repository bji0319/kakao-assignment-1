import { useState } from 'react'

const todoItemClass =
  'grid grid-cols-[1fr_auto] items-center gap-3 rounded-lg border border-[#e6e2ee] bg-white p-3.5 max-[560px]:grid-cols-1'
const formClass = 'grid grid-cols-[1fr_auto] gap-2.5 max-[560px]:grid-cols-1'
const inputClass =
  'min-h-12 w-full rounded-lg border border-[#e6e2ee] px-3.5 outline-none transition focus:border-[#672be0] focus:shadow-[0_0_0_3px_rgba(103,43,224,0.14)]'
const primaryButtonClass =
  'min-h-10 min-w-[76px] rounded-lg bg-[#672be0] px-3.5 font-bold text-white transition-colors hover:bg-[#5120b6] max-[560px]:w-full'
const actionButtonClass =
  'min-h-10 rounded-lg bg-[#f2eff8] px-3.5 font-bold text-[#202124] transition-colors hover:bg-[#e6ddfa] max-[560px]:flex-1'

function TodoItem({ todo, onToggleTodo, onDeleteTodo, onEditTodo }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(todo.text)

  function handleEditStart() {
    setEditText(todo.text)
    setIsEditing(true)
  }

  function handleEditCancel() {
    setEditText(todo.text)
    setIsEditing(false)
  }

  function handleEditSubmit(event) {
    event.preventDefault()

    const isEdited = onEditTodo(todo.id, editText)

    if (isEdited) {
      setIsEditing(false)
    }
  }

  if (isEditing) {
    return (
      <li className={todoItemClass}>
        <form className={formClass} onSubmit={handleEditSubmit}>
          <input
            className={inputClass}
            type="text"
            value={editText}
            onChange={(event) => setEditText(event.target.value)}
          />
          <button className={primaryButtonClass} type="submit">
            저장
          </button>
          <button
            className={actionButtonClass}
            type="button"
            onClick={handleEditCancel}
          >
            취소
          </button>
        </form>
      </li>
    )
  }

  return (
    <li className={todoItemClass}>
      <span
        className={[
          'min-w-0 break-words leading-normal [overflow-wrap:anywhere]',
          todo.isCompleted ? 'text-[#777482] line-through' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {todo.text}
      </span>
      <div className="flex gap-2 max-[560px]:w-full">
        <button
          className={actionButtonClass}
          type="button"
          onClick={handleEditStart}
        >
          수정
        </button>
        <button
          className={`${actionButtonClass} text-[#672be0]`}
          type="button"
          onClick={() => onToggleTodo(todo.id)}
        >
          {todo.isCompleted ? '취소' : '완료'}
        </button>
        <button
          className={`${actionButtonClass} text-[#d93025]`}
          type="button"
          onClick={() => onDeleteTodo(todo.id)}
        >
          삭제
        </button>
      </div>
    </li>
  )
}

export default TodoItem
