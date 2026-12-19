import { BarChart3, Clock, Home, Users } from "lucide-react";
import type { Language } from "../utils/finance";
import { TRANSLATIONS } from "../utils/i18n";

export type AppTab = "home" | "parties" | "analytics" | "history";

interface BottomNavProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  language: Language;
  pendingCount?: number;
}

export function BottomNav({
  activeTab,
  onChangeTab,
  language,
  pendingCount = 0,
}: BottomNavProps) {
  const t = TRANSLATIONS[language];

  const items: Array<{ id: AppTab; label: string; icon: typeof Home }> = [
    { id: "home", label: t.navHome, icon: Home },
    { id: "parties", label: t.navParties, icon: Users },
    { id: "analytics", label: t.navAnalytics, icon: BarChart3 },
    { id: "history", label: t.navHistory, icon: Clock },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="glass-nav fixed bottom-0 left-0 right-0 z-40 pb-safe"
    >
      <div className="mx-auto grid h-16 max-w-5xl grid-cols-4 items-center px-1 sm:px-6">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const showBadge = item.id === "parties" && pendingCount > 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`relative mx-auto flex min-h-[48px] w-full max-w-[140px] flex-col items-center justify-center gap-1 rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap ${
                isActive
                  ? "text-amber-400"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-1 h-0.5 w-8 rounded-full bg-amber-400"
                />
              )}
              <span className="relative inline-flex">
                <Icon
                  className="h-5 w-5"
                  strokeWidth={isActive ? 2.4 : 1.9}
                />
                {showBadge && (
                  <span
                    aria-label={`${pendingCount} pending`}
                    className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 text-[9px] font-bold text-[#140E08] tabular-nums"
                  >
                    {pendingCount > 9 ? "9+" : pendingCount}
                  </span>
                )}
              </span>
              <span className="text-[11px] font-medium leading-none tracking-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
