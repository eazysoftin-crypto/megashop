  "use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

// UI components
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

const UserMenu = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const t = useTranslations();

  const handleLogout = async () => {
    try {
      await signOut({ redirect: false });
      toast(t("messages.success"));
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      toast(t("messages.error"));
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="p-1 md:p-2">
          <Image
            priority
            src="/icons/user.svg"
            height={30}
            width={30}
            alt="user"
            className="cursor-pointer w-auto h-[24px] sm:h-[26px] md:h-[28px] lg:h-[30px]"
          />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        {session ? (
          session.user.role === "ADMIN" ? (
            <>
              <DropdownMenuItem asChild>
                <Link href="/admin/dashboard">{t("admin.dashboard")}</Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogout}>
                {t("auth.logout")}
              </DropdownMenuItem>
            </>
          ) : session.user.role === "VENDEUR" ? (
            <>
              <DropdownMenuItem asChild>
                <Link href="/vendor/dashboard">{t("vendor.dashboard")}</Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogout}>
                {t("auth.logout")}
              </DropdownMenuItem>
            </>
          ) : (
            <>
              <DropdownMenuItem asChild>
                <Link href="/client/settings">{t("client.settings")}</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/client/notifications">{t("common.notifications")}</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/client/orders">{t("common.orders")}</Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogout}>
                {t("auth.logout")}
              </DropdownMenuItem>
            </>
          )
        ) : (
          <>
            <DropdownMenuItem asChild>
              <Link href="/auth/register">{t("auth.signUp")}</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/auth/login">{t("auth.signIn")}</Link>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserMenu;
