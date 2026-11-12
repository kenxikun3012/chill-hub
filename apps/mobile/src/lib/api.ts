import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const TOKEN_KEY = "chill-hub-session";
const isWeb = Platform.OS === "web";

/**
 * EXPO_PUBLIC_API_URL wins. In development on a phone, "localhost" would be the phone itself,
 * so the API is assumed to run on the same computer as the Expo dev server.
 */
function apiUrl() {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (!__DEV__) {
    // A release build must never guess an address or send sessions and lobby codes over plain http.
    if (!configured?.startsWith("https://")) {
      throw new Error("EXPO_PUBLIC_API_URL must be set to the API's https:// address when building for release.");
    }
    return configured;
  }
  if (configured) return configured;
  const devHost = Constants.expoConfig?.hostUri?.split(":")[0];
  return `http://${!isWeb && devHost ? devHost : "localhost"}:3000/api/v1`;
}

const API_URL = apiUrl();
/** The server itself, for the live connection. */
export const SERVER_URL = API_URL.replace(/\/api\/v1\/?$/, "");

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    /** Better Auth's error code, e.g. EMAIL_NOT_VERIFIED. */
    readonly code?: string,
    /** Validation details from our own endpoints. */
    readonly details?: string[],
  ) {
    super(message);
  }
}

/**
 * Both the app and the website keep a bearer token. Web used a cookie before, but the website and the API sit on
 * different sites in production, where browsers drop such cookies. The token goes in localStorage on web and in the
 * device's secure storage in the app; no cookies are sent, so there is nothing for cross-site request forgery to ride on.
 */
const webStore = () => (typeof localStorage === "undefined" ? undefined : localStorage);
export const tokenStore = {
  get: () => (isWeb ? Promise.resolve(webStore()?.getItem(TOKEN_KEY) ?? null) : SecureStore.getItemAsync(TOKEN_KEY)),
  set: async (token: string) => {
    if (isWeb) webStore()?.setItem(TOKEN_KEY, token);
    else await SecureStore.setItemAsync(TOKEN_KEY, token);
  },
  clear: async () => {
    if (isWeb) webStore()?.removeItem(TOKEN_KEY);
    else await SecureStore.deleteItemAsync(TOKEN_KEY);
  },
};

export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = await tokenStore.get();
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      // Never send cookies: the token header is the only credential.
      credentials: "omit",
      headers: {
        ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Can't reach Chill Hub. Check your connection and try again.");
  }
  const text = await response.text();
  const data = text ? JSON.parse(text) : undefined;
  if (!response.ok) {
    throw new ApiError(response.status, data?.message ?? "Something went wrong. Please try again.", data?.code, data?.details);
  }
  return data as T;
}

export const errorMessage = (err: unknown) =>
  err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
