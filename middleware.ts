import createIntlMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import getAuth from "@/lib/auth/getAuth";
import {
  PRIVATE_ROUTES,
  AUTH_ROUTES,
  VERIFY_EMAIL,
} from "@/lib/constants/routes";

const intlMiddleware = createIntlMiddleware({
  locales: ["en", "ar"],
  defaultLocale: "en",
  localePrefix: "always",
});

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Extract locale from pathname
  const localeMatch = pathname.match(/^\/([a-z]{2})(\/|$)/);
  const locale = localeMatch ? localeMatch[1] : "en";

  // Add locale prefix if missing (but not for api routes and static files)
  if (!localeMatch && !pathname.startsWith("/api")) {
    const intlResponse = intlMiddleware(req);
    return intlResponse;
  }

  // Get auth session
  const session = await getAuth();

  // Remove locale prefix for route checking
  const pathWithoutLocale = pathname.replace(/^\/[a-z]{2}(\/|$)/, "/$1");

  console.log("Middleware : ", pathname);

  // Auth routes should not be accessible to authenticated users
  if (AUTH_ROUTES.some((route) => pathWithoutLocale.startsWith(route))) {
    if (session) {
      return NextResponse.redirect(new URL(`/${locale}`, req.url));
    }
    return NextResponse.next();
  }

  // Protect private routes
  if (PRIVATE_ROUTES.some((route) => pathWithoutLocale.startsWith(route))) {
    if (!session) {
      const callbackUrl = encodeURIComponent(pathname);
      return NextResponse.redirect(
        new URL(`/${locale}/auth/login?callbackUrl=${callbackUrl}`, req.url)
      );
    }

    // Email not verified
    if (!session.user.emailVerifie) {
      return NextResponse.redirect(
        new URL(`/${locale}${VERIFY_EMAIL}?refresh=true`, req.url)
      );
    }

    // Already verified, shouldn't access verify-email page
    if (pathWithoutLocale === VERIFY_EMAIL && session.user.emailVerifie) {
      return NextResponse.redirect(new URL(`/${locale}`, req.url));
    }

    // Role-based protection
    const role = session.user.role;
    if (pathWithoutLocale.startsWith("/admin") && role !== "ADMIN") {
      return NextResponse.redirect(new URL(`/${locale}`, req.url));
    }
    if (pathWithoutLocale.startsWith("/vendor") && role !== "VENDEUR") {
      return NextResponse.redirect(new URL(`/${locale}`, req.url));
    }
    if (pathWithoutLocale.startsWith("/client") && role !== "CLIENT") {
      return NextResponse.redirect(new URL(`/${locale}`, req.url));
    }
  }

  return NextResponse.next();
}

// Apply middleware to all routes except :
export const config = {
  matcher: [
    "/((?!api|icons|images|manifest|_next/static|_next/image|favicon.ico|icon.svg|apple-icon.png|sitemap.xml|robots.txt).*)",
  ],
};
