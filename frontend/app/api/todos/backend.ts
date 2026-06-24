function getBackendUrl() {
  const backendUrl = process.env.BACKEND_URL;

  if (!backendUrl) {
    throw new Error("BACKEND_URL environment variable is required.");
  }

  return backendUrl;
}

function buildBackendUrl(path: string) {
  return new URL(path, getBackendUrl());
}

export async function proxyBackendResponse(response: Response) {
  if (response.status === 204) {
    return new Response(null, { status: 204 });
  }

  const body = await response.text();
  return new Response(body, {
    status: response.status,
    headers: {
      "content-type":
        response.headers.get("content-type") ?? "application/json",
    },
  });
}

export async function proxyBackendRequest(
  path: string,
  request?: Request,
  init?: RequestInit,
) {
  const response = await fetch(buildBackendUrl(path), {
    ...init,
    cache: "no-store",
    headers: {
      ...(request ? { "content-type": "application/json" } : {}),
      ...init?.headers,
    },
    body: request ? await request.text() : init?.body,
  });

  return proxyBackendResponse(response);
}
