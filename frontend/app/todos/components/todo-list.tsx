"use client";

import type { Todo } from "../todo-types";
import TodoItem from "./todo-item";

type UpdateTodoAction = (
  todoId: number,
  formData: FormData,
) => void | Promise<void>;

type DeleteTodoAction = (todoId: number) => void | Promise<void>;

type TodoListProps = {
  todos: Todo[];
  updateTodoAction: UpdateTodoAction;
  deleteTodoAction: DeleteTodoAction;
};

export default function TodoList({
  todos,
  updateTodoAction,
  deleteTodoAction,
}: TodoListProps) {
  if (todos.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-[#e6e2ee] bg-[#faf9fd] p-5 text-center text-sm font-medium text-[#777482]">
        선택한 조건에 맞는 Todo가 없습니다.
      </p>
    );
  }

  return (
    <ul className="grid list-none gap-2.5 p-0" aria-label="Todo 목록">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          updateTodoAction={updateTodoAction}
          deleteTodoAction={deleteTodoAction}
        />
      ))}
    </ul>
  );
}
