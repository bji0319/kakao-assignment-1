import { proxyBackendRequest } from "@/app/api/todos/backend";

type TodoRouteContext = {
  params: Promise<{
    todoId: string;
  }>;
};

export async function PUT(request: Request, context: TodoRouteContext) {
  const { todoId } = await context.params;

  return proxyBackendRequest(`/todos/${todoId}`, request, {
    method: "PUT",
  });
}

export async function DELETE(_request: Request, context: TodoRouteContext) {
  const { todoId } = await context.params;

  return proxyBackendRequest(`/todos/${todoId}`, undefined, {
    method: "DELETE",
  });
}
