import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import HolyLoader from "holy-loader";

// styles
import "@/styles/globals.css";
import { satoshi } from "@/styles/fonts";

// components
import { Toaster } from "@/components/ui/sonner";
import Providers from "@/app/providers";
import ChatComponent from "@/components/common/ChatComponent";

const locales = ["en", "ar"] as const;

export const metadata: Metadata = {
  title: "MEGA SHOP",
  description: "Ecommerce store built with Next.js",
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  // Validate that the incoming locale is valid
  if (!locales.includes(locale as any)) {
    notFound();
  }

  const messages = await getMessages();
  const isArabic = locale === "ar";

  return (
    <html lang={locale} dir={isArabic ? "rtl" : "ltr"}>
      <head>
        {isArabic && (
          <style>{`
            * {
              direction: rtl;
            }
          `}</style>
        )}
      </head>
      <body className={satoshi.className}>
        <HolyLoader color="#868686" />
        <NextIntlClientProvider messages={messages}>
          <Providers>
            {children}
            <Toaster />
            <ChatComponent />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
