"use client";

import { createContext, useContext } from "react";
import type { Locale } from "@/lib/i18n";

const SiteLocaleContext = createContext<Locale>("en");

export function SiteLocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <SiteLocaleContext.Provider value={locale}>{children}</SiteLocaleContext.Provider>;
}

export function useSiteLocale() {
  return useContext(SiteLocaleContext);
}
