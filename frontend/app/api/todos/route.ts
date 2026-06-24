import { proxyBackendRequest } from "./backend";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const queryString = requestUrl.searchParams.toString();
  const path = queryString ? `/todos?${queryString}` : "/todos";

  return proxyBackendRequest(path);
}

export async function POST(request: Request) {
  return proxyBackendRequest("/todos", request, {
    method: "POST",
  });
}
