"use client";

import { useState } from "react";

type TodoFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  defaultText?: string;
  defaultDate: string;
  defaultIsCompleted?: boolean;
  mode: "create" | "edit";
};

export default function TodoForm({
  action,
  defaultText = "",
  defaultDate,
  defaultIsCompleted = false,
  mode,
}: TodoFormProps) {
  const [text, setText] = useState(defaultText);
  const [date, setDate] = useState(defaultDate);
  const [isCompleted, setIsCompleted] = useState(defaultIsCompleted);

  return (
    <form
      action={action}
      className="grid gap-5 rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"
    >
      <label className="grid gap-2 text-sm font-medium text-zinc-700">
        Todo
        <input
          type="text"
          value={text}
          name="text"
          onChange={(event) => setText(event.target.value)}
          maxLength={255}
          placeholder="Enter a todo"
          required
          className="h-12 rounded-md border border-zinc-300 px-3 text-base text-zinc-950 outline-none transition focus:border-zinc-950"
        />
      </label>

      <label className="grid gap-2 text-sm font-medium text-zinc-700">
        Date
        <input
          type="date"
          value={date}
          name="date"
          onChange={(event) => setDate(event.target.value)}
          required
          className="h-12 rounded-md border border-zinc-300 px-3 text-base text-zinc-950 outline-none transition focus:border-zinc-950"
        />
      </label>

      {mode === "edit" ? (
        <label className="flex items-center gap-3 text-sm font-medium text-zinc-700">
          <input
            type="checkbox"
            name="isCompleted"
            checked={isCompleted}
            onChange={(event) => setIsCompleted(event.target.checked)}
            className="size-4 rounded border-zinc-300"
          />
          Completed
        </label>
      ) : null}

      <button
        type="submit"
        className="h-12 rounded-md bg-zinc-950 px-5 text-sm font-semibold text-white transition hover:bg-zinc-800"
      >
        {mode === "create" ? "Create Todo" : "Save Todo"}
      </button>
    </form>
  );
}
