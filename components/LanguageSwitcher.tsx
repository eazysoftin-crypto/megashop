"use client";

import { useTranslations } from "next-intl";
import { useLanguage } from "@/hooks/useLanguage";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Globe } from "lucide-react";
import { useState } from "react";

export default function LanguageSwitcher() {
  const t = useTranslations("common");
  const { currentLanguage, setLanguage, isLoading } = useLanguage();
  const [open, setOpen] = useState(false);

  const languages = [
    { code: "en", label: t("english"), flag: "🇬🇧" },
    { code: "ar", label: t("arabic"), flag: "🇸🇦" },
  ] as const;

  const handleLanguageChange = async (lang: "en" | "ar") => {
    await setLanguage(lang);
    setOpen(false);
  };

  const currentLang = languages.find((l) => l.code === currentLanguage);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-2"
          disabled={isLoading}
        >
          <Globe className="h-4 w-4" />
          <span className="hidden sm:inline text-sm">
            {currentLang?.label}
          </span>
          <span className="text-lg">{currentLang?.flag}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => handleLanguageChange(lang.code)}
            className={currentLanguage === lang.code ? "bg-accent" : ""}
          >
            <span className="mr-2">{lang.flag}</span>
            {lang.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
