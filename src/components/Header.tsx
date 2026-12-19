import { Settings, Volume2, VolumeX } from "lucide-react";
import type { Language } from "../utils/finance";
import { TRANSLATIONS } from "../utils/i18n";
import { BrandLogo } from "./BrandLogo";

interface HeaderProps {
  language: Language;
  voiceMuted: boolean;
  onToggleMute: () => void;
  onToggleLanguage: () => void;
  onOpenSettings: () => void;
}

export function Header({
  language,
  voiceMuted,
  onToggleMute,
  onToggleLanguage,
  onOpenSettings,
}: HeaderProps) {
  const t = TRANSLATIONS[language];

  return (
    <header className="glass-header fixed inset-x-0 top-0 z-30 w-full pt-[env(safe-area-inset-top,0px)]">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand mark & single-line wordmark */}
        <div className="flex items-center gap-2.5 shrink-0">
          <BrandLogo
            size={36}
            title={t.appName}
            className="drop-shadow-[0_2px_10px_rgba(245,158,11,0.22)]"
          />
          <span className="text-base sm:text-lg font-bold tracking-tight text-[#F7F3ED] whitespace-nowrap">
            {t.appName}
          </span>
        </div>

        {/* Action controls: Mute, Language, Settings */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={voiceMuted ? t.speakerUnmute : t.speakerMute}
            aria-pressed={voiceMuted}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-stone-300 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            {voiceMuted ? (
              <VolumeX className="h-5 w-5 text-amber-300/80" />
            ) : (
              <Volume2 className="h-5 w-5" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={language === "en" ? "Switch language to Urdu" : "Switch language to English"}
            className="flex min-h-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] px-3 text-xs sm:text-sm font-medium text-[#F4F1EC] transition-colors hover:bg-white/[0.11] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0"
          >
            {language === "en" ? "اردو" : "English"}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t.openSettings}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-stone-300 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
