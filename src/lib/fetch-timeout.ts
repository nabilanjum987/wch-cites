// 8s timeout cap for data fetches (static conversion, 20 Dec 2026).
// The scratch build hung past Next's 60s static-generation limit on
// timeout-less build fetches; every lib fetch now goes through here
// (or carries its own AbortSignal.timeout). Works at build time and
// in the browser live layer alike.
export function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = 8000,
): Promise<Response> {
  const signal = init.signal
    ? AbortSignal.any([init.signal, AbortSignal.timeout(timeoutMs)])
    : AbortSignal.timeout(timeoutMs);
  return fetch(input, { ...init, signal });
}
