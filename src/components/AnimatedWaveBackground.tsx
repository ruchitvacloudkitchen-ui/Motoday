import React, { useState, useEffect } from 'react';
import { TimeThemeMode } from '../data/ruchitvaData';

interface AnimatedWaveBackgroundProps {
  theme: TimeThemeMode;
  forceDarkBase?: boolean;
}

export const AnimatedWaveBackground: React.FC<AnimatedWaveBackgroundProps> = ({
  theme,
  forceDarkBase = false,
}) => {
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  // Pause animation when app is in background (document.hidden) to save battery,
  // and respect prefers-reduced-motion
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsPaused(document.hidden);
    };

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    mediaQuery.addEventListener('change', handleMotionChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      mediaQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  const isMorningLight = theme === 'morning' && !forceDarkBase;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-0 overflow-hidden select-none ${
        isPaused || reducedMotion ? 'waves-paused' : ''
      }`}
    >
      {/* 1. Ambient Silk Glow Base Layer */}
      <div
        style={{
          background: isMorningLight
            ? 'radial-gradient(circle at 20% 15%, color-mix(in srgb, var(--wave1) 26%, #FFFFFF) 0%, transparent 58%), radial-gradient(circle at 82% 72%, color-mix(in srgb, var(--wave2) 28%, #FFFFFF) 0%, transparent 62%), var(--base)'
            : 'radial-gradient(circle at 78% 18%, color-mix(in srgb, var(--wave1) 42%, transparent) 0%, transparent 55%), radial-gradient(circle at 18% 75%, color-mix(in srgb, var(--wave2) 38%, transparent) 0%, transparent 60%), var(--base)',
        }}
        className="absolute inset-0 transition-colors duration-1000"
      />

      {/* 2. Layered Flowing SVG Silk Ribbons (4 Layers, 12s to 20s ease-in-out loops) */}
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        className="absolute -inset-[10%] w-[120%] h-[120%]"
      >
        <defs>
          {/* Soft Silk Blur Filter for Ambient Ribbon Underlay */}
          <filter id="silkRibbonGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="24" />
          </filter>

          {/* Layer 1 Gradient: Main Neon to Second Neon */}
          <linearGradient id="waveGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop
              offset="0%"
              stopColor="var(--wave1)"
              stopOpacity={isMorningLight ? '0.42' : '0.82'}
            />
            <stop
              offset="52%"
              stopColor="var(--wave2)"
              stopOpacity={isMorningLight ? '0.32' : '0.68'}
            />
            <stop
              offset="100%"
              stopColor="var(--base)"
              stopOpacity={isMorningLight ? '0.12' : '0.92'}
            />
          </linearGradient>

          {/* Layer 2 Gradient: Second Neon to Main Neon */}
          <linearGradient id="waveGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop
              offset="0%"
              stopColor="var(--wave2)"
              stopOpacity={isMorningLight ? '0.38' : '0.85'}
            />
            <stop
              offset="55%"
              stopColor="var(--wave1)"
              stopOpacity={isMorningLight ? '0.28' : '0.62'}
            />
            <stop
              offset="100%"
              stopColor="var(--base)"
              stopOpacity={isMorningLight ? '0.1' : '0.95'}
            />
          </linearGradient>

          {/* Layer 3 Gradient: Silky Ribbon Overlap */}
          <linearGradient id="waveGrad3" x1="0%" y1="30%" x2="100%" y2="85%">
            <stop
              offset="0%"
              stopColor="var(--base)"
              stopOpacity={isMorningLight ? '0.08' : '0.88'}
            />
            <stop
              offset="48%"
              stopColor="var(--wave1)"
              stopOpacity={isMorningLight ? '0.35' : '0.78'}
            />
            <stop
              offset="100%"
              stopColor="var(--wave2)"
              stopOpacity={isMorningLight ? '0.4' : '0.85'}
            />
          </linearGradient>

          {/* Layer 4 Gradient: Foreground Luminous Silk Curve */}
          <linearGradient id="waveGrad4" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop
              offset="0%"
              stopColor="var(--wave2)"
              stopOpacity={isMorningLight ? '0.34' : '0.72'}
            />
            <stop
              offset="60%"
              stopColor="var(--wave1)"
              stopOpacity={isMorningLight ? '0.24' : '0.58'}
            />
            <stop
              offset="100%"
              stopColor="var(--base)"
              stopOpacity={isMorningLight ? '0.15' : '0.95'}
            />
          </linearGradient>

          {/* Luminous Edge Highlight Stroke Gradient (like reference image 2) */}
          <linearGradient id="silkEdgeRim1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.75" />
            <stop offset="45%" stopColor="var(--wave1)" stopOpacity="0.95" />
            <stop offset="100%" stopColor="var(--wave2)" stopOpacity="0.55" />
          </linearGradient>

          <linearGradient id="silkEdgeRim2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
            <stop offset="50%" stopColor="var(--wave2)" stopOpacity="0.92" />
            <stop offset="100%" stopColor="var(--wave1)" stopOpacity="0.45" />
          </linearGradient>
        </defs>

        {/* LAYER 1 (12s loop): Deep Sweeping Upper Diagonal Silk Ribbon */}
        <g className="silk-wave-1">
          <path
            d="M -120 40 C 180 340, 420 180, 740 460 C 920 620, 1040 580, 1140 720 L 1140 -120 L -120 -120 Z"
            fill="url(#waveGrad1)"
            filter="url(#silkRibbonGlow)"
          />
          <path
            d="M -120 80 C 190 370, 430 210, 730 480 C 900 630, 1030 610, 1140 740"
            fill="none"
            stroke="url(#silkEdgeRim1)"
            strokeWidth={isMorningLight ? '3.5' : '5'}
            strokeLinecap="round"
            opacity={isMorningLight ? 0.65 : 0.92}
          />
        </g>

        {/* LAYER 2 (15s loop): Mid-Screen Overlapping Curved Silk Fold */}
        <g className="silk-wave-2">
          <path
            d="M -140 240 C 140 560, 380 310, 680 580 C 890 770, 1020 710, 1140 880 L 1140 1120 L -140 1120 Z"
            fill="url(#waveGrad2)"
          />
          <path
            d="M -140 240 C 140 560, 380 310, 680 580 C 890 770, 1020 710, 1140 880"
            fill="none"
            stroke="url(#silkEdgeRim2)"
            strokeWidth={isMorningLight ? '4' : '6'}
            strokeLinecap="round"
            opacity={isMorningLight ? 0.7 : 0.95}
          />
        </g>

        {/* LAYER 3 (18s loop): Counter-Curving Glowing Ribbon Crest */}
        <g className="silk-wave-3">
          <path
            d="M -120 560 C 180 740, 390 430, 650 690 C 840 880, 980 860, 1140 960 L 1140 1140 L -120 1140 Z"
            fill="url(#waveGrad3)"
            filter="url(#silkRibbonGlow)"
          />
          <path
            d="M -120 560 C 180 740, 390 430, 650 690 C 840 880, 980 860, 1140 960"
            fill="none"
            stroke="url(#silkEdgeRim1)"
            strokeWidth={isMorningLight ? '3' : '4.5'}
            strokeLinecap="round"
            opacity={isMorningLight ? 0.6 : 0.88}
          />
        </g>

        {/* LAYER 4 (20s loop): Lower Silky Wave Undulation */}
        <g className="silk-wave-4">
          <path
            d="M -120 680 C 140 820, 340 540, 580 840 C 760 1050, 960 940, 1140 1050 L 1140 1150 L -120 1150 Z"
            fill="url(#waveGrad4)"
          />
          <path
            d="M -120 680 C 140 820, 340 540, 580 840 C 760 1050, 960 940, 1140 1050"
            fill="none"
            stroke="url(#silkEdgeRim2)"
            strokeWidth={isMorningLight ? '3' : '4'}
            strokeLinecap="round"
            opacity={isMorningLight ? 0.55 : 0.85}
          />
        </g>
      </svg>

      {/* 3. Soft Readability Veil Behind Cards (keeps text contrast high in both Morning & Night) */}
      <div
        style={{
          background: isMorningLight
            ? 'radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.52) 0%, rgba(255, 255, 255, 0.22) 100%)'
            : 'radial-gradient(circle at 50% 45%, rgba(4, 8, 18, 0.28) 0%, rgba(2, 6, 14, 0.46) 100%)',
        }}
        className="absolute inset-0"
      />
    </div>
  );
};
