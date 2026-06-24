"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Todo } from "./todos/todo-types";
import { sendDeleteRequest, sendTodoRequest } from "./todos/todo-api";

function readRequiredString(formData: FormData, key: string) {
  const value = formData.get(key);

  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${key} is required.`);
  }

  return value.trim();
}

export async function createTodoAction(formData: FormData) {
  const text = readRequiredString(formData, "text");
  const date = readRequiredString(formData, "date");

  await sendTodoRequest<Todo>("/api/todos", "POST", {
    text,
    date,
  });

  revalidatePath("/todos");
  redirect(`/todos?date=${date}`);
}

export async function updateTodoAction(todoId: number, formData: FormData) {
  const text = readRequiredString(formData, "text");
  const date = readRequiredString(formData, "date");
  const isCompleted = formData.get("isCompleted") === "on";

  await sendTodoRequest<Todo>(`/api/todos/${todoId}`, "PUT", {
    text,
    date,
    isCompleted,
  });

  revalidatePath("/todos");
  revalidatePath(`/todos/${todoId}`);
  redirect(`/todos?date=${date}`);
}

export async function deleteTodoAction(todoId: number) {
  await sendDeleteRequest(`/api/todos/${todoId}`);

  revalidatePath("/todos");
  redirect("/todos");
}
