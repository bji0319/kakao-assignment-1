"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Calendar from "./calendar";
import FilterTabs from "./filter-tabs";
import TodoList from "./todo-list";
import { formatDateKey, getMonthStart, parseDateKey } from "../date-utils";
import { requestJson } from "../request-json";
import type { Todo, TodoFilter } from "../todo-types";

type Message = {
  type: "error" | "";
  text: string;
};

type UpdateTodoAction = (
  todoId: number,
  formData: FormData,
) => void | Promise<void>;

type DeleteTodoAction = (todoId: number) => void | Promise<void>;

type TodoAppProps = {
  initialTodos: Todo[];
  initialDate: string;
  updateTodoAction: UpdateTodoAction;
  deleteTodoAction: DeleteTodoAction;
};

function buildTodosPath(date: string, filter: TodoFilter) {
  const params = new URLSearchParams({ date });

  if (filter !== "all") {
    params.set("status", filter);
  }

  return `/api/todos?${params.toString()}`;
}

export default function TodoApp({
  initialTodos,
  initialDate,
  updateTodoAction,
  deleteTodoAction,
}: TodoAppProps) {
  const parsedInitialDate = useMemo(
    () => parseDateKey(initialDate),
    [initialDate],
  );
  const [todos, setTodos] = useState(initialTodos);
  const [selectedDate, setSelectedDate] = useState(parsedInitialDate);
  const [currentFilter, setCurrentFilter] = useState<TodoFilter>("all");
  const [visibleDate, setVisibleDate] = useState(() =>
    getMonthStart(parsedInitialDate),
  );
  const [message, setMessage] = useState<Message>({ type: "", text: "" });
  const selectedDateKey = formatDateKey(selectedDate);
  const isInitialQuery =
    selectedDateKey === initialDate && currentFilter === "all";
  const visibleTodos = isInitialQuery ? initialTodos : todos;

  useEffect(() => {
    let isCurrent = true;

    if (isInitialQuery) {
      return;
    }

    requestJson<Todo[]>(buildTodosPath(selectedDateKey, currentFilter))
      .then((nextTodos) => {
        if (isCurrent) {
          setTodos(nextTodos);
          setMessage({ type: "", text: "" });
        }
      })
      .catch(() => {
        if (isCurrent) {
          setMessage({
            type: "error",
            text: "Todo list could not be loaded.",
          });
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [currentFilter, isInitialQuery, selectedDateKey]);

  function handleDateSelect(nextDate: Date) {
    setMessage({ type: "", text: "" });
    setSelectedDate(nextDate);
    setVisibleDate(getMonthStart(nextDate));
  }

  function handleMonthMove(monthOffset: number) {
    setVisibleDate(
      (prevDate) =>
        new Date(prevDate.getFullYear(), prevDate.getMonth() + monthOffset, 1),
    );
  }

  function handleFilterChange(nextFilter: TodoFilter) {
    setMessage({ type: "", text: "" });
    setCurrentFilter(nextFilter);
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
          <div className="flex items-center justify-between gap-3 max-[560px]:items-start">
            <h1 id="appTitle" className="m-0 text-[34px] leading-tight">
              Todo App
            </h1>
            <Link
              href={`/todos/new?date=${selectedDateKey}`}
              className="rounded-lg bg-[#f2eff8] px-3.5 py-2 text-sm font-bold text-[#672be0] transition-colors hover:bg-[#e6ddfa]"
            >
              New Todo
            </Link>
          </div>
        </div>

        <Calendar
          selectedDate={selectedDate}
          visibleDate={visibleDate}
          onDateSelect={handleDateSelect}
          onMonthMove={handleMonthMove}
        />
        <FilterTabs
          currentFilter={currentFilter}
          onFilterChange={handleFilterChange}
        />
        <p
          className={[
            "my-3 min-h-[22px] text-sm text-[#777482]",
            message.type === "error" ? "text-[#d93025]" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          aria-live="polite"
        >
          {message.text}
        </p>
        <TodoList
          todos={visibleTodos}
          updateTodoAction={updateTodoAction}
          deleteTodoAction={deleteTodoAction}
        />
      </section>
    </main>
  );
}
