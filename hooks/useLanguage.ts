"use client";

import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

export function useLanguage() {
  const locale = useLocale() as string;
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Save language preference to localStorage and database
  const setLanguage = useCallback(
    async (language: "en" | "ar") => {
      if (language === locale) return;

      setIsLoading(true);
      setError(null);

      try {
        // Save to localStorage immediately for instant UI update
        localStorage.setItem("preferredLanguage", language);

        // Try to save to database if user is authenticated
        try {
          await fetch("/api/user/language", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ language }),
          });
        } catch (dbError) {
          // If database save fails, just continue with localStorage
          console.warn("Could not save language to database:", dbError);
        }

        // Navigate to the new locale URL
        const pathWithoutLocale = window.location.pathname.replace(
          /^\/[a-z]{2}(\/|$)/,
          "/$1"
        );
        const newPath = `/${language}${pathWithoutLocale}`;
        router.push(newPath);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to change language";
        setError(errorMessage);
        console.error("Error changing language:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [locale, router]
  );

  // Load saved language preference on mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem("preferredLanguage") as
      | "en"
      | "ar"
      | null;

    if (savedLanguage && savedLanguage !== locale) {
      // If saved language differs from current locale, switch to it
      setLanguage(savedLanguage);
    }
  }, []);

  return {
    currentLanguage: locale as "en" | "ar",
    setLanguage,
    isLoading,
    error,
  };
}
