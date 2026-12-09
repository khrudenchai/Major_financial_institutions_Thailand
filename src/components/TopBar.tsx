import { Volume2, VolumeX } from 'lucide-react';

interface TopBarProps {
  stageLabel: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function TopBar({ stageLabel, soundEnabled, onToggleSound }: TopBarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 border-b border-black/[0.07] bg-[#F5F5F7]/85 backdrop-blur-xl safe-top-bar">
      <div className="mx-auto flex h-12 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Zone 1: Brand Title (Single line) */}
        <span className="font-display text-sm font-semibold tracking-tight text-[#1D1D1F] whitespace-nowrap shrink-0 sm:text-base">
          ส22103 · สถาบันการเงิน
        </span>

        {/* Zone 2: Quiet unboxed current stage label */}
        <span className="hidden truncate text-xs font-medium text-[#6E6E73] sm:block">
          {stageLabel}
        </span>

        {/* Zone 3: Top-right compact Speaker Toggle Icon (44x44 touch target) */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'ปิดเสียงระบบและเสียงอ่าน' : 'เปิดเสียงระบบและเสียงอ่าน'}
            title={soundEnabled ? 'ปิดเสียง' : 'เปิดเสียง'}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#1D1D1F] transition-colors duration-150 hover:bg-black/[0.06] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3]"
          >
            {soundEnabled ? (
              <Volume2 className="h-5 w-5 text-[#0071E3]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-5 w-5 text-[#86868B]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
