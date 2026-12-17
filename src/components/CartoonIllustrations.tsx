import React from 'react';
import { TimeThemeMode } from '../data/ruchitvaData';

// 1. TOP APP HEADER (Dark Obsidian Glass + Dot-Matrix Streak)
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
      ? 'Good morning,'
      : theme === 'evening'
      ? 'Good evening,'
      : 'Good night,';

  return (
    <header className="flex items-center justify-between gap-3 pt-1 pb-0.5">
      {/* Left: Circular Avatar + Crisp White Greeting */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#2E8BFF] to-[#A855F7] p-0.5 shadow-[0_0_18px_rgba(46,139,255,0.45)] shrink-0">
          <div className="w-full h-full rounded-full bg-[#141422] flex items-center justify-center overflow-hidden">
            <svg viewBox="0 0 40 40" className="w-full h-full">
              <circle cx="20" cy="40" r="15" fill="#1E293B" />
              <circle cx="20" cy="17" r="7.5" fill="#D98A6C" />
              <path
                d="M12.5 16 C12.5 9.5, 27.5 9.5, 27.5 16 C25 13, 15 13, 12.5 16 Z"
                fill="#0F172A"
              />
              <circle cx="17.5" cy="17" r="1" fill="#0F172A" />
              <circle cx="22.5" cy="17" r="1" fill="#0F172A" />
              <path
                d="M17.5 20 Q20 22 22.5 20"
                fill="none"
                stroke="#0F172A"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        <div className="min-w-0">
          <p className="text-xs font-medium leading-none text-white/55">
            {greeting}
          </p>
          <h1 className="text-lg font-bold tracking-tight truncate mt-0.5 text-white">
            Srinivas
          </h1>
        </div>
      </div>

      {/* Right: Dark Frosted Streak Pill with Dot-Matrix Numeral */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="h-11 px-4 rounded-full flex items-center gap-2 bg-white/[0.06] border border-white/15 backdrop-blur-xl text-white">
          <span className="text-sm">🔥</span>
          <span className="font-dotmatrix text-sm font-bold">{streak}d</span>
        </div>
      </div>
    </header>
  );
};

// 2. GLOSSY 3D / FLAT ILLUSTRATION ICON (Image 1 Chat/Calendar Aesthetic)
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
      ? '#FDE047'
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
      <circle cx="40" cy="40" r="34" fill={circleBg} opacity="0.88" />

      {variant === 'calm' && (
        <g>
          <circle cx="40" cy="27" r="8.5" fill="#4A3531" />
          <circle cx="40" cy="29" r="7.5" fill="#D98A6C" />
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
          <path d="M 27 54 C 28 40 52 40 53 54 Z" fill="#FFFFFF" />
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
          <circle cx="40" cy="40" r="18" fill="#FACC15" />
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

// 3. IMAGE 2 STYLE: LOTUS & MEDITATING EMBLEM FOR FOCUS & PROGRESS
export const MeditatingPersonSVG: React.FC = () => {
  return (
    <svg
      width="88"
      height="72"
      viewBox="0 0 120 100"
      className="mx-auto select-none"
    >
      <path
        d="M60 18 C72 36 72 60 60 76 C48 60 48 36 60 18 Z"
        fill="rgba(255,255,255,0.9)"
      />
      <path
        d="M60 76 C40 70 30 50 35 32 C46 40 54 56 60 76 Z"
        fill="rgba(255,255,255,0.72)"
      />
      <path
        d="M60 76 C80 70 90 50 85 32 C74 40 66 56 60 76 Z"
        fill="rgba(255,255,255,0.72)"
      />
      <path
        d="M60 76 C34 80 18 65 18 50 C34 54 48 62 60 76 Z"
        fill="rgba(255,255,255,0.45)"
      />
      <path
        d="M60 76 C86 80 102 65 102 50 C86 54 72 62 60 76 Z"
        fill="rgba(255,255,255,0.45)"
      />
    </svg>
  );
};

// 4. REFERENCE 2-COLUMN BENTO ROW:
// Left: Smoke Obsidian Card (Dot-Matrix Points + Concentric Orbital Progress)
// Right: Deep Magenta Radial Card (Focus CTA + White Arrow Circle + Dot Matrix)
interface CakeProgressCardProps {
  points: number;
  doneCount: number;
  totalCount: number;
  isNight: boolean;
  onQuickStartFocus?: () => void;
}

export const CakeProgressCard: React.FC<CakeProgressCardProps> = ({
  points,
  doneCount,
  totalCount,
  onQuickStartFocus,
}) => {
  const clamped = Math.min(100, Math.max(0, points));
  const totalDots = 24;
  const activeDots = Math.round((clamped / 100) * totalDots);

  return (
    <div className="grid grid-cols-2 gap-3">
      {/* Left Card: Reference Dark Smoke Glass Card ("Points" & Concentric Orbit) */}
      <div className="sss-smoke-card rounded-[28px] p-4 flex flex-col justify-between min-h-[188px]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-white/85">Points</span>
          <span className="px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/12 text-[10px] font-semibold text-white/75">
            {doneCount}/{totalCount} tasks
          </span>
        </div>

        {/* Dot-Matrix Score + Orbital Ring */}
        <div className="flex items-center justify-between gap-2 my-2">
          <div>
            <div className="font-dotmatrix text-3xl text-white leading-none">
              {clamped}
            </div>
            <div className="text-[11px] font-medium text-white/50 mt-1">
              of 100 pts 🎂
            </div>
          </div>

          <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
            <svg width="56" height="56" viewBox="0 0 56 56">
              <circle
                cx="28"
                cy="28"
                r="24"
                fill="none"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="2"
                strokeDasharray="2 4"
              />
              <circle
                cx="28"
                cy="28"
                r="24"
                fill="none"
                stroke="#2E8BFF"
                strokeWidth="2.5"
                strokeDasharray="2 4"
                strokeDashoffset={150 - (clamped / 100) * 150}
                transform="rotate(-90 28 28)"
              />
              <circle
                cx="28"
                cy="28"
                r="14"
                fill="rgba(255,255,255,0.94)"
              />
              <text
                x="28"
                y="32"
                textAnchor="middle"
                fill="#09090B"
                fontSize="10"
                fontWeight="800"
              >
                {clamped}%
              </text>
            </svg>
          </div>
        </div>

        {/* Bottom Reference Dot Stepper + Dark Pill */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1">
            {[0, 1, 2, 3].map((step) => (
              <span
                key={step}
                className={`w-1.5 h-1.5 rounded-full ${
                  clamped >= (step + 1) * 25 ? 'bg-white' : 'bg-white/25'
                }`}
              />
            ))}
          </div>
          <span className="px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-semibold text-white/65">
            In progress
          </span>
        </div>
      </div>

      {/* Right Card: Reference Crimson-Magenta Radial Focus Card */}
      <button
        type="button"
        onClick={onQuickStartFocus}
        className="sss-magenta-card rounded-[28px] p-4 flex flex-col justify-between min-h-[188px] text-left active:scale-[0.98] transition-transform"
      >
        <div className="w-full flex items-start justify-between gap-2">
          <div>
            <span className="text-xs font-semibold text-white/80">
              Deep Focus
            </span>
            <div className="text-base font-bold text-white leading-tight mt-0.5">
              Start 25m
            </div>
          </div>

          <span className="w-9 h-9 rounded-full bg-white text-[#09090B] flex items-center justify-center text-sm font-extrabold shrink-0 shadow-sm">
            ↗
          </span>
        </div>

        {/* Dot-Grid Progress Visual (Reference Left Magenta Card) */}
        <div className="grid grid-cols-6 gap-1.5 py-2 w-full">
          {Array.from({ length: totalDots }).map((_, idx) => (
            <span
              key={idx}
              className={`w-1.5 h-1.5 rounded-full mx-auto ${
                idx < activeDots ? 'bg-white' : 'bg-white/25'
              }`}
            />
          ))}
        </div>

        <div className="w-full flex items-center justify-between text-[11px] font-semibold text-white/75">
          <span>+20 pts bonus</span>
          <span className="font-dotmatrix text-xs text-white">25:00</span>
        </div>
      </button>
    </div>
  );
};

// 5. MANIFESTATION BANNER (Electric Obsidian Glow + Slow Flowing Swirl Blobs + Listen TTS)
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
  { wave1: '#2E8BFF', wave2: '#6D28D9', base: '#06091A' }, // 1. Electric Cobalt & Deep Violet (Matches Reference)
  { wave1: '#DB2777', wave2: '#7E22CE', base: '#160416' }, // 2. Crimson Magenta
  { wave1: '#00C2D1', wave2: '#1F51FF', base: '#041226' }, // 3. Cyan
  { wave1: '#B84DFF', wave2: '#3A1FD1', base: '#120826' }, // 4. Violet
  { wave1: '#22C55E', wave2: '#0D9488', base: '#061C17' }, // 5. Emerald
  { wave1: '#E67A19', wave2: '#9E5E30', base: '#211412' }, // 6. Sunset Amber
  { wave1: '#84CC16', wave2: '#10B981', base: '#0E1C07' }, // 7. Lime
  { wave1: '#3B82F6', wave2: '#6366F1', base: '#081029' }, // 8. Cobalt
];

const AFFIRMATION_LISTEN_LINES = [
  'Hello! Do you want more money in your life?',
  'Positive affirmations are short, happy sentences. When you say them again and again, your mind starts to believe them. Then you take better actions.',
  'Now repeat after me.',
  'Money will come to me.',
  'I will attract more money.',
  'I am ready to receive wealth.',
  'Well done. Say these every morning.',
];

export const ManifestationBanner: React.FC<ManifestationBannerProps> = ({
  cards,
  currentIndex,
  onAdvanceCard,
  onPlayPop,
}) => {
  const [isPaused, setIsPaused] = React.useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = React.useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = React.useState<boolean>(false);
  const speechSessionRef = React.useRef<number>(0);
  const activeUtteranceRef = React.useRef<SpeechSynthesisUtterance | null>(
    null
  );
  const pauseTimerRef = React.useRef<number | null>(null);

  const stopAffirmationSpeech = React.useCallback(() => {
    speechSessionRef.current += 1;
    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    activeUtteranceRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore cancel error
      }
    }
    setIsSpeaking(false);
  }, []);

  React.useEffect(() => {
    const onVis = () => setIsPaused(document.hidden);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);

    document.addEventListener('visibilitychange', onVis);
    mq.addEventListener('change', onMq);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      mq.removeEventListener('change', onMq);
      stopAffirmationSpeech();
    };
  }, [stopAffirmationSpeech]);

  const startAffirmationSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    stopAffirmationSpeech();
    const sessionId = speechSessionRef.current;
    setIsSpeaking(true);

    const speakLineAt = (idx: number) => {
      if (speechSessionRef.current !== sessionId) return;
      if (idx >= AFFIRMATION_LISTEN_LINES.length) {
        activeUtteranceRef.current = null;
        setIsSpeaking(false);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(
        AFFIRMATION_LISTEN_LINES[idx]
      );
      utterance.lang = 'en-IN';
      utterance.rate = 0.9;

      const voices = window.speechSynthesis.getVoices();
      const inVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith('en-in')
      );
      if (inVoice) {
        utterance.voice = inVoice;
      }

      utterance.onend = () => {
        if (speechSessionRef.current !== sessionId) return;
        pauseTimerRef.current = window.setTimeout(() => {
          speakLineAt(idx + 1);
        }, 300);
      };

      utterance.onerror = () => {
        if (speechSessionRef.current !== sessionId) return;
        activeUtteranceRef.current = null;
        setIsSpeaking(false);
      };

      activeUtteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    };

    speakLineAt(0);
  };

  const handleToggleListen = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    if (isSpeaking) {
      stopAffirmationSpeech();
    } else {
      startAffirmationSpeech();
    }
  };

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
    border: '1px solid rgba(255, 255, 255, 0.2)',
    boxShadow:
      '0 14px 36px -12px rgba(15, 23, 42, 0.35), 0 0 24px -8px var(--wave1)',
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
      className={`manifest-wave-card relative w-full rounded-[28px] px-6 py-6 text-center cursor-pointer select-none active:scale-[0.99] overflow-hidden ${
        isPaused || reducedMotion ? 'waves-paused' : ''
      }`}
    >
      {/* 1. SOFT FLOWING ATMOSPHERIC COLOUR CLOUDS */}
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
            <feGaussianBlur stdDeviation="46" />
          </filter>

          <radialGradient id="blobGrad1" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="35%" stopColor="var(--wave1)" stopOpacity="0.95" />
            <stop offset="100%" stopColor="var(--wave2)" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="blobGrad2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--wave2)" stopOpacity="0.95" />
            <stop offset="65%" stopColor="var(--wave1)" stopOpacity="0.52" />
            <stop offset="100%" stopColor="var(--base)" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="blobGrad3" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--wave1)" stopOpacity="0.85" />
            <stop offset="60%" stopColor="var(--wave2)" stopOpacity="0.42" />
            <stop offset="100%" stopColor="var(--base)" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="blobDarkSwirl" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--base)" stopOpacity="0.96" />
            <stop offset="62%" stopColor="var(--base)" stopOpacity="0.8" />
            <stop offset="100%" stopColor="var(--base)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="600" height="320" fill="var(--base)" />

        <g filter="url(#cloudGaussianBlur)">
          <g className="card-blob-swirl-1">
            <ellipse
              cx="145"
              cy="205"
              rx="235"
              ry="165"
              fill="url(#blobGrad1)"
            />
          </g>
          <g className="card-blob-swirl-2">
            <ellipse
              cx="470"
              cy="215"
              rx="240"
              ry="170"
              fill="url(#blobGrad2)"
            />
          </g>
          <g className="card-blob-swirl-3">
            <ellipse
              cx="165"
              cy="55"
              rx="220"
              ry="135"
              fill="url(#blobGrad3)"
            />
          </g>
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

        {/* Subtle Image 2 Lotus Geometric Ring Watermark */}
        <circle
          cx="300"
          cy="160"
          r="118"
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="1.2"
        />
      </svg>

      {/* 2. FINE FILM-GRAIN NOISE TEXTURE */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-10 mix-blend-overlay"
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

      {/* 3. THIN DARK OVERLAY FOR HIGH LEGIBILITY */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-black/25 pointer-events-none"
      />

      {/* 4. FOREGROUND TEXT & DELICATE LOTUS / SUN / STAR SYMBOL */}
      <div
        key={currentIndex}
        className="relative z-10 animate-manifest-card flex flex-col items-center justify-center space-y-2.5"
      >
        <div className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md border border-white/30 flex items-center justify-center">
          {activeCard.symbol === 'sun' && (
            <svg width="20" height="20" viewBox="0 0 32 32">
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
            <svg width="20" height="20" viewBox="0 0 32 32">
              <path
                d="M16 3 L19.2 11.6 L28 12.4 L21.2 18.2 L23.3 27 L16 22.2 L8.7 27 L10.8 18.2 L4 12.4 L12.8 11.6 Z"
                fill="#FFFFFF"
              />
            </svg>
          )}

          {activeCard.symbol === 'lotus' && (
            <svg width="22" height="20" viewBox="0 0 36 32">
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
            </svg>
          )}
        </div>

        <p
          style={{
            color: '#FFFFFF',
            textShadow: '0 2px 14px rgba(0, 0, 0, 0.5)',
          }}
          className="font-rounded-bold text-[26px] sm:text-[28px] font-extrabold leading-[1.2] tracking-tight max-w-sm mx-auto text-white"
        >
          “{activeCard.line}”
        </p>
      </div>

      {/* Listen / Stop Speech Button */}
      <div className="relative z-10 flex items-center justify-center mt-4">
        <button
          type="button"
          onClick={handleToggleListen}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.stopPropagation();
            }
          }}
          className={`min-h-[40px] px-5 py-2 rounded-full text-xs font-extrabold tracking-wide inline-flex items-center gap-2 shadow-sm transition-all active:scale-95 ${
            isSpeaking
              ? 'bg-white text-[#14171A]'
              : 'bg-white/20 backdrop-blur-md border border-white/35 text-white hover:bg-white/30'
          }`}
        >
          {isSpeaking ? (
            <>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <rect x="6" y="6" width="12" height="12" rx="2" />
              </svg>
              <span>Stop</span>
            </>
          ) : (
            <>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
              <span>Listen</span>
            </>
          )}
        </button>
      </div>

      {/* Indicator Dots */}
      <div className="relative z-10 flex items-center justify-center gap-1.5 mt-3.5 flex-wrap max-w-xs mx-auto">
        {cards.map((c, idx) => {
          const isActive = idx === currentIndex;
          return (
            <span
              key={c.id}
              className={`rounded-full transition-all duration-300 ${
                isActive
                  ? 'w-4 h-1.5 bg-white shadow-xs'
                  : 'w-1.5 h-1.5 bg-white/40'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};
