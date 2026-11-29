import React from 'react';
import { HeroPromotionTier } from '../types/game';
import {
  PROMOTION_TIER_ORDER,
  PromotionCrestKind,
  getPromotionTierVisualMeta,
} from '../utils/tacticalGuideHelpers';

interface CrestIconProps {
  kind: PromotionCrestKind;
  color: string;
  accentColor: string;
  size?: number;
  animated?: boolean;
}

export const PromotionCrestIcon: React.FC<CrestIconProps> = ({
  kind,
  color,
  accentColor,
  size = 18,
  animated = false,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${animated ? 'anim-promo-crest' : ''}`}
    >
      {kind === 'IRON' && (
        <>
          <polygon
            points="12,2.5 20,6.5 20,14.5 12,21.5 4,14.5 4,6.5"
            fill="#221D18"
            stroke={color}
            strokeWidth="1.6"
          />
          <polygon
            points="12,6 16.5,8.6 16.5,14 12,17.8 7.5,14 7.5,8.6"
            fill={color}
            fillOpacity="0.2"
            stroke={accentColor}
            strokeWidth="1"
          />
          <circle cx="12" cy="11.8" r="2" fill={color} />
        </>
      )}

      {kind === 'COBALT' && (
        <>
          <path
            d="M12 2L19.5 6.5V14L12 22L4.5 14V6.5L12 2Z"
            fill="#13253B"
            stroke={color}
            strokeWidth="1.7"
          />
          <path
            d="M12 5.2L15.2 11.2L12 17.5L8.8 11.2L12 5.2Z"
            fill={color}
            fillOpacity="0.45"
            stroke={accentColor}
            strokeWidth="1.1"
          />
          <circle cx="12" cy="11.2" r="1.4" fill={accentColor} />
        </>
      )}

      {kind === 'AMETHYST' && (
        <>
          <path
            d="M12 1.8L20.5 7.2L18 17.2L12 22.2L6 17.2L3.5 7.2L12 1.8Z"
            fill="#231438"
            stroke={color}
            strokeWidth="1.7"
          />
          <polygon
            points="12,5 16.8,11.5 12,18 7.2,11.5"
            fill={color}
            fillOpacity="0.42"
            stroke={accentColor}
            strokeWidth="1.2"
          />
          <path d="M5 7L8 9.2M19 7L16 9.2" stroke={accentColor} strokeWidth="1.2" strokeLinecap="round" />
        </>
      )}

      {kind === 'GOLD' && (
        <>
          <circle cx="12" cy="12" r="9.5" fill="#2B1F0B" stroke={color} strokeWidth="1.6" />
          <path
            d="M12 3.2L14.2 8.2L19.6 8.8L15.5 12.4L16.7 17.8L12 15L7.3 17.8L8.5 12.4L4.4 8.8L9.8 8.2L12 3.2Z"
            fill={color}
            fillOpacity="0.82"
            stroke={accentColor}
            strokeWidth="1"
          />
          <circle cx="12" cy="11.5" r="2.1" fill={accentColor} />
        </>
      )}

      {kind === 'RADIANT' && (
        <>
          <circle cx="12" cy="12" r="9.8" fill="#321B08" stroke={color} strokeWidth="1.6" strokeDasharray="3 1.5" />
          <path
            d="M12 2L14.6 7.8L21 8.6L16.2 13L17.5 19.4L12 16.2L6.5 19.4L7.8 13L3 8.6L9.4 7.8L12 2Z"
            fill={color}
            stroke={accentColor}
            strokeWidth="1.1"
          />
          <circle cx="12" cy="11.6" r="2.5" fill="#FFF4C2" />
        </>
      )}

      {kind === 'SUPREME' && (
        <>
          <path
            d="M3.5 16.5L5.2 7.5L9.5 11L12 4L14.5 11L18.8 7.5L20.5 16.5H3.5Z"
            fill={color}
            fillOpacity="0.85"
            stroke={accentColor}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <rect x="4.5" y="17.5" width="15" height="2.8" rx="1.2" fill={accentColor} />
          <circle cx="12" cy="12.5" r="1.9" fill="#FFF7D6" />
          <circle cx="7" cy="13.8" r="1" fill="#FFF7D6" />
          <circle cx="17" cy="13.8" r="1" fill="#FFF7D6" />
        </>
      )}
    </svg>
  );
};

interface StarPipProps {
  lit: boolean;
  color: string;
  accentColor: string;
  size?: number;
  delayMs?: number;
  animate?: boolean;
}

const PromotionStarPip: React.FC<StarPipProps> = ({
  lit,
  color,
  accentColor,
  size = 11,
  delayMs = 0,
  animate = true,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    aria-hidden="true"
    className={`shrink-0 ${lit && animate ? 'anim-promo-star' : ''}`}
    style={
      lit
        ? {
            animationDelay: `${delayMs}ms`,
            filter: `drop-shadow(0 0 4px ${color})`,
          }
        : undefined
    }
  >
    <polygon
      points="10,1.5 12.6,6.8 18.5,7.6 14.2,11.7 15.2,17.5 10,14.7 4.8,17.5 5.8,11.7 1.5,7.6 7.4,6.8"
      fill={lit ? accentColor : '#1E1812'}
      stroke={lit ? color : '#544535'}
      strokeWidth="1.4"
      strokeLinejoin="round"
      opacity={lit ? 1 : 0.65}
    />
  </svg>
);

interface PromotionTierBadgeProps {
  tier: HeroPromotionTier;
  variant?: 'compact' | 'showcase' | 'ladder';
  justPromoted?: boolean;
  canPromote?: boolean;
  compact?: boolean;
  className?: string;
}

export const PromotionTierBadge: React.FC<PromotionTierBadgeProps> = ({
  tier,
  variant = 'showcase',
  justPromoted = false,
  canPromote = false,
  compact = false,
  className = '',
}) => {
  const meta = getPromotionTierVisualMeta(tier);

  if (variant === 'compact') {
    return (
      <span
        data-testid={`hero-list-tier-${tier}`}
        title={`${meta.label} (${meta.rankTitle}) · 능력치 ×${meta.statMult.toFixed(2)}`}
        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border bg-gradient-to-r ${meta.bgGradient} shrink-0 ${className}`}
        style={{ borderColor: `${meta.borderColor}99` }}
      >
        <PromotionCrestIcon
          kind={meta.crestKind}
          color={meta.color}
          accentColor={meta.accentColor}
          size={compact ? 11 : 13}
          animated={tier >= 3}
        />
        <span
          className="text-[9.5px] font-mono-num font-extrabold leading-none"
          style={{ color: meta.color }}
        >
          {meta.code}
        </span>
        {meta.litStars > 0 && (
          <span className="inline-flex items-center gap-[1px]" aria-hidden="true">
            {Array.from({ length: meta.litStars }).map((_, idx) => (
              <PromotionStarPip
                key={idx}
                lit
                color={meta.color}
                accentColor={meta.accentColor}
                size={compact ? 7 : 8}
                delayMs={idx * 180}
                animate={tier >= 2}
              />
            ))}
          </span>
        )}
      </span>
    );
  }

  if (variant === 'showcase') {
    return (
      <div
        data-testid="portrait-promotion-badge"
        aria-label={`승급 등급 ${meta.label} (${meta.litStars}/${meta.maxStars}성)`}
        className={`relative overflow-hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border bg-gradient-to-r ${meta.bgGradient} backdrop-blur-md shadow-lg ${
          justPromoted ? 'anim-promo-celebrate' : ''
        } ${className}`}
        style={{
          borderColor: meta.borderColor,
          boxShadow: `0 4px 14px ${meta.glowColor}`,
        }}
      >
        {tier >= 2 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-8 bg-gradient-to-r from-transparent via-white/25 to-transparent anim-promo-sheen"
          />
        )}
        <PromotionCrestIcon
          kind={meta.crestKind}
          color={meta.color}
          accentColor={meta.accentColor}
          size={compact ? 15 : 18}
          animated={tier >= 1}
        />
        <div className="flex flex-col leading-none gap-0.5">
          <div className="flex items-center gap-1">
            <span
              className={`${compact ? 'text-[10px]' : 'text-[11px]'} font-mono-num font-black tracking-tight`}
              style={{ color: meta.color }}
            >
              {meta.label}
            </span>
            {!compact && (
              <span className="text-[9px] font-semibold text-[#EADCC4]/85">
                {meta.rankTitle}
              </span>
            )}
          </div>
          <div className="flex items-center gap-0.5">
            {Array.from({ length: meta.maxStars }).map((_, idx) => (
              <PromotionStarPip
                key={idx}
                lit={idx < meta.litStars}
                color={meta.color}
                accentColor={meta.accentColor}
                size={compact ? 8 : 10}
                delayMs={idx * 160}
                animate={idx < meta.litStars}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // variant === 'ladder'
  const nextMeta = tier < 5 ? getPromotionTierVisualMeta((tier + 1) as HeroPromotionTier) : null;

  return (
    <div
      data-testid="promotion-tier-ladder"
      className={`relative overflow-hidden rounded-md border bg-gradient-to-r ${meta.bgGradient} ${
        compact ? 'p-1.5 space-y-1' : 'p-2 space-y-1.5'
      } ${justPromoted ? 'anim-promo-celebrate' : ''} ${className}`}
      style={{
        borderColor: `${meta.borderColor}CC`,
        boxShadow: `inset 0 0 14px ${meta.glowColor}`,
      }}
    >
      {tier >= 2 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-12 bg-gradient-to-r from-transparent via-white/15 to-transparent anim-promo-sheen"
        />
      )}

      {/* Top Row: Current Crest + 5 Animated Stars + Stat Benefits */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <PromotionCrestIcon
            kind={meta.crestKind}
            color={meta.color}
            accentColor={meta.accentColor}
            size={compact ? 18 : 22}
            animated
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className={`${compact ? 'text-[11px]' : 'text-xs'} font-mono-num font-black`}
                style={{ color: meta.color }}
              >
                {meta.label}
              </span>
              <span className="text-[10.5px] font-bold text-[#F5ECD9]">{meta.rankTitle}</span>
              <div className="flex items-center gap-0.5 ml-0.5">
                {Array.from({ length: meta.maxStars }).map((_, idx) => (
                  <PromotionStarPip
                    key={idx}
                    lit={idx < meta.litStars}
                    color={meta.color}
                    accentColor={meta.accentColor}
                    size={compact ? 9 : 11}
                    delayMs={idx * 160}
                    animate={idx < meta.litStars}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono-num">
          <span className="px-1.5 py-0.5 rounded bg-black/35 border border-white/10 text-[#F5D689]">
            성장 ×{meta.statMult.toFixed(2)}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-black/35 border border-white/10 text-[#75D488]">
            상한 +{meta.attrCapBonus}
          </span>
          {meta.critBonus > 0 && (
            <span className="px-1.5 py-0.5 rounded bg-black/35 border border-white/10 text-[#FF9B71]">
              치명 +{meta.critBonus}%
            </span>
          )}
        </div>
      </div>

      {/* 6-Stage Progression Rail (C -> B -> A -> S -> S★ -> S★★) */}
      <div className="relative z-10 grid grid-cols-6 gap-1 pt-0.5">
        {PROMOTION_TIER_ORDER.map((stepTier) => {
          const step = getPromotionTierVisualMeta(stepTier);
          const isCurrent = stepTier === tier;
          const isReached = stepTier <= tier;
          const isNextTarget = nextMeta?.tier === stepTier;

          return (
            <div
              key={stepTier}
              title={`${step.label} (${step.rankTitle}) · 성장 ×${step.statMult.toFixed(2)} · 상한 +${step.attrCapBonus}`}
              className={`relative flex items-center justify-center gap-1 py-0.5 px-1 rounded border text-[9.5px] font-mono-num font-bold transition-all ${
                isCurrent
                  ? 'bg-black/55 ring-1 shadow-sm'
                  : isReached
                  ? 'bg-black/35 opacity-90'
                  : isNextTarget && canPromote
                  ? 'bg-[#292014] border-dashed animate-pulse'
                  : 'bg-[#120E0A]/75 border-[#3A2D21] opacity-55'
              }`}
              style={
                isCurrent
                  ? {
                      borderColor: step.color,
                      color: step.color,
                      boxShadow: `0 0 8px ${step.glowColor}`,
                    }
                  : isReached
                  ? { borderColor: `${step.color}66`, color: step.color }
                  : isNextTarget && canPromote
                  ? { borderColor: step.color, color: step.color }
                  : { color: '#7A6C5C' }
              }
            >
              <PromotionCrestIcon
                kind={step.crestKind}
                color={isReached || (isNextTarget && canPromote) ? step.color : '#685B4D'}
                accentColor={isReached ? step.accentColor : '#685B4D'}
                size={10}
                animated={isCurrent}
              />
              <span>{step.code}</span>
            </div>
          );
        })}
      </div>

      {nextMeta && (
        <div className="relative z-10 flex items-center justify-between text-[10px] text-[#CBBAA0]">
          <span>
            다음 승급 <strong style={{ color: nextMeta.color }}>{nextMeta.label}</strong>: 성장 ×
            {nextMeta.statMult.toFixed(2)} · 상한 +{nextMeta.attrCapBonus}
            {nextMeta.critBonus > meta.critBonus ? ` · 치명 +${nextMeta.critBonus}%` : ''}
          </span>
          {!meta.unlocksTraitAwakening && (
            <span className="text-[#63B3ED] font-semibold">B등급 시 추가 특징 각성 해금</span>
          )}
          {meta.tier === 3 && (
            <span className="text-[#F5B041] font-semibold">S★ 시 언월진 치명상한 55% 해금</span>
          )}
        </div>
      )}
    </div>
  );
};
