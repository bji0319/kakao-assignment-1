import Link from "next/link";
import type { Todo } from "../todo-types";

const todoItemClass =
  "grid grid-cols-[1fr_auto] items-center gap-3 rounded-lg border border-[#e6e2ee] bg-white p-3.5 max-[560px]:grid-cols-1";
const actionButtonClass =
  "inline-flex min-h-10 items-center justify-center rounded-lg bg-[#f2eff8] px-3.5 font-bold text-[#202124] transition-colors hover:bg-[#e6ddfa] max-[560px]:flex-1";
const submitButtonClass = `${actionButtonClass} border-0`;

type UpdateTodoAction = (
  todoId: number,
  formData: FormData,
) => void | Promise<void>;

type DeleteTodoAction = (todoId: number) => void | Promise<void>;

type TodoItemProps = {
  todo: Todo;
  updateTodoAction: UpdateTodoAction;
  deleteTodoAction: DeleteTodoAction;
};

export default function TodoItem({
  todo,
  updateTodoAction,
  deleteTodoAction,
}: TodoItemProps) {
  const toggleAction = updateTodoAction.bind(null, todo.id);
  const removeAction = deleteTodoAction.bind(null, todo.id);

  return (
    <li className={todoItemClass}>
      <span
        className={[
          "min-w-0 break-words leading-normal [overflow-wrap:anywhere]",
          todo.isCompleted ? "text-[#777482] line-through" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {todo.text}
      </span>
      <div className="flex gap-2 max-[560px]:w-full">
        <Link className={actionButtonClass} href={`/todos/${todo.id}`}>
          수정
        </Link>
        <form action={toggleAction}>
          <input type="hidden" name="text" value={todo.text} />
          <input type="hidden" name="date" value={todo.date} />
          <input
            type="hidden"
            name="isCompleted"
            value={todo.isCompleted ? "off" : "on"}
          />
          <button className={`${submitButtonClass} text-[#672be0]`} type="submit">
            {todo.isCompleted ? "완료 취소" : "완료"}
          </button>
        </form>
        <form action={removeAction}>
          <button className={`${submitButtonClass} text-[#d93025]`} type="submit">
            삭제
          </button>
        </form>
      </div>
    </li>
  );
}
