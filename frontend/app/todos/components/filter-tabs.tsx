"use client";

import type { TodoFilter } from "../todo-types";

const filters: { id: TodoFilter; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "active", label: "진행 중" },
  { id: "completed", label: "완료" },
];

type FilterTabsProps = {
  currentFilter: TodoFilter;
  onFilterChange: (filter: TodoFilter) => void;
};

export default function FilterTabs({
  currentFilter,
  onFilterChange,
}: FilterTabsProps) {
  return (
    <div
      className="my-4 grid grid-cols-3 gap-2 rounded-lg border border-[#e6e2ee] bg-[#faf9fd] p-1"
      aria-label="Todo 상태 필터"
    >
      {filters.map((filter) => (
        <button
          key={filter.id}
          className={[
            "min-h-10 rounded-lg px-3.5 font-bold text-[#777482] transition-colors hover:bg-[#f2eff8] hover:text-[#672be0]",
            currentFilter === filter.id
              ? "bg-[#672be0] text-white shadow-[0_8px_18px_rgba(103,43,224,0.22)] hover:bg-[#672be0] hover:text-white"
              : "",
          ]
            .filter(Boolean)
            .join(" ")}
          type="button"
          aria-pressed={currentFilter === filter.id}
          onClick={() => onFilterChange(filter.id)}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}
