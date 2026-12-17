import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie, getRequestHeader, setCookie } from "@tanstack/react-start/server";

export const LOCALES = ["zh-TW", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "zh-TW";
export const LOCALE_COOKIE = "lang";
const ONE_YEAR = 60 * 60 * 24 * 365;

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}

/** First-visit default: English only when the browser prefers English over Chinese. */
export function localeFromAcceptLanguage(header: string | undefined): Locale {
  const langs = (header ?? "")
    .split(",")
    .map((part) => part.trim().split(";")[0].toLowerCase())
    .filter(Boolean);
  const first = langs.find((l) => l.startsWith("en") || l.startsWith("zh"));
  return first?.startsWith("en") ? "en" : DEFAULT_LOCALE;
}

function readCookie(cookie: string, name: string) {
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

/**
 * The locale lives in a cookie so the server renders the right language (no flash).
 * The server also stores its first-visit guess, so the client reads the same value
 * during hydration.
 */
export const getLocale = createIsomorphicFn()
  .server((): Locale => {
    const saved = getCookie(LOCALE_COOKIE);
    if (isLocale(saved)) return saved;
    const guess = localeFromAcceptLanguage(getRequestHeader("accept-language"));
    setCookie(LOCALE_COOKIE, guess, { path: "/", maxAge: ONE_YEAR, sameSite: "lax" });
    return guess;
  })
  .client((): Locale => {
    const saved = readCookie(document.cookie, LOCALE_COOKIE);
    return isLocale(saved) ? saved : DEFAULT_LOCALE;
  });

export function saveLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
}

export function htmlLang(locale: Locale) {
  return locale === "en" ? "en" : "zh-Hant-TW";
}
