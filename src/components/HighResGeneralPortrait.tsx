import React, { useMemo, useState } from 'react';

export interface HighResGeneralPortraitProps {
  /** Hero/enemy template id used to look up /assets/portraits/{heroId}.webp and seed fallback SVG */
  heroId: string;
  /** Display name for alt text */
  name: string;
  /** Faction colors for fallback SVG armor/trim/backdrop */
  team: 'ALLY' | 'ENEMY';
  /** Boss/commander gets ornate gold crest and crimson plume */
  isBoss?: boolean;
  /** Existing portrait URL (from assets bundle) used if /assets/portraits/{heroId}.webp is absent */
  portraitUrl?: string;
  /** Optional className applied to outer wrapper or img */
  className?: string;
  /** Optional inline style applied to rendered img (e.g. object-position) */
  imgStyle?: React.CSSProperties;
}

function hashSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * High-resolution smooth general portrait component:
 * 1. Prefers `/assets/portraits/{heroId}.webp`
 * 2. Falls back to existing bundled `portraitUrl`
 * 3. Falls back to a smooth 256×256 multi-layer gradient SVG portrait
 * Strictly avoids `image-rendering: pixelated` or `imageSmoothingEnabled = false`.
 */
export const HighResGeneralPortrait: React.FC<HighResGeneralPortraitProps> = React.memo(({
  heroId,
  name,
  team,
  isBoss = false,
  portraitUrl,
  className = 'w-full h-full object-cover',
  imgStyle,
}) => {
  // 0 = try /assets/portraits/{heroId}.webp, 1 = try portraitUrl, 2 = render 256×256 SVG
  const cleanId = heroId.trim().replace(/[^a-zA-Z0-9_-]/g, '');
  const externalUrl = cleanId ? `/assets/portraits/${cleanId}.webp` : '';
  const [stage, setStage] = useState<0 | 1 | 2>(() => {
    if (externalUrl) return 0;
    if (portraitUrl) return 1;
    return 2;
  });

  // Reset stage when target hero changes
  const activeKey = `${cleanId}|${portraitUrl ?? ''}`;
  const [lastKey, setLastKey] = useState(activeKey);
  if (lastKey !== activeKey) {
    setLastKey(activeKey);
    const nextStage: 0 | 1 | 2 = externalUrl ? 0 : portraitUrl ? 1 : 2;
    setStage(nextStage);
  }

  const traits = useMemo(() => {
    const seed = hashSeed(`${cleanId || name}_${team}`);
    const skinTones = [
      { hi: '#F2C9A4', mid: '#D49E74', lo: '#9E6B47', deep: '#6E452C' },
      { hi: '#ECC09B', mid: '#CA9368', lo: '#94613F', deep: '#663E26' },
      { hi: '#F5D2B1', mid: '#D9A77F', lo: '#A3704D', deep: '#71492F' },
      { hi: '#E4B28C', mid: '#C0865E', lo: '#8B5736', deep: '#5D3620' },
    ];
    const hairColors = ['#181415', '#231A17', '#1C1C22', '#2E221B', '#3E3A38'];
    const beardStyles: Array<'FULL' | 'MUSTACHE' | 'GOATEE' | 'CLEAN'> = [
      'FULL',
      'MUSTACHE',
      'GOATEE',
      'CLEAN',
    ];
    const helmStyles: Array<'WARLORD' | 'TOPKNOT' | 'BAND'> = ['WARLORD', 'TOPKNOT', 'BAND'];

    const isAlly = team === 'ALLY';
    return {
      skin: skinTones[seed % skinTones.length],
      hair: hairColors[(seed >>> 3) % hairColors.length],
      beard: beardStyles[(seed >>> 6) % beardStyles.length],
      helm: isBoss ? 'WARLORD' : helmStyles[(seed >>> 9) % helmStyles.length],
      browTilt: ((seed >>> 12) % 3) - 1, // -1 fierce, 0 calm, 1 stern
      jawWidth: 46 + ((seed >>> 15) % 8),
      isAlly,
      uid: `hp_${(seed >>> 0).toString(36)}`,
      armorHi: isAlly ? '#6E98D4' : '#B84B3E',
      armorMid: isAlly ? '#284A7E' : '#6A231E',
      armorLo: isAlly ? '#14233F' : '#2C0F0E',
      trimHi: isBoss || isAlly ? '#FCE29B' : '#E8B85C',
      trimLo: '#8B6224',
      cloak: isAlly ? '#1D335D' : '#4E1614',
      bgTop: isAlly ? '#3A3228' : '#3C231D',
      bgMid: isAlly ? '#251E17' : '#261411',
      bgEdge: '#0E0A08',
    };
  }, [cleanId, name, team, isBoss]);

  if (stage === 0 && externalUrl) {
    return (
      <img
        src={externalUrl}
        alt={name}
        className={className}
        style={{ imageRendering: 'auto', ...imgStyle }}
        loading="eager"
        decoding="async"
        onError={() => setStage(portraitUrl ? 1 : 2)}
      />
    );
  }

  if (stage === 1 && portraitUrl) {
    return (
      <img
        src={portraitUrl}
        alt={name}
        className={className}
        style={{ imageRendering: 'auto', ...imgStyle }}
        loading="eager"
        decoding="async"
        onError={() => setStage(2)}
      />
    );
  }

  const {
    skin,
    hair,
    beard,
    helm,
    browTilt,
    jawWidth,
    uid,
    armorHi,
    armorMid,
    armorLo,
    trimHi,
    trimLo,
    cloak,
    bgTop,
    bgMid,
    bgEdge,
    isAlly,
  } = traits;

  const browOffset = browTilt * 2.2;
  const jawLeft = 128 - jawWidth;
  const jawRight = 128 + jawWidth;

  return (
    <svg
      viewBox="0 0 256 256"
      role="img"
      aria-label={name}
      className={className}
      style={{ imageRendering: 'auto', display: 'block' }}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id={`${uid}_bg`} cx="44%" cy="32%" r="76%">
          <stop offset="0%" stopColor={bgTop} />
          <stop offset="56%" stopColor={bgMid} />
          <stop offset="100%" stopColor={bgEdge} />
        </radialGradient>
        <radialGradient id={`${uid}_keyLight`} cx="36%" cy="28%" r="54%">
          <stop offset="0%" stopColor={isAlly ? 'rgba(255,226,166,0.22)' : 'rgba(255,190,130,0.22)'} />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
        <linearGradient id={`${uid}_face`} x1="25%" y1="15%" x2="85%" y2="90%">
          <stop offset="0%" stopColor={skin.hi} />
          <stop offset="48%" stopColor={skin.mid} />
          <stop offset="86%" stopColor={skin.lo} />
          <stop offset="100%" stopColor={skin.deep} />
        </linearGradient>
        <linearGradient id={`${uid}_cheekL`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,235,205,0.4)" />
          <stop offset="100%" stopColor="rgba(255,235,205,0)" />
        </linearGradient>
        <linearGradient id={`${uid}_armor`} x1="15%" y1="10%" x2="88%" y2="92%">
          <stop offset="0%" stopColor={armorHi} />
          <stop offset="38%" stopColor={armorMid} />
          <stop offset="100%" stopColor={armorLo} />
        </linearGradient>
        <linearGradient id={`${uid}_gold`} x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor={trimHi} />
          <stop offset="55%" stopColor="#D1A145" />
          <stop offset="100%" stopColor={trimLo} />
        </linearGradient>
        <linearGradient id={`${uid}_steel`} x1="18%" y1="8%" x2="85%" y2="92%">
          <stop offset="0%" stopColor="#D8E0EA" />
          <stop offset="32%" stopColor="#7C8594" />
          <stop offset="72%" stopColor="#3B404C" />
          <stop offset="100%" stopColor="#1D2027" />
        </linearGradient>
        <linearGradient id={`${uid}_neck`} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor={skin.lo} />
          <stop offset="60%" stopColor={skin.deep} />
          <stop offset="100%" stopColor="#382014" />
        </linearGradient>
        <linearGradient id={`${uid}_plume`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={isBoss ? '#F87171' : '#D94336'} />
          <stop offset="100%" stopColor="#6E1411" />
        </linearGradient>
        <radialGradient id={`${uid}_vig`} cx="50%" cy="46%" r="64%">
          <stop offset="55%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.62)" />
        </radialGradient>
      </defs>

      {/* Warm dark painterly backdrop */}
      <rect width="256" height="256" fill={`url(#${uid}_bg)`} />
      <rect width="256" height="256" fill={`url(#${uid}_keyLight)`} />

      {/* Back billowing cloak */}
      <path
        d="M16 256 C24 198, 56 176, 98 172 L158 172 C202 176, 232 200, 240 256 Z"
        fill={cloak}
      />

      {/* Heavy ornate pauldrons & lamellar cuirass */}
      <path
        d="M28 256 C32 208, 60 182, 92 176 L164 176 C198 182, 224 208, 228 256 Z"
        fill={`url(#${uid}_armor)`}
        stroke="#120E0B"
        strokeWidth="2.4"
      />
      {/* Left & right shoulder armor plates */}
      <path
        d="M28 228 C30 194, 58 174, 92 174 C98 190, 96 212, 82 228 C64 232, 42 232, 28 228 Z"
        fill={`url(#${uid}_steel)`}
        stroke={`url(#${uid}_gold)`}
        strokeWidth="3.2"
      />
      <path
        d="M228 228 C226 194, 198 174, 164 174 C158 190, 160 212, 174 228 C192 232, 214 232, 228 228 Z"
        fill={`url(#${uid}_steel)`}
        stroke={`url(#${uid}_gold)`}
        strokeWidth="3.2"
      />
      {/* Inner collar & gilded V-trim */}
      <path
        d="M90 176 L128 222 L166 176"
        fill="none"
        stroke={`url(#${uid}_gold)`}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d="M98 176 L128 208 L158 176"
        fill="#241B16"
        stroke="#120D0A"
        strokeWidth="2"
      />
      {/* Breastplate specular medallion */}
      <circle cx="128" cy="236" r="14" fill={`url(#${uid}_gold)`} stroke="#4C3210" strokeWidth="2" />
      <circle cx="125" cy="232" r="5" fill="rgba(255,250,225,0.6)" />

      {/* Neck with chin shadow */}
      <path d="M104 148 L152 148 L156 190 L100 190 Z" fill={`url(#${uid}_neck)`} />
      <ellipse cx="128" cy="156" rx="28" ry="12" fill="rgba(52,28,16,0.52)" />

      {/* Ears */}
      <ellipse cx={jawLeft + 2} cy="120" rx="8" ry="15" fill={skin.mid} stroke={skin.deep} strokeWidth="1.5" />
      <ellipse cx={jawRight - 2} cy="120" rx="8" ry="15" fill={skin.lo} stroke={skin.deep} strokeWidth="1.5" />

      {/* Back hair locks framing cheeks */}
      <path
        d={`M${jawLeft - 6} 90 C${jawLeft - 14} 130, ${jawLeft - 14} 170, ${jawLeft - 2} 194 L${jawLeft + 10} 190 L${jawLeft + 10} 102 Z`}
        fill={hair}
      />
      <path
        d={`M${jawRight + 6} 90 C${jawRight + 14} 130, ${jawRight + 14} 170, ${jawRight + 2} 194 L${jawRight - 10} 190 L${jawRight - 10} 102 Z`}
        fill={hair}
      />

      {/* Sculpted face contour */}
      <path
        d={`M${jawLeft} 96 C${jawLeft} 66, 94 52, 128 52 C162 52, ${jawRight} 66, ${jawRight} 96 C${jawRight} 128, ${jawRight - 6} 152, 146 164 C138 170, 118 170, 110 164 C${jawLeft + 6} 152, ${jawLeft} 128, ${jawLeft} 96 Z`}
        fill={`url(#${uid}_face)`}
        stroke="rgba(68,38,22,0.42)"
        strokeWidth="1.6"
      />
      {/* Top-left sunlight cheek highlight */}
      <ellipse cx="106" cy="118" rx="18" ry="22" fill={`url(#${uid}_cheekL)`} />
      {/* Subtle brow socket shading */}
      <path d="M90 100 Q106 94 122 103" fill="rgba(70,38,22,0.22)" />
      <path d="M166 100 Q150 94 134 103" fill="rgba(70,38,22,0.28)" />

      {/* Nose bridge, side shadow & tip highlight */}
      <path
        d="M128 104 L128 130 L134 134 C131 138, 125 138, 122 134"
        fill="none"
        stroke="rgba(105,60,36,0.52)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M125 106 L125 129" stroke="rgba(255,236,214,0.45)" strokeWidth="2.6" strokeLinecap="round" />

      {/* Expressive eyes & iris specular highlights */}
      <g>
        {/* Left eye */}
        <path d="M96 111 Q107 104 119 111 Q107 116 96 111 Z" fill="#F2EDE6" stroke="#2C1A12" strokeWidth="1.8" />
        <circle cx="108" cy="110.5" r="4.2" fill="#231915" />
        <circle cx="106.5" cy="109" r="1.4" fill="#FFFFFF" />
        {/* Right eye */}
        <path d="M137 111 Q149 104 160 111 Q149 116 137 111 Z" fill="#F2EDE6" stroke="#2C1A12" strokeWidth="1.8" />
        <circle cx="148" cy="110.5" r="4.2" fill="#231915" />
        <circle cx="146.5" cy="109" r="1.4" fill="#FFFFFF" />
      </g>

      {/* Sharp dark brows */}
      <path
        d={`M91 ${102 - browOffset} Q107 95 122 ${101 + browOffset}`}
        fill="none"
        stroke={hair}
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <path
        d={`M165 ${102 - browOffset} Q149 95 134 ${101 + browOffset}`}
        fill="none"
        stroke={hair}
        strokeWidth="5.2"
        strokeLinecap="round"
      />

      {/* Mouth / stern lips */}
      <path
        d="M114 146 Q128 143 142 146"
        fill="none"
        stroke="#7D4533"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path d="M119 151 Q128 154 137 151" fill="none" stroke="rgba(78,42,26,0.38)" strokeWidth="1.6" />

      {/* Beard / mustache variations */}
      {beard === 'FULL' && (
        <path
          d={`M${jawLeft + 4} 130 C${jawLeft + 4} 166, 108 192, 128 196 C148 192, ${jawRight - 4} 166, ${jawRight - 4} 130 C${jawRight - 10} 148, 146 154, 128 154 C110 154, ${jawLeft + 10} 148, ${jawLeft + 4} 130 Z`}
          fill={hair}
          opacity="0.92"
        />
      )}
      {(beard === 'FULL' || beard === 'MUSTACHE' || beard === 'GOATEE') && (
        <path
          d="M107 143 Q120 136 128 140 Q136 136 149 143 Q138 145 128 143 Q118 145 107 143 Z"
          fill={hair}
        />
      )}
      {beard === 'GOATEE' && (
        <path d="M118 154 Q128 158 138 154 L132 182 Q128 188 124 182 Z" fill={hair} />
      )}

      {/* Helmet / Hairpiece with metallic specular sheen */}
      {helm === 'WARLORD' ? (
        <g>
          {/* Tall crimson warlord crest plume */}
          <path
            d="M128 10 C112 18, 104 34, 110 48 C118 42, 138 42, 146 48 C152 34, 144 18, 128 10 Z"
            fill={`url(#${uid}_plume)`}
            stroke="#3C0A09"
            strokeWidth="1.5"
          />
          {/* Steel dome */}
          <path
            d={`M${jawLeft - 6} 94 C${jawLeft - 6} 50, 96 34, 128 34 C160 34, ${jawRight + 6} 50, ${jawRight + 6} 94 Z`}
            fill={`url(#${uid}_steel)`}
            stroke="#15171D"
            strokeWidth="2.2"
          />
          {/* Soft top-left specular sheen */}
          <ellipse cx="108" cy="58" rx="18" ry="10" transform="rotate(-24 108 58)" fill="rgba(255,255,255,0.28)" />
          {/* Gilded browband & center finial */}
          <path
            d={`M${jawLeft - 8} 88 Q128 76 ${jawRight + 8} 88 L${jawRight + 6} 99 Q128 87 ${jawLeft - 6} 99 Z`}
            fill={`url(#${uid}_gold)`}
            stroke="#4A3010"
            strokeWidth="1.6"
          />
          <path d="M128 40 L135 76 L128 84 L121 76 Z" fill={`url(#${uid}_gold)`} stroke="#4A3010" strokeWidth="1.4" />
        </g>
      ) : helm === 'TOPKNOT' ? (
        <g>
          <path
            d={`M${jawLeft - 4} 96 C${jawLeft - 4} 54, 96 38, 128 38 C160 38, ${jawRight + 4} 54, ${jawRight + 4} 96 Q128 78 ${jawLeft - 4} 96 Z`}
            fill={hair}
          />
          <ellipse cx="128" cy="36" rx="16" ry="13" fill={hair} stroke="#0B0A0C" strokeWidth="1.6" />
          {/* Gold topknot crown & hairpin */}
          <rect x="112" y="34" width="32" height="10" rx="3" fill={`url(#${uid}_gold)`} stroke="#4A3010" strokeWidth="1.4" />
          <line x1="100" y1="39" x2="156" y2="39" stroke={`url(#${uid}_gold)`} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <path
            d={`M${jawLeft - 4} 96 C${jawLeft - 4} 52, 96 38, 128 38 C160 38, ${jawRight + 4} 52, ${jawRight + 4} 96 Q128 76 ${jawLeft - 4} 96 Z`}
            fill={hair}
          />
          <path
            d={`M${jawLeft - 4} 78 Q128 66 ${jawRight + 4} 78 L${jawRight + 4} 88 Q128 76 ${jawLeft - 4} 88 Z`}
            fill={`url(#${uid}_gold)`}
            stroke="#4A3010"
            strokeWidth="1.4"
          />
        </g>
      )}

      {/* Soft dark vignette */}
      <rect width="256" height="256" fill={`url(#${uid}_vig)`} />
    </svg>
  );
});
