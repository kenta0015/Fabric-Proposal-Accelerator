import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/e438f51a-9a10-4206-8258-f725a019a292',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'queryClient.ts:throwIfResNotOk',message:'Checking response status',data:{status:res.status,ok:res.ok,url:res.url},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
  // #endregion
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/e438f51a-9a10-4206-8258-f725a019a292',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'queryClient.ts:throwIfResNotOk:error',message:'Response not OK, throwing error',data:{status:res.status,text:text.substring(0,200)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey.join("/") as string, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
