import { deleteTodoAction, updateTodoAction } from "../actions";
import TodoApp from "./components/todo-app";
import { getTodayDateString } from "./date-utils";
import { fetchTodos } from "./todo-api";

type TodosPageProps = {
  searchParams: Promise<{
    date?: string;
  }>;
};

export default async function TodosPage({ searchParams }: TodosPageProps) {
  const params = await searchParams;
  const selectedDate = params.date ?? getTodayDateString();
  const todos = await fetchTodos(selectedDate);

  return (
    <TodoApp
      initialTodos={todos}
      initialDate={selectedDate}
      updateTodoAction={updateTodoAction}
      deleteTodoAction={deleteTodoAction}
    />
  );
}
