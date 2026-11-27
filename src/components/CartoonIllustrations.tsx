import React from 'react';
import {
  TimeThemeMode,
  NEON_MANIFESTATION_COLOURS,
} from '../data/ruchitvaData';

// 1. IMAGE 2 STYLE: NATURE LANDSCAPE HEADER (Mountains, Lake, Trees, Sun/Moon)
// Sky changes with time: Morning = light blue & peach, Evening = soft orange & pink, Night = dark green-navy with moon
interface NatureLandscapeHeaderProps {
  theme: TimeThemeMode;
  streak: number;
}

export const NatureLandscapeHeader: React.FC<NatureLandscapeHeaderProps> = ({
  theme,
  streak,
}) => {
  const greeting =
    theme === 'morning'
      ? 'Good morning, Srinivas'
      : theme === 'evening'
      ? 'Good evening, Srinivas'
      : 'Good night, Srinivas';

  const skyGradientId = `sky-${theme}`;

  return (
    <div className="relative w-full rounded-[32px] overflow-hidden shadow-sm">
      <svg
        viewBox="0 0 400 185"
        className="w-full h-44 sm:h-48 block select-none"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id={skyGradientId} x1="0" y1="0" x2="0" y2="1">
            {theme === 'morning' && (
              <>
                <stop offset="0%" stopColor="#D6ECFA" />
                <stop offset="55%" stopColor="#F4E7DE" />
                <stop offset="100%" stopColor="#FDE2D2" />
              </>
            )}
            {theme === 'evening' && (
              <>
                <stop offset="0%" stopColor="#F9B895" />
                <stop offset="55%" stopColor="#FAD2CC" />
                <stop offset="100%" stopColor="#FCE7D8" />
              </>
            )}
            {theme === 'night' && (
              <>
                <stop offset="0%" stopColor="#0E2233" />
                <stop offset="60%" stopColor="#173747" />
                <stop offset="100%" stopColor="#234B57" />
              </>
            )}
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect width="400" height="185" fill={`url(#${skyGradientId})`} />

        {/* Sun or Moon */}
        {theme === 'night' ? (
          <g transform="translate(315, 38)">
            <circle cx="18" cy="18" r="16" fill="#FDE68A" opacity="0.95" />
            <circle
              cx="24"
              cy="14"
              r="14"
              fill="#11283A"
            />
            <circle cx="-40" cy="8" r="1.5" fill="#FEF3C7" opacity="0.8" />
            <circle cx="-90" cy="22" r="1.8" fill="#FEF3C7" opacity="0.6" />
            <circle cx="48" cy="30" r="1.4" fill="#FEF3C7" opacity="0.7" />
          </g>
        ) : (
          <g transform="translate(310, 44)">
            <circle
              cx="20"
              cy="20"
              r="28"
              fill={theme === 'morning' ? '#FDE68A' : '#FB923C'}
              opacity="0.28"
            />
            <circle
              cx="20"
              cy="20"
              r="19"
              fill={theme === 'morning' ? '#FCD34D' : '#F97316'}
            />
          </g>
        )}

        {/* Distant Soft Mountains */}
        <path
          d="M 0 135 Q 65 82 140 122 T 290 105 T 400 128 L 400 185 L 0 185 Z"
          fill={
            theme === 'night'
              ? '#1D4350'
              : theme === 'evening'
              ? '#E59982'
              : '#A8CFCB'
          }
          opacity="0.75"
        />

        {/* Mid Hills */}
        <path
          d="M 0 145 Q 110 102 220 138 T 400 125 L 400 185 L 0 185 Z"
          fill={
            theme === 'night'
              ? '#14333E'
              : theme === 'evening'
              ? '#C97A6E'
              : '#7FB5AE'
          }
        />

        {/* Calm Lake Reflection at Bottom */}
        <rect
          x="0"
          y="152"
          width="400"
          height="33"
          fill={
            theme === 'night'
              ? '#0D232D'
              : theme === 'evening'
              ? '#E8A598'
              : '#9AD0CA'
          }
        />
        <line
          x1="280"
          y1="164"
          x2="345"
          y2="164"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.45"
        />
        <line
          x1="295"
          y1="172"
          x2="330"
          y2="172"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.35"
        />

        {/* Minimal Pine Trees Silhouette */}
        <g
          fill={
            theme === 'night'
              ? '#091921'
              : theme === 'evening'
              ? '#7C3E3B'
              : '#3A746D'
          }
        >
          <polygon points="38,118 28,152 48,152" />
          <polygon points="56,126 48,152 64,152" />
          <polygon points="365,120 355,152 375,152" />
        </g>
      </svg>

      {/* Top Overlay: Serif Greeting on Left + Small Cream Flame Pill on Right */}
      <div className="absolute top-4 left-5 right-5 flex items-start justify-between gap-2">
        <div>
          <h1
            className={`font-serif-calm text-2xl sm:text-[26px] font-bold leading-tight ${
              theme === 'night' ? 'text-amber-50' : 'text-[#1F2937]'
            }`}
          >
            {greeting}
          </h1>
        </div>

        {/* Small Cream Flame Pill ("12 days") */}
        <div className="px-3.5 py-1.5 rounded-full bg-[#FFFDF9]/95 text-[#1F2937] shadow-sm flex items-center gap-1.5 shrink-0">
          <span className="text-sm">🔥</span>
          <span className="text-xs font-extrabold tracking-tight">
            {streak} days
          </span>
        </div>
      </div>
    </div>
  );
};

// 2. FLAT ILLUSTRATION ON THE RIGHT OF PASTEL CARDS (Image 1 & Image 2 style)
// A soft circle badge with a calm character, sun, moon, sprout, or coin
interface PastelCardIllustrationProps {
  variant: 'calm' | 'sun' | 'moon' | 'coin' | 'sprout';
  size?: number;
}

export const PastelCardIllustration: React.FC<PastelCardIllustrationProps> = ({
  variant,
  size = 68,
}) => {
  const circleBg =
    variant === 'calm'
      ? '#F7A08B'
      : variant === 'sun'
      ? '#FCD34D'
      : variant === 'moon'
      ? '#A5B4FC'
      : variant === 'coin'
      ? '#86EFAC'
      : '#6EE7B7';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className="shrink-0 select-none overflow-visible"
    >
      {/* Soft Circle Backdrop */}
      <circle cx="40" cy="40" r="34" fill={circleBg} opacity="0.88" />

      {variant === 'calm' && (
        /* Person Sitting Calmly */
        <g>
          {/* Head */}
          <circle cx="40" cy="27" r="8.5" fill="#4A3531" />
          <circle cx="40" cy="29" r="7.5" fill="#D98A6C" />
          {/* Closed peaceful eyes */}
          <path
            d="M 36.5 29 Q 38 30.5 39.5 29"
            fill="none"
            stroke="#3E2723"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M 41 29 Q 42.5 30.5 44 29"
            fill="none"
            stroke="#3E2723"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Calm Torso & Crossed Legs */}
          <path
            d="M 27 54 C 28 40 52 40 53 54 Z"
            fill="#FFFFFF"
          />
          <ellipse cx="40" cy="55" rx="16" ry="5" fill="#2D6A64" />
        </g>
      )}

      {variant === 'sun' && (
        <g>
          <circle cx="40" cy="40" r="16" fill="#FFFBEB" />
          <circle cx="35" cy="38" r="1.6" fill="#451A03" />
          <circle cx="45" cy="38" r="1.6" fill="#451A03" />
          <path
            d="M 36 44 Q 40 47.5 44 44"
            fill="none"
            stroke="#451A03"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      )}

      {variant === 'moon' && (
        <g>
          <circle cx="42" cy="40" r="15" fill="#FEF3C7" />
          <circle cx="48" cy="36" r="12" fill={circleBg} />
          <circle cx="28" cy="30" r="2" fill="#FFFFFF" />
          <circle cx="52" cy="50" r="1.5" fill="#FFFFFF" />
        </g>
      )}

      {variant === 'coin' && (
        <g>
          <circle cx="40" cy="40" r="18" fill="#FDE047" />
          <text
            x="40"
            y="46"
            textAnchor="middle"
            fill="#1E3A2F"
            fontSize="18"
            fontWeight="800"
          >
            ₹
          </text>
        </g>
      )}

      {variant === 'sprout' && (
        <g>
          <path
            d="M 40 56 L 40 34"
            stroke="#1B4332"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M 40 42 C 28 38 26 28 38 30 C 40 31 40 38 40 42 Z"
            fill="#FFFFFF"
          />
          <path
            d="M 40 38 C 52 34 54 24 42 26 C 40 27 40 34 40 38 Z"
            fill="#D8F3DC"
          />
        </g>
      )}
    </svg>
  );
};

// 3. IMAGE 1 STYLE: MEDITATING CHARACTER AT BOTTOM OF FOCUS SCREEN
export const MeditatingPersonSVG: React.FC = () => {
  return (
    <svg
      width="110"
      height="95"
      viewBox="0 0 120 100"
      className="mx-auto select-none"
    >
      {/* Soft Ground Shadow */}
      <ellipse cx="60" cy="88" rx="38" ry="6" fill="#CBD5E1" opacity="0.45" />
      {/* Hair & Head */}
      <circle cx="60" cy="28" r="13" fill="#2D232E" />
      <circle cx="60" cy="31" r="11" fill="#E09F83" />
      {/* Peaceful Closed Eyes */}
      <path
        d="M 54 31 Q 56.5 33 59 31"
        fill="none"
        stroke="#2D232E"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M 61 31 Q 63.5 33 66 31"
        fill="none"
        stroke="#2D232E"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Gentle Smile */}
      <path
        d="M 57 36 Q 60 38.5 63 36"
        fill="none"
        stroke="#2D232E"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Relaxed Shirt */}
      <path
        d="M 40 76 C 41 48 79 48 80 76 Z"
        fill="#FDECE4"
      />
      {/* Crossed Meditating Legs */}
      <ellipse cx="60" cy="78" rx="28" ry="8.5" fill="#3B7A6C" />
    </svg>
  );
};

// 4. PROGRESS CARD: "POINTS 40 / 100" WITH LAYER-BY-LAYER CAKE & SMALL PROGRESS RING ("5/13 TODAY")
interface CakeProgressCardProps {
  points: number;
  doneCount: number;
  totalCount: number;
  isNight: boolean;
}

export const CakeProgressCard: React.FC<CakeProgressCardProps> = ({
  points,
  doneCount,
  totalCount,
  isNight,
}) => {
  const clamped = Math.min(100, Math.max(0, points));
  const donePct = Math.min(
    100,
    Math.round((doneCount / Math.max(1, totalCount)) * 100)
  );

  // SVG Ring params
  const radius = 22;
  const stroke = 4.5;
  const normRadius = radius - stroke / 2;
  const circumference = normRadius * 2 * Math.PI;
  const dashOffset = circumference - (donePct / 100) * circumference;

  // 5 Cake Layers (20 pts each)
  const cakeLayers = [
    { threshold: 20, color: '#FDE68A' }, // Sponge base
    { threshold: 40, color: '#FBCFE8' }, // Strawberry cream
    { threshold: 60, color: '#C4B5FD' }, // Lavender layer
    { threshold: 80, color: '#A7F3D0' }, // Mint icing
    { threshold: 100, color: '#FCA5A5' }, // Top cherry glaze
  ];

  return (
    <div
      className={`rounded-[28px] p-5 flex items-center justify-between gap-4 ${
        isNight ? 'night-card' : 'pastel-lavender'
      }`}
    >
      {/* Left: POINTS 40 / 100 + Layer-by-Layer Cake */}
      <div className="space-y-2.5 flex-1">
        <div className="text-xs font-extrabold uppercase tracking-wider opacity-70">
          REWARD PROGRESS
        </div>
        <div className="text-2xl sm:text-3xl font-black tracking-tight">
          POINTS {clamped} / 100
        </div>

        {/* Cake that fills layer by layer */}
        <div className="flex items-center gap-2 pt-0.5">
          <div className="flex flex-col-reverse gap-1 w-28">
            {cakeLayers.map((layer, idx) => {
              const active =
                clamped >= layer.threshold || (idx === 0 && clamped > 0);
              return (
                <div
                  key={layer.threshold}
                  style={{
                    backgroundColor: active
                      ? layer.color
                      : isNight
                      ? 'rgba(255,255,255,0.12)'
                      : 'rgba(255,255,255,0.65)',
                  }}
                  className="h-2.5 w-full rounded-full transition-all duration-500 shadow-2xs"
                />
              );
            })}
          </div>
          <span className="text-2xl">🎂</span>
        </div>
      </div>

      {/* Right: Small Round Progress Ring "5/13 TODAY" */}
      <div className="flex flex-col items-center shrink-0">
        <div className="relative w-14 h-14 flex items-center justify-center">
          <svg height={radius * 2} width={radius * 2} className="-rotate-90">
            <circle
              stroke={isNight ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.75)'}
              fill="transparent"
              strokeWidth={stroke}
              r={normRadius}
              cx={radius}
              cy={radius}
            />
            <circle
              stroke="#2D8A6E"
              fill="transparent"
              strokeWidth={stroke}
              strokeDasharray={`${circumference} ${circumference}`}
              style={{ strokeDashoffset: dashOffset }}
              strokeLinecap="round"
              r={normRadius}
              cx={radius}
              cy={radius}
            />
          </svg>
          <span className="absolute text-xs font-black">
            {doneCount}/{totalCount}
          </span>
        </div>
        <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-65 mt-1">
          TODAY
        </span>
      </div>
    </div>
  );
};

// 5. MANIFESTATION BANNER (on Home, right under the greeting)
// Matches Image 1: soft blurry flowing gradient with 4 swirling colour clouds (21s-30s loops, transform only),
// dark diagonal swirl area, fine SVG feTurbulence film-grain noise overlay (10% opacity),
// 30% black overlay under text, and pure white font-weight 800 >=28px centred text with soft dark shadow.
interface ManifestationBannerProps {
  theme: TimeThemeMode;
  cards: {
    id: string;
    category: string;
    line: string;
    symbol: 'sun' | 'star' | 'lotus';
  }[];
  currentIndex: number;
  onAdvanceCard: () => void;
  onPlayPop: () => void;
}

const CARD_BLOB_PALETTES = [
  { wave1: '#B84DFF', wave2: '#3A1FD1', base: '#12002B' }, // 1. Violet
  { wave1: '#FF2EC4', wave2: '#8A1FFF', base: '#1A0033' }, // 2. Pink
  { wave1: '#00F0FF', wave2: '#1F51FF', base: '#00162B' }, // 3. Cyan
  { wave1: '#39FF14', wave2: '#00B8A9', base: '#001F1A' }, // 4. Green
  { wave1: '#FF6A00', wave2: '#FF2EC4', base: '#2B0A00' }, // 5. Orange
  { wave1: '#FFF200', wave2: '#FF8A00', base: '#2B1A00' }, // 6. Yellow
  { wave1: '#CCFF00', wave2: '#39FF14', base: '#0F2200' }, // 7. Lime
  { wave1: '#1F51FF', wave2: '#00F0FF', base: '#000B2B' }, // 8. Blue
];

export const ManifestationBanner: React.FC<ManifestationBannerProps> = ({
  cards,
  currentIndex,
  onAdvanceCard,
  onPlayPop,
}) => {
  const [isPaused, ReactSetIsPaused] = React.useState<boolean>(false);
  const [reducedMotion, ReactSetReducedMotion] = React.useState<boolean>(false);

  React.useEffect(() => {
    const onVis = () => ReactSetIsPaused(document.hidden);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    ReactSetReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => ReactSetReducedMotion(e.matches);

    document.addEventListener('visibilitychange', onVis);
    mq.addEventListener('change', onMq);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      mq.removeEventListener('change', onMq);
    };
  }, []);

  const total = cards.length || 1;
  const activeCard = cards[currentIndex % total] || cards[0];
  const palette =
    CARD_BLOB_PALETTES[currentIndex % CARD_BLOB_PALETTES.length];

  const handleBannerTap = () => {
    onPlayPop();
    onAdvanceCard();
  };

  const bannerStyle = {
    '--wave1': palette.wave1,
    '--wave2': palette.wave2,
    '--base': palette.base,
    border: '1.5px solid rgba(255, 255, 255, 0.24)',
    boxShadow:
      '0 14px 36px -10px rgba(0, 0, 0, 0.5), 0 0 24px -6px var(--wave1)',
  } as React.CSSProperties;

  return (
    <div
      onClick={handleBannerTap}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleBannerTap();
        }
      }}
      style={bannerStyle}
      className={`manifest-wave-card relative w-full rounded-[30px] px-6 py-7 text-center cursor-pointer select-none active:scale-[0.99] overflow-hidden ${
        isPaused || reducedMotion ? 'waves-paused' : ''
      }`}
    >
      {/* 1. IMAGE 1 STYLE: 4 LARGE BLURRED SWIRLING COLOUR CLOUDS + DARK SWIRL AREA */}
      <svg
        viewBox="0 0 600 320"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute -inset-[18%] w-[136%] h-[136%] pointer-events-none"
      >
        <defs>
          <filter
            id="cloudGaussianBlur"
            x="-40%"
            y="-40%"
            width="180%"
            height="180%"
          >
            <feGaussianBlur stdDeviation="44" />
          </filter>

          {/* Blob 1: Bright Highlight Cloud (Left / Lower-Left like Image 1) */}
          <radialGradient id="blobGrad1" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
            <stop offset="35%" stopColor="var(--wave1)" stopOpacity="0.96" />
            <stop offset="100%" stopColor="var(--wave2)" stopOpacity="0" />
          </radialGradient>

          {/* Blob 2: Second Neon Cloud (Right / Bottom-Right) */}
          <radialGradient id="blobGrad2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--wave2)" stopOpacity="0.95" />
            <stop offset="65%" stopColor="var(--wave1)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--base)" stopOpacity="0" />
          </radialGradient>

          {/* Blob 3: Upper Left Main Neon Cloud */}
          <radialGradient id="blobGrad3" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--wave1)" stopOpacity="0.9" />
            <stop offset="60%" stopColor="var(--wave2)" stopOpacity="0.45" />
            <stop offset="100%" stopColor="var(--base)" stopOpacity="0" />
          </radialGradient>

          {/* Blob 4: Deep Dark Swirl Vein (keeps a dark area in the gradient like Image 1) */}
          <radialGradient id="blobDarkSwirl" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--base)" stopOpacity="0.98" />
            <stop offset="62%" stopColor="var(--base)" stopOpacity="0.82" />
            <stop offset="100%" stopColor="var(--base)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Base Deep Fill */}
        <rect width="600" height="320" fill="var(--base)" />

        {/* Blurred Colour Cloud Group */}
        <g filter="url(#cloudGaussianBlur)">
          {/* Cloud 1: Bright Glowing Left Swirl (21s loop) */}
          <g className="card-blob-swirl-1">
            <ellipse
              cx="145"
              cy="205"
              rx="235"
              ry="165"
              fill="url(#blobGrad1)"
            />
          </g>

          {/* Cloud 2: Rich Secondary Cloud on Right (25s loop) */}
          <g className="card-blob-swirl-2">
            <ellipse
              cx="470"
              cy="215"
              rx="240"
              ry="170"
              fill="url(#blobGrad2)"
            />
          </g>

          {/* Cloud 3: Upper-Left Ambient Cloud (28s loop) */}
          <g className="card-blob-swirl-3">
            <ellipse
              cx="165"
              cy="55"
              rx="220"
              ry="135"
              fill="url(#blobGrad3)"
            />
          </g>

          {/* Cloud 4: Dark Diagonal Swirl Pocket (30s loop — keeps high readability) */}
          <g className="card-blob-swirl-4">
            <ellipse
              cx="355"
              cy="105"
              rx="230"
              ry="145"
              fill="url(#blobDarkSwirl)"
            />
          </g>
        </g>
      </svg>

      {/* 2. FINE FILM-GRAIN NOISE TEXTURE OVERLAY (SVG feTurbulence at 10% opacity, matching Image 1) */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-11 mix-blend-overlay"
      >
        <filter id="manifestFineGrain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#manifestFineGrain)" />
      </svg>

      {/* 3. THIN DARK OVERLAY (30% BLACK) UNDER THE TEXT AREA */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-black/30 pointer-events-none"
      />

      {/* 4. FOREGROUND TEXT & SYMBOL (Pure white, weight 800, >=28px, centred, tight line height, dark soft shadow) */}
      <div
        key={currentIndex}
        className="relative z-10 animate-manifest-card flex flex-col items-center justify-center space-y-3"
      >
        {/* Small Illustration: Sun, Star, or Lotus in crisp white */}
        <div className="w-11 h-11 rounded-full bg-black/25 backdrop-blur-md border border-white/35 flex items-center justify-center shadow-sm">
          {activeCard.symbol === 'sun' && (
            <svg width="24" height="24" viewBox="0 0 32 32">
              <circle cx="16" cy="16" r="7" fill="#FFFFFF" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <line
                  key={deg}
                  x1="16"
                  y1="3"
                  x2="16"
                  y2="6.5"
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  transform={`rotate(${deg} 16 16)`}
                />
              ))}
            </svg>
          )}

          {activeCard.symbol === 'star' && (
            <svg width="24" height="24" viewBox="0 0 32 32">
              <path
                d="M16 3 L19.2 11.6 L28 12.4 L21.2 18.2 L23.3 27 L16 22.2 L8.7 27 L10.8 18.2 L4 12.4 L12.8 11.6 Z"
                fill="#FFFFFF"
              />
            </svg>
          )}

          {activeCard.symbol === 'lotus' && (
            <svg width="26" height="24" viewBox="0 0 36 32">
              <path
                d="M18 6 C22 12 22 20 18 25 C14 20 14 12 18 6 Z"
                fill="#FFFFFF"
              />
              <path
                d="M18 25 C11 23 7 16 9 10 C13 13 16 18 18 25 Z"
                fill="#FFFFFF"
                opacity="0.88"
              />
              <path
                d="M18 25 C25 23 29 16 27 10 C23 13 20 18 18 25 Z"
                fill="#FFFFFF"
                opacity="0.88"
              />
              <path
                d="M18 25 C9 26 4 21 4 16 C9 17 14 20 18 25 Z"
                fill="#FFFFFF"
                opacity="0.72"
              />
              <path
                d="M18 25 C27 26 32 21 32 16 C27 17 22 20 18 25 Z"
                fill="#FFFFFF"
                opacity="0.72"
              />
            </svg>
          )}
        </div>

        {/* ONE Manifestation Line: PURE WHITE, FONT WEIGHT 800, >= 28px, CENTRED, TIGHT LINE HEIGHT */}
        <p
          style={{
            color: '#FFFFFF',
            textShadow: '0 2px 14px rgba(0, 0, 0, 0.55)',
          }}
          className="font-rounded-bold text-[28px] sm:text-[31px] font-extrabold leading-[1.18] tracking-tight max-w-sm mx-auto text-white"
        >
          “{activeCard.line}”
        </p>
      </div>

      {/* Small Indicator Dots at the Bottom */}
      <div className="relative z-10 flex items-center justify-center gap-1.5 mt-5 flex-wrap max-w-xs mx-auto">
        {cards.map((c, idx) => {
          const isActive = idx === currentIndex;
          return (
            <span
              key={c.id}
              className={`rounded-full transition-all duration-300 ${
                isActive
                  ? 'w-4 h-1.5 bg-white shadow-[0_1px_6px_rgba(0,0,0,0.5)]'
                  : 'w-1.5 h-1.5 bg-white/40'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};

