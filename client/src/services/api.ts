export interface ApiFieldError {
  field: string;
  message: string;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly errors?: ApiFieldError[];
  public readonly isNetworkError: boolean;
  public readonly isTimeout: boolean;

  constructor(options: {
    message: string;
    status?: number;
    errors?: ApiFieldError[];
    isNetworkError?: boolean;
    isTimeout?: boolean;
  }) {
    super(options.message);
    this.name = 'ApiError';
    this.status = options.status ?? 0;
    this.errors = options.errors;
    this.isNetworkError = options.isNetworkError ?? false;
    this.isTimeout = options.isTimeout ?? false;
  }
}

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  return 'http://localhost:5000/api';
}

interface RequestOptions {
  method?: 'GET' | 'POST';
  body?: unknown;
  signal?: AbortSignal;
  timeoutMs?: number;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = 'GET', body, signal, timeoutMs = 10000 } = options;
  const baseUrl = getApiBaseUrl();
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${baseUrl}${path}`;

  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => {
    controller.abort(signal?.reason);
  };

  if (signal) {
    if (signal.aborted) {
      controller.abort(signal.reason);
    } else {
      signal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(url, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      signal: controller.signal,
    });

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      throw new ApiError({
        status: response.status,
        message: response.ok
          ? 'Received an unexpected response format from the server.'
          : `Request failed with status ${response.status}.`,
      });
    }

    if (typeof payload !== 'object' || payload === null) {
      throw new ApiError({
        status: response.status,
        message: 'Invalid response structure received from server.',
      });
    }

    const envelope = payload as {
      success?: unknown;
      message?: unknown;
      errors?: ApiFieldError[];
    };

    if (!response.ok || envelope.success === false) {
      const serverMessage =
        typeof envelope.message === 'string' && envelope.message.trim()
          ? envelope.message
          : 'Unable to complete your request. Please try again.';

      throw new ApiError({
        status: response.status,
        message: serverMessage,
        errors: Array.isArray(envelope.errors) ? envelope.errors : undefined,
      });
    }

    return payload as T;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }

    if (timedOut) {
      throw new ApiError({
        message: 'The server took too long to respond. Please try again.',
        isTimeout: true,
      });
    }

    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }

    throw new ApiError({
      message:
        'Unable to reach the FitCart server. Please check that the backend is running and try again.',
      isNetworkError: true,
    });
  } finally {
    clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener('abort', onExternalAbort);
    }
  }
}
