"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Language, getTranslation, translations } from "@/lib/translations";

interface TranslationContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations.en) => string;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

// Default context value
const defaultContextValue: TranslationContextType = {
  language: "en",
  setLanguage: () => {},
  t: (key: keyof typeof translations.en) => getTranslation("en", key),
};

export function TranslationProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Load language from localStorage
    if (typeof window !== "undefined") {
      const savedLanguage = localStorage.getItem("language") as Language;
      if (savedLanguage && (savedLanguage === "en" || savedLanguage === "kh" || savedLanguage === "zh")) {
        setLanguageState(savedLanguage);
      }
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem("language", lang);
      // Dispatch event for other components
      window.dispatchEvent(new CustomEvent("languageChange", { detail: lang }));
    }
  };

  const t = (key: keyof typeof translations.en): string => {
    return getTranslation(language, key);
  };

  // Always provide context value, even before mounting
  const contextValue: TranslationContextType = {
    language,
    setLanguage,
    t,
  };

  return (
    <TranslationContext.Provider value={contextValue}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(TranslationContext);
  if (context === undefined) {
    throw new Error("useTranslation must be used within a TranslationProvider");
  }
  return context;
}

