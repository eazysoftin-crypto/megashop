# Multilanguage Support Implementation Guide

This document outlines the multilanguage support implementation for MegaShop with English and Arabic (RTL) support.

## What Has Been Implemented

### 1. **Configuration & Dependencies**
- ✅ Added `next-intl` package for Next.js 15 native multilanguage support
- ✅ Created `i18n.ts` configuration file
- ✅ Updated `next.config.ts` with next-intl plugin
- ✅ Updated middleware to handle locale routing and authentication

### 2. **Translation Files**
- ✅ Created `messages/en.json` with English translations for all UI elements
- ✅ Created `messages/ar.json` with Arabic translations and RTL support
- ✅ Organized translations by sections: common, header, navigation, footer, product, cart, checkout, auth, admin, vendor, client, messages

### 3. **App Structure**
- ✅ Updated app routing to include `[locale]` parameter: `/en/...`, `/ar/...`
- ✅ Created `app/[locale]/layout.tsx` with locale support and RTL direction handling
- ✅ Updated root layout to redirect to default locale (English)
- ✅ Created locale-specific route groups for (root) and (store)

### 4. **Database Integration**
- ✅ Updated Prisma schema to add `preferredLanguage` field to User model
- ✅ Created migration SQL script: `scripts/add-language-column.sql`
- ✅ Created API endpoint: `/api/user/language` (GET/POST) for language preference management

### 5. **Components & UI**
- ✅ Created `useLanguage` hook for managing language state and persistence
- ✅ Created `LanguageSwitcher` component with globe icon and language selection
- ✅ Updated `UserMenu` component with translations
- ✅ Updated `NavBar` to include language switcher
- ✅ RTL CSS support in layout for Arabic language

## Next Steps to Complete Implementation

### 1. **Update Route Links**
Replace all hardcoded links with locale-aware links:

```tsx
// Before:
<Link href="/cart">Cart</Link>

// After (requires useLocale hook):
import { useLocale } from "next-intl";
const locale = useLocale();
<Link href={`/${locale}/cart`}>Cart</Link>
```

Or use next-intl's Link component:
```tsx
import { Link } from "@/navigation";
<Link href="/cart">Cart</Link>
```

### 2. **Create Navigation Helper**
Create a utility file for locale-aware navigation:

```tsx
// lib/navigation.ts
import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";

export function useLocalizedRouter() {
  const locale = useLocale();
  const router = useRouter();
  
  return {
    push: (href: string) => router.push(`/${locale}${href}`),
    replace: (href: string) => router.replace(`/${locale}${href}`),
  };
}
```

### 3. **Restructure Routes**
Move all existing routes under the locale segment:
- ` app/(root)/*` → `app/[locale]/(root)/*`
- `app/(store)/*` → `app/[locale]/(store)/*`
- `app/(portal)/*` → `app/[locale]/(portal)/*`
- `app/auth/*` → `app/[locale]/auth/*`

### 4. **Update Components with Translations**
Use `useTranslations` hook in components:

```tsx
import { useTranslations } from "next-intl";

export default function MyComponent() {
  const t = useTranslations();
  return <h1>{t("common.home")}</h1>;
}
```

### 5. **Run Database Migration**
Execute the migration to add the language preference column:

```bash
# Option 1: Using Prisma (recommended)
npx prisma migrate dev --name add_language_column

# Option 2: Direct SQL (from the script we created)
psql $DATABASE_URL < scripts/add-language-column.sql
```

### 6. **Test Language Switching**
1. Build the project: `npm run build`
2. Start the dev server: `npm run dev`
3. Visit `http://localhost:3000/en` (should redirect and show English)
4. Click the language switcher in the header to switch to Arabic
5. Verify RTL layout is applied for Arabic
6. Check localStorage for `preferredLanguage` key
7. If logged in, verify the preference is saved to the database

### 7. **Add More Components with Translations**
Priority components to translate:
- Product cards and listings
- Cart page
- Checkout flow
- Auth pages (login, register)
- Admin dashboard
- Vendor portal
- Client portal

## Key Features Implemented

### Language Switcher
- Globe icon with current language flag
- Dropdown menu with language options
- Instant UI update with language change
- Automatic URL locale parameter change
- Loads user preference from database on app initialization

### RTL Support for Arabic
- `dir="rtl"` attribute on HTML element
- Automatic CSS direction handling
- Flex and grid layouts are direction-aware
- Use Tailwind's `start`/`end` utilities instead of `left`/`right` for better RTL support

### Persistence
- **localStorage**: Instant persistence for quick switching
- **Database**: User preference linked to account
- **Browser Detection**: Falls back to browser language if user not logged in

### API Endpoints
- `GET /api/user/language`: Fetch user's preferred language
- `POST /api/user/language`: Update user's preferred language

## Important Considerations

### Route Updates
- **Critical**: All internal links and navigation need locale prefix
- Use `useLocale()` hook or `<Link>` component from `next-intl`
- API routes don't need locale prefix (they're outside the middleware matcher)

### Component Context
- Server Components: Use translations directly via `getTranslations()`
- Client Components: Use `useTranslations()` hook
- Pass translations as props when needed across component boundaries

### RTL Implementation
- Use `start`/`end` Tailwind classes instead of `left`/`right`
- Test layout in both LTR and RTL modes
- Check margins, padding, and text alignment directions
- Ensure form inputs and buttons work correctly in RTL

### Performance Optimization
- Translations are pre-loaded at route level via `getMessages()`
- Language switching uses efficient locale-aware URL routing
- No additional API calls needed for language files (next-intl handles this)

## Troubleshooting

### Issue: Locale not appearing in URL
**Solution**: Ensure middleware is properly configured and the locale prefix is set to "always"

### Issue: Translations not showing
**Solution**: Check that component has `useTranslations()` hook and messages are in translation files

### Issue: RTL layout not working
**Solution**: Verify `dir="rtl"` is set on HTML element and use `start`/`end` Tailwind classes

### Issue: Language preference not saving
**Solution**: Ensure `/api/user/language` endpoint is working and user is authenticated

## Next Integration Points

1. **Admin Dashboard**: Add language management interface
2. **Vendor Portal**: Support multilanguage product descriptions
3. **Analytics**: Track language preference by user
4. **SEO**: Add hreflang tags for multilanguage SEO
5. **Email**: Support multilanguage email notifications
6. **Dynamic Content**: Translate product names, descriptions, and custom fields

## Useful Resources

- [next-intl Documentation](https://next-intl.dev)
- [Next.js Internationalization](https://nextjs.org/docs/app/building-your-application/routing/internationalization)
- [Tailwind CSS RTL Support](https://tailwindcss.com/docs/rtl)
- [Arabic Language Best Practices](https://www.w3.org/International/questions/qa-i18n)

## Files Created/Modified

### Created Files:
- `i18n.ts` - Configuration
- `messages/en.json` - English translations
- `messages/ar.json` - Arabic translations
- `middleware.ts` - Updated with locale handling
- `hooks/useLanguage.ts` - Language management hook
- `components/LanguageSwitcher.tsx` - Language switcher UI
- `app/[locale]/layout.tsx` - Locale-aware layout
- `app/[locale]/(root)/layout.tsx` - Root layout
- `app/[locale]/(root)/page.tsx` - Home page
- `app/[locale]/(store)/layout.tsx` - Store layout
- `app/api/user/language/route.ts` - Language API endpoint
- `scripts/add-language-column.sql` - Database migration
- `MULTILANGUAGE_SETUP.md` - This file

### Modified Files:
- `package.json` - Added next-intl dependency
- `next.config.ts` - Added next-intl plugin
- `app/layout.tsx` - Simplified to redirect to locale
- `prisma/schema.prisma` - Added preferredLanguage field
- `components/layout/store/Header/NavBar.tsx` - Added language switcher
- `components/layout/store/Header/UserMenu.tsx` - Added translations

## Summary

The multilanguage support foundation is now in place with:
- ✅ Configuration and routing setup
- ✅ Complete translation files (232+ keys in English and Arabic)
- ✅ Database integration for user preferences
- ✅ Language switcher component
- ✅ Middleware for locale handling
- ✅ RTL support for Arabic
- ✅ API endpoints for preference management

The main remaining work is updating individual components throughout the app to use the `useTranslations()` hook and ensuring all routes are properly organized under the locale segment.
