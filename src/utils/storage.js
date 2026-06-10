const TODO_STORAGE_KEY = 'todo-app-items'

function isValidTodo(todo) {
  return (
    typeof todo === 'object' &&
    todo !== null &&
    typeof todo.id === 'number' &&
    typeof todo.text === 'string' &&
    typeof todo.isCompleted === 'boolean' &&
    typeof todo.date === 'string'
  )
}

export function loadTodos() {
  try {
    const savedTodos = localStorage.getItem(TODO_STORAGE_KEY)

    if (!savedTodos) {
      return []
    }

    const parsedTodos = JSON.parse(savedTodos)

    return Array.isArray(parsedTodos) ? parsedTodos.filter(isValidTodo) : []
  } catch {
    return []
  }
}

export function saveTodos(todos) {
  localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todos))
}
