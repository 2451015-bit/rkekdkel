import React, { useState } from 'react';
import { ScrollText, X } from 'lucide-react';
import { IMPERIAL_EVENT_DEFS } from '../data/strategyExpansionData';

interface ImperialEventModalProps {
  day: number;
  gold: number;
  eventId: string;
  compact?: boolean;
  onResolve: (eventId: string, choice: 'A' | 'B') => { ok: boolean; message: string };
  onClose: () => void;
}

export const ImperialEventModal: React.FC<ImperialEventModalProps> = ({
  day,
  gold,
  eventId,
  compact = false,
  onResolve,
  onClose,
}) => {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const def = IMPERIAL_EVENT_DEFS.find((e) => e.id === eventId) ?? IMPERIAL_EVENT_DEFS[0];

  const handleChoose = (choice: 'A' | 'B') => {
    const res = onResolve(def.id, choice);
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    onClose();
  };

  const canAffordA = gold >= (def.optionA.costGold ?? 0);
  const canAffordB = gold >= (def.optionB.costGold ?? 0);

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/80 ${
        compact ? 'p-2' : 'p-4'
      }`}
    >
      <div
        data-testid="imperial-event-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-xl bg-[#18130E] border-2 border-[#A68148] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#4C3926] bg-gradient-to-r from-[#271C13] via-[#342519] to-[#271C13]">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-[#E5BC66]">
              제 {day}일차 천하 동향 · {def.categoryLabel}
            </div>
            <h2 className="text-base font-bold text-[#FAF0DC] flex items-center gap-1.5 truncate mt-0.5">
              <ScrollText className="w-4 h-4 text-[#F2C15A] shrink-0" />
              <span>{def.title}</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#B7A68F] hover:text-white hover:bg-[#2A2017] cursor-pointer shrink-0"
            aria-label="나중에 결단"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <p className="text-sm leading-relaxed text-[#E3D7C3]">{def.description}</p>

          {errorMsg && (
            <div className="rounded-lg border border-[#E05A47]/70 bg-[#2C1513] px-3 py-2 text-xs font-semibold text-[#FFB2A8]">
              {errorMsg}
            </div>
          )}

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={!canAffordA}
              onClick={() => handleChoose('A')}
              className={`w-full text-left rounded-xl border p-3.5 transition-colors ${
                canAffordA
                  ? 'border-[#8D6C3E] bg-[#211911] hover:border-[#F2C15A] hover:bg-[#2A2015] cursor-pointer'
                  : 'border-[#33271D] bg-[#14100C] opacity-55 cursor-not-allowed'
              }`}
            >
              <div className="text-sm font-bold text-[#FFF2D6]">1. {def.optionA.label}</div>
              <div className="text-xs font-semibold text-[#5ED098] mt-1">
                효과: {def.optionA.summary}
              </div>
            </button>

            <button
              type="button"
              disabled={!canAffordB}
              onClick={() => handleChoose('B')}
              className={`w-full text-left rounded-xl border p-3.5 transition-colors ${
                canAffordB
                  ? 'border-[#6E5333] bg-[#1A1510] hover:border-[#D4A853] hover:bg-[#241C14] cursor-pointer'
                  : 'border-[#33271D] bg-[#14100C] opacity-55 cursor-not-allowed'
              }`}
            >
              <div className="text-sm font-bold text-[#FAF0DC]">2. {def.optionB.label}</div>
              <div className="text-xs font-semibold text-[#6BB5F5] mt-1">
                효과: {def.optionB.summary}
              </div>
            </button>
          </div>

          <div className="text-right text-[11px] text-[#9E8E78]">
            보유 은화: <strong className="font-mono-num text-[#F2C15A]">{gold.toLocaleString()}</strong> · 창을 닫아도 상단 [군주 결단]에서 다시 열 수 있습니다.
          </div>
        </div>
      </div>
    </div>
  );
};
