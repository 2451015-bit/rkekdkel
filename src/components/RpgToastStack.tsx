import React from 'react';
import { AlertTriangle, Award, CheckCircle2, Info, X } from 'lucide-react';

export type RpgToastTone = 'info' | 'success' | 'warning' | 'loot';

export interface RpgToastItem {
  id: string;
  message: string;
  tone?: RpgToastTone;
  durationMs?: number;
}

interface RpgToastStackProps {
  toasts: RpgToastItem[];
  onDismiss: (id: string) => void;
}

const TONE_META: Record<
  RpgToastTone,
  { border: string; bg: string; text: string; bar: string; icon: React.ReactNode; label: string }
> = {
  info: {
    border: 'border-[#5B4B36]',
    bg: 'bg-[#1A1510]/95',
    text: 'text-[#F3E8D2]',
    bar: 'bg-[#94A3B8]',
    icon: <Info className="w-4 h-4 text-[#93C5FD] shrink-0" />,
    label: '안내',
  },
  success: {
    border: 'border-[#3C7A5D]',
    bg: 'bg-[#121D18]/95',
    text: 'text-[#DCFCE7]',
    bar: 'bg-[#34D399]',
    icon: <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0" />,
    label: '완료',
  },
  warning: {
    border: 'border-[#9A6324]',
    bg: 'bg-[#21170E]/95',
    text: 'text-[#FEF3C7]',
    bar: 'bg-[#F59E0B]',
    icon: <AlertTriangle className="w-4 h-4 text-[#FBBF24] shrink-0" />,
    label: '주의',
  },
  loot: {
    border: 'border-[#B68934]',
    bg: 'bg-[#22190F]/95',
    text: 'text-[#FFF4D2]',
    bar: 'bg-[#F5C469]',
    icon: <Award className="w-4 h-4 text-[#F5C469] shrink-0" />,
    label: '성과',
  },
};

export const RpgToastStack: React.FC<RpgToastStackProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-16 md:bottom-5 right-3 sm:right-5 z-[120] flex flex-col gap-2 w-[min(92vw,340px)]"
    >
      {toasts.map((t) => {
        const meta = TONE_META[t.tone ?? 'info'];
        const dur = t.durationMs ?? 3200;
        return (
          <div
            key={t.id}
            role="status"
            className={`anim-rpg-toast pointer-events-auto relative overflow-hidden rounded-lg border ${meta.border} ${meta.bg} px-3.5 py-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.55)]`}
          >
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5">{meta.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="text-[10.5px] font-semibold text-[#C8B99F] tracking-wide">
                  {meta.label}
                </div>
                <p className={`text-xs font-medium leading-snug ${meta.text} break-words`}>
                  {t.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDismiss(t.id)}
                aria-label="알림 닫기"
                className="p-0.5 text-[#9C8D76] hover:text-[#F5E6C8] transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div
              className={`anim-rpg-toast-bar absolute bottom-0 left-0 right-0 h-[2px] ${meta.bar}`}
              style={{ animationDuration: `${dur}ms` }}
            />
          </div>
        );
      })}
    </div>
  );
};
