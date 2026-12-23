"use client";

import { useT } from "@/components/i18n/i18n-provider";
import { LocaleLink, useAppPathname } from "@/components/i18n/locale-navigation";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { navForMode, navGroupsForMode } from "@/config/navigation";
import { dashboardNavIcons, isDashboardNavActive } from "@/config/dashboard-nav";
import { useWorkspaceMode } from "@/components/providers/workspace-mode-provider";
import { translateNavGroup, translateNavItem } from "@/lib/i18n/nav-labels";
import { cn } from "@/lib/utils/cn";

/** Same grouped destinations as the desktop sidebar, for mobile sheets. */
export function DashboardNavList({
  onNavigate,
  className,
}: {
  onNavigate?: () => void;
  className?: string;
}) {
  const pathname = useAppPathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const navRef = useRef<HTMLElement>(null);
  const t = useT();
  const { mode } = useWorkspaceMode();
  const items = navForMode(mode);
  const groups = navGroupsForMode(mode);

  useEffect(() => {
    if (!navRef.current) return;
    const active = navRef.current.querySelector<HTMLElement>('[aria-current="page"]');
    active?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [pathname, search, mode]);

  return (
    <nav ref={navRef} className={cn("space-y-5", className)} aria-label={t("navigation.dashboard")}>
      {groups.map((group) => (
        <div key={group}>
          <p className="text-muted-foreground/80 mb-2 px-1 text-[10px] font-semibold tracking-[0.16em] uppercase">
            {translateNavGroup(t, group)}
          </p>
          <div className="space-y-1">
            {items
              .filter((item) => (item.group ?? "Menu") === group)
              .map((item) => {
                const active = isDashboardNavActive(pathname, item.href, search);
                const Icon = dashboardNavIcons[item.href];
                const label = translateNavItem(t, item.href, item.title);
                return (
                  <LocaleLink
                    key={`${item.group}-${item.href}`}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "relative flex items-start gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-primary/12 text-foreground dark:bg-primary/16 shadow-[inset_0_0_0_1px_rgba(196,122,26,0.16)] before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-gold"
                        : "text-muted-foreground hover:bg-muted/80 hover:text-foreground",
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    {Icon ? (
                      <Icon
                        className={cn(
                          "mt-0.5 h-[1.15rem] w-[1.15rem] shrink-0",
                          active ? "text-gold" : undefined,
                        )}
                        aria-hidden
                      />
                    ) : null}
                    <span className="min-w-0 flex-1 leading-snug break-words">{label}</span>
                  </LocaleLink>
                );
              })}
          </div>
        </div>
      ))}
    </nav>
  );
}
