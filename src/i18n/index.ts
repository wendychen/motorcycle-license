import { useRouteContext, useRouter } from "@tanstack/react-router";
import en from "@/i18n/en";
import { htmlLang, saveLocale, type Locale } from "@/i18n/locale";
import zhTW, { type Messages } from "@/i18n/zh-TW";

export { LOCALES, type Locale } from "@/i18n/locale";
export type { Messages };

export const MESSAGES: Record<Locale, Messages> = { "zh-TW": zhTW, en };

/** The current locale, decided by the root route's beforeLoad (cookie or browser language). */
export function useLocale(): Locale {
  return useRouteContext({ from: "__root__", select: (c) => c.locale });
}

export function useT(): Messages {
  return MESSAGES[useLocale()];
}

export function useSetLocale() {
  const router = useRouter();
  return (locale: Locale) => {
    saveLocale(locale);
    document.documentElement.lang = htmlLang(locale);
    // Re-runs the root beforeLoad, which re-reads the cookie, so every useT() updates.
    void router.invalidate();
  };
}
