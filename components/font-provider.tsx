"use client";

import { useEffect } from "react";
import { useTranslation } from "@/contexts/TranslationContext";

export function FontProvider() {
  const { language } = useTranslation();

  useEffect(() => {
    // Apply font class to body based on language
    const body = document.body;
    
    // Remove all language font classes
    body.classList.remove("font-khmer", "font-english", "font-chinese");
    
    // Apply appropriate font class
    if (language === "kh") {
      body.classList.add("font-khmer");
    } else if (language === "zh") {
      body.classList.add("font-chinese");
    } else {
      body.classList.add("font-english");
    }
  }, [language]);

  return null;
}

