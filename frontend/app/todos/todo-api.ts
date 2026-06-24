import type { Todo, TodoFilter } from "./todo-types";
import { requestJson } from "./request-json";

function getApiBaseUrl() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL environment variable is required.");
  }

  return apiUrl.endsWith("/") ? apiUrl : `${apiUrl}/`;
}

function buildApiUrl(path: string) {
  const apiPath = path.replace(/^\/?(api\/)?/, "");
  return new URL(apiPath, getApiBaseUrl());
}

function requestBackendJson<T>(path: string, init?: RequestInit) {
  return requestJson<T>(buildApiUrl(path), {
    ...init,
    cache: "no-store",
  });
}

export async function fetchTodos(date?: string, filter: TodoFilter = "all") {
  const params = new URLSearchParams();
  if (date) {
    params.set("date", date);
  }
  if (filter !== "all") {
    params.set("status", filter);
  }

  return requestBackendJson<Todo[]>(`todos?${params.toString()}`);
}

export async function fetchTodo(todoId: number) {
  const todos = await requestBackendJson<Todo[]>("todos");

  return todos.find((todo) => todo.id === todoId) ?? null;
}

export async function sendTodoRequest<T>(
  path: string,
  method: "POST" | "PUT",
  body: {
    text: string;
    date: string;
    isCompleted?: boolean;
  },
) {
  return requestBackendJson<T>(path, {
    method,
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

export async function sendDeleteRequest(path: string) {
  await requestBackendJson<void>(path, {
    method: "DELETE",
  });
}
