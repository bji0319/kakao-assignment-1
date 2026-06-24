export type Todo = {
  id: number;
  text: string;
  isCompleted: boolean;
  date: string;
  createdAt: string;
  updatedAt: string;
};

export type TodoFilter = "all" | "active" | "completed";
