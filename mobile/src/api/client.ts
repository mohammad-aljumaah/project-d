const BASE_URL = 'http://192.168.8.102:8080/v1';

let accessToken: string | null = null;
export const setAccessToken = (t: string | null) => { accessToken = t; };
export const getAccessToken = () => accessToken;

/** Categories a screen can switch on without parsing English. */
export type ApiErrorKind =
    | 'network'       // never reached the server
    | 'timeout'       // took too long
    | 'unauthorized'  // 401 — bad/expired credentials
    | 'forbidden'     // 403
    | 'notFound'      // 404
    | 'conflict'      // 409 — duplicate, etc.
    | 'validation'    // 400/422 — user input problem
    | 'rateLimited'   // 429
    | 'server'        // 5xx
    | 'unknown';

export class ApiError extends Error {
    status: number;
    kind: ApiErrorKind;
    /** message from the backend envelope, safe to show the user */
    serverMessage?: string;

    constructor(status: number, kind: ApiErrorKind, message: string, serverMessage?: string) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.kind = kind;
        this.serverMessage = serverMessage;
    }
}

const kindForStatus = (status: number): ApiErrorKind => {
    if (status === 400 || status === 422) return 'validation';
    if (status === 401) return 'unauthorized';
    if (status === 403) return 'forbidden';
    if (status === 404) return 'notFound';
    if (status === 409) return 'conflict';
    if (status === 429) return 'rateLimited';
    if (status >= 500) return 'server';
    return 'unknown';
};

/** A friendly fallback per kind, used only when the backend sent no message. */
const fallbackMessage = (kind: ApiErrorKind): string => {
    switch (kind) {
        case 'network': return 'Can\u2019t reach the server. Check your connection.';
        case 'timeout': return 'The request timed out. Try again.';
        case 'unauthorized': return 'Your session has expired. Please log in again.';
        case 'forbidden': return 'You don\u2019t have permission to do that.';
        case 'notFound': return 'We couldn\u2019t find what you were looking for.';
        case 'conflict': return 'That already exists.';
        case 'validation': return 'Please check your details and try again.';
        case 'rateLimited': return 'Too many attempts. Please wait a moment.';
        case 'server': return 'Something went wrong on our end. Try again shortly.';
        default: return 'Something went wrong.';
    }
};

type Opts = {
    method?: string;
    body?: unknown;
    auth?: boolean;
    timeoutMs?: number;
};

export async function request<T>(path: string, opts: Opts = {}): Promise<T> {
    const { method = 'GET', body, auth = false, timeoutMs = 15000 } = opts;

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (auth && accessToken) headers['Authorization'] = `Bearer ${accessToken}`;

    // abort on timeout
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    let res: Response;
    try {
        res = await fetch(`${BASE_URL}${path}`, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined,
            signal: controller.signal,
        });
    } catch (e: any) {
        clearTimeout(timer);
        if (e?.name === 'AbortError') {
            throw new ApiError(0, 'timeout', fallbackMessage('timeout'));
        }
        throw new ApiError(0, 'network', fallbackMessage('network'));
    }
    clearTimeout(timer);

    // 204 No Content — success with no body
    if (res.status === 204) return undefined as T;

    // parse the envelope (may be absent, e.g. 201 with empty body)
    let envelope: any = null;
    try { envelope = await res.json(); } catch { /* no/invalid body */ }

    if (!res.ok) {
        const kind = kindForStatus(res.status);
        // your backend error shape: { status: "error", data: { error: "..." } }
        const serverMessage: string | undefined = envelope?.data?.error;
        const message = serverMessage ?? fallbackMessage(kind);
        throw new ApiError(res.status, kind, message, serverMessage);
    }

    // your backend success shape: { status: "success", data: {...} }
    return envelope?.data as T;
}