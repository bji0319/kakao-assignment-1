import Link from "next/link";
import { notFound } from "next/navigation";
import { updateTodoAction } from "@/app/actions";
import TodoForm from "../components/todo-form";
import { fetchTodo } from "../todo-api";

type EditTodoPageProps = {
  params: Promise<{
    todoId: string;
  }>;
};

export default async function EditTodoPage({ params }: EditTodoPageProps) {
  const { todoId } = await params;
  const todoIdNumber = Number(todoId);

  if (!Number.isInteger(todoIdNumber) || todoIdNumber < 1) {
    notFound();
  }

  const todo = await fetchTodo(todoIdNumber);

  if (!todo) {
    notFound();
  }

  const updateAction = updateTodoAction.bind(null, todo.id);

  return (
    <main className="min-h-screen bg-zinc-50 px-5 py-8 text-zinc-950">
      <div className="mx-auto grid w-full max-w-xl gap-5">
        <div className="grid gap-2">
          <Link
            href={`/todos?date=${todo.date}`}
            className="text-sm font-medium text-zinc-600 transition hover:text-zinc-950"
          >
            Back to todos
          </Link>
          <h1 className="text-3xl font-bold tracking-normal">Edit Todo</h1>
        </div>
        <TodoForm
          action={updateAction}
          defaultText={todo.text}
          defaultDate={todo.date}
          defaultIsCompleted={todo.isCompleted}
          mode="edit"
        />
      </div>
    </main>
  );
}
