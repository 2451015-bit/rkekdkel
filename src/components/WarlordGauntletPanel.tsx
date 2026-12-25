import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Flame, Lock, Play, Shield, Swords, Trophy } from 'lucide-react';
import { MissionDef } from '../types/game';
import {
  WARLORD_GAUNTLET_CAMPAIGNS,
  WarlordGauntletCampaignDef,
  WarlordGauntletProgressState,
  buildWarlordGauntletMission,
  loadWarlordGauntletProgress,
  saveWarlordGauntletProgress,
} from '../data/warlordGauntletData';

interface WarlordGauntletPanelProps {
  avgPartyLv: number;
  onStartBattle: (mission: MissionDef) => void;
  onClaimGrandReward?: (campaign: WarlordGauntletCampaignDef) => void;
}

export const WarlordGauntletPanel: React.FC<WarlordGauntletPanelProps> = React.memo(({
  avgPartyLv,
  onStartBattle,
  onClaimGrandReward,
}) => {
  const [progress, setProgress] = useState<WarlordGauntletProgressState>(() =>
    loadWarlordGauntletProgress()
  );
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>(
    WARLORD_GAUNTLET_CAMPAIGNS[0].id
  );
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const syncProgress = () => setProgress(loadWarlordGauntletProgress());
    syncProgress();
    window.addEventListener('focus', syncProgress);
    window.addEventListener('storage', syncProgress);
    return () => {
      window.removeEventListener('focus', syncProgress);
      window.removeEventListener('storage', syncProgress);
    };
  }, [avgPartyLv]);

  const selectedCampaign = useMemo(
    () =>
      WARLORD_GAUNTLET_CAMPAIGNS.find((c) => c.id === selectedCampaignId) ??
      WARLORD_GAUNTLET_CAMPAIGNS[0],
    [selectedCampaignId]
  );

  const clearedCount = progress.clearedWaves[selectedCampaign.id] ?? 0;
  const isGrandClaimed = progress.claimedGrandRewards.includes(selectedCampaign.id);
  const totalWavesAll = useMemo(
    () => WARLORD_GAUNTLET_CAMPAIGNS.reduce((sum, c) => sum + c.waves.length, 0),
    []
  );
  const totalClearedAll = useMemo(
    () =>
      WARLORD_GAUNTLET_CAMPAIGNS.reduce(
        (sum, c) => sum + Math.min(c.waves.length, progress.clearedWaves[c.id] ?? 0),
        0
      ),
    [progress.clearedWaves]
  );

  const handleLaunchWave = (waveIndex: number) => {
    const wave = selectedCampaign.waves[waveIndex];
    if (!wave) return;
    const mission = buildWarlordGauntletMission(selectedCampaign, wave, avgPartyLv);
    onStartBattle(mission);
  };

  const handleClaimGrand = () => {
    if (clearedCount < selectedCampaign.waves.length || isGrandClaimed) return;
    const next: WarlordGauntletProgressState = {
      ...progress,
      claimedGrandRewards: [...progress.claimedGrandRewards, selectedCampaign.id],
    };
    setProgress(next);
    saveWarlordGauntletProgress(next);
    onClaimGrandReward?.(selectedCampaign);
    setNotice(`${selectedCampaign.title} 최종 제패 보상을 수령했습니다! (${selectedCampaign.grandRewardLabel})`);
  };

  return (
    <div data-testid="warlord-gauntlet-panel" className="space-y-3">
      {/* Compact Header Banner */}
      <div className="rounded-xl border border-[#6E5332] bg-gradient-to-r from-[#241612] via-[#1C1410] to-[#16100C] p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Flame className="w-4 h-4 text-[#F97316] shrink-0" />
            <h2 className="text-sm sm:text-base font-black text-[#FFF2D4] tracking-tight">
              군웅 쟁패전 · {WARLORD_GAUNTLET_CAMPAIGNS.length}대 연환 토벌
            </h2>
            <span className="px-2 py-0.5 rounded bg-[#2E1E14] border border-[#8E6A3D]/60 text-[10px] font-bold text-[#F5C469]">
              연무장 별개 특수전장
            </span>
          </div>
          <p className="mt-1 text-xs text-[#CDB99C]">
            시대별 3~5연속 교전을 돌파해 세력 인장을 완성하고 최종 제패 보상을 획득하세요. (아군 모집 장수 중복 제외 규칙 미적용)
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 font-mono-num text-xs">
          <span className="px-2.5 py-1 rounded-lg bg-[#120E0B] border border-[#5A4228] text-[#E8D5B3] font-bold">
            총 돌파 {totalClearedAll} / {totalWavesAll}
          </span>
        </div>
      </div>

      {notice && (
        <div className="rounded-lg border border-[#4CA97E]/60 bg-[#12261C] px-3 py-2 text-xs text-[#9CF0C4] flex items-center justify-between gap-2">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[#6FD3A4] hover:text-white cursor-pointer shrink-0"
          >
            닫기
          </button>
        </div>
      )}

      {/* Campaign Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {WARLORD_GAUNTLET_CAMPAIGNS.map((camp) => {
          const active = camp.id === selectedCampaign.id;
          const campCleared = Math.min(camp.waves.length, progress.clearedWaves[camp.id] ?? 0);
          const campDone = campCleared >= camp.waves.length;
          return (
            <button
              key={camp.id}
              type="button"
              data-testid={`wg-camp-${camp.id}`}
              onClick={() => setSelectedCampaignId(camp.id)}
              className={`text-left rounded-xl border p-2.5 transition-colors cursor-pointer ${
                active
                  ? 'border-[#5EEAD4] bg-[#1C2424]'
                  : 'border-[#4D3A26] bg-[#18120D] hover:border-[#8E6A3D]'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className="text-[10px] font-black px-1.5 py-0.5 rounded bg-black/40"
                  style={{ color: camp.accentHex }}
                >
                  {camp.badgeText}
                </span>
                <span className="font-mono-num text-[10px] text-[#C8B59B]">
                  {campCleared}/{camp.waves.length}
                </span>
              </div>
              <div className="mt-1.5 text-xs font-extrabold text-[#FFF0D2] truncate">
                {camp.title}
              </div>
              <div className="mt-0.5 text-[10px] text-[#A89578] truncate">
                {camp.eraLabel} · 권장 Lv.{camp.recommendedLevel}
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-black/50 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(campCleared / camp.waves.length) * 100}%`,
                    backgroundColor: campDone ? '#4CA97E' : camp.accentHex,
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Campaign 3-Wave Progression */}
      <div className="rounded-xl border border-[#5D462E] bg-[#16110D] p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3E2F20] pb-2.5">
          <div>
            <div className="text-sm font-black text-[#FFF2D4] flex items-center gap-2">
              <Swords className="w-4 h-4" style={{ color: selectedCampaign.accentHex }} />
              <span>{selectedCampaign.title}</span>
            </div>
            <p className="text-xs text-[#BDA98C] mt-0.5">{selectedCampaign.summary}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-[#9CE7C1] bg-[#102018] border border-[#3B7356] px-2.5 py-1 rounded-lg">
              제패 보상: {selectedCampaign.grandRewardLabel}
            </span>
            <button
              type="button"
              disabled={clearedCount < selectedCampaign.waves.length || isGrandClaimed}
              onClick={handleClaimGrand}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                isGrandClaimed
                  ? 'bg-[#1D2B22] border border-[#3D6E52] text-[#7BD9A8] cursor-default'
                  : clearedCount >= selectedCampaign.waves.length
                  ? 'bg-[#2C7A57] hover:bg-[#369168] text-white'
                  : 'bg-[#241D17] border border-[#493A2B] text-[#7B6B58] cursor-not-allowed'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>
                {isGrandClaimed
                  ? '수령 완료'
                  : clearedCount >= selectedCampaign.waves.length
                  ? '제패 보상 수령'
                  : `${clearedCount}/${selectedCampaign.waves.length} 진행중`}
              </span>
            </button>
          </div>
        </div>

        <div
          className={`grid grid-cols-1 gap-3 ${
            selectedCampaign.waves.length >= 5
              ? 'md:grid-cols-3 xl:grid-cols-5'
              : selectedCampaign.waves.length === 4
              ? 'md:grid-cols-2 xl:grid-cols-4'
              : 'md:grid-cols-3'
          }`}
        >
          {selectedCampaign.waves.map((wave) => {
            const isCleared = clearedCount > wave.waveIndex;
            const isUnlocked = wave.waveIndex <= clearedCount;
            return (
              <div
                key={wave.waveIndex}
                className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 ${
                  isCleared
                    ? 'border-[#4CA97E]/70 bg-[#122019]'
                    : isUnlocked
                    ? 'border-[#5EEAD4]/60 bg-[#182020]'
                    : 'border-[#3E3125] bg-[#120E0B] opacity-75'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-black text-[#E8D5B3]">
                      {wave.stageTitle}
                    </span>
                    {isCleared ? (
                      <CheckCircle2 className="w-4 h-4 text-[#5ED098] shrink-0" />
                    ) : !isUnlocked ? (
                      <Lock className="w-3.5 h-3.5 text-[#8A7760] shrink-0" />
                    ) : (
                      <Shield className="w-4 h-4 text-[#5EEAD4] shrink-0" />
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1 text-[10px]">
                    <span className="px-1.5 py-0.5 rounded bg-black/40 border border-[#5D462E] text-[#F5D08A] font-bold">
                      {wave.ruleLabel}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-black/40 border border-[#493725] text-[#CBB89D]">
                      {wave.terrainFocus} · {wave.weather}
                    </span>
                  </div>

                  <p className="text-[11px] text-[#B8A589] leading-relaxed">{wave.ruleDesc}</p>

                  <div className="space-y-1">
                    {wave.enemies.map((en, i) => (
                      <div
                        key={`${en.enemyTemplateId}-${i}`}
                        className="flex items-center justify-between text-[11px] px-2 py-1 rounded bg-black/30 border border-white/5"
                      >
                        <span className={en.isBoss ? 'font-black text-[#FF9E8A]' : 'text-[#EADBC1]'}>
                          {en.isBoss ? '★ ' : ''}{en.name}
                        </span>
                        <span className="text-[10px] text-[#9E8B70]">
                          {en.roleTag} · Lv.{Math.max(1, Math.max(selectedCampaign.recommendedLevel, Math.round(avgPartyLv)) + en.levelOffset)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 pt-1 border-t border-white/10">
                  <div className="flex items-center gap-1.5 text-[10px] text-[#9CE7C1] font-mono-num">
                    <Award className="w-3 h-3 shrink-0" />
                    <span>
                      은화 {wave.rewardGold.toLocaleString()} · 증표 +{wave.rewardTokens} · 위명 +{wave.rewardFame}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={!isUnlocked}
                      data-testid={`wg-launch-${selectedCampaign.id}-w${wave.waveIndex}`}
                      onClick={() => handleLaunchWave(wave.waveIndex)}
                      className={`flex-1 py-2 px-3 rounded-lg text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                        isUnlocked
                          ? 'bg-[#1D7A72] hover:bg-[#23948A] text-white'
                          : 'bg-[#211A14] text-[#6E5F4E] cursor-not-allowed'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{isCleared ? '재도전' : isUnlocked ? '연전 출정' : '잠김'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});
