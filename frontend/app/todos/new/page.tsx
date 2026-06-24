import Link from "next/link";
import { createTodoAction } from "@/app/actions";
import { getTodayDateString } from "../date-utils";
import TodoForm from "../components/todo-form";

type NewTodoPageProps = {
  searchParams: Promise<{
    date?: string;
  }>;
};

export default async function NewTodoPage({ searchParams }: NewTodoPageProps) {
  const params = await searchParams;
  const defaultDate = params.date ?? getTodayDateString();

  return (
    <main className="min-h-screen bg-zinc-50 px-5 py-8 text-zinc-950">
      <div className="mx-auto grid w-full max-w-xl gap-5">
        <div className="grid gap-2">
          <Link
            href={`/todos?date=${defaultDate}`}
            className="text-sm font-medium text-zinc-600 transition hover:text-zinc-950"
          >
            Back to todos
          </Link>
          <h1 className="text-3xl font-bold tracking-normal">Create Todo</h1>
        </div>
        <TodoForm
          action={createTodoAction}
          defaultDate={defaultDate}
          mode="create"
        />
      </div>
    </main>
  );
}
