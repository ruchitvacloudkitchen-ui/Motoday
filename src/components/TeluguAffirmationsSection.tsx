import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Camera, X, Pencil } from 'lucide-react';
import moneyStackImg from '../assets/images/luxury_money_stack_1798045594101.jpg';
import goldBarsImg from '../assets/images/luxury_gold_bars_1798045594924.jpg';
import sportsCarImg from '../assets/images/luxury_sports_car_1798045594491.jpg';
import millionaireVillaImg from '../assets/images/luxury_millionaire_villa_1798045594218.jpg';
import {
  getAllDreamPhotosFromDb,
  saveDreamPhotoToDb,
  removeDreamPhotoFromDb,
  resizeImageToMax1200,
} from '../utils/dreamPhotoDb';

const MY_PHOTO_DB_KEY = 'vision_me_millionaire_photo';

interface VisionSlide {
  id: string;
  label: string;
  src: string;
  isUserPhoto?: boolean;
}

const DEFAULT_LUXURY_SLIDES: VisionSlide[] = [
  { id: 'money', label: 'Money', src: moneyStackImg },
  { id: 'gold', label: 'Gold', src: goldBarsImg },
  { id: 'car', label: 'Supercar', src: sportsCarImg },
  { id: 'luxury', label: 'Luxury', src: millionaireVillaImg },
];

const AFFIRMATIONS_STORAGE_KEY = 'ruchitva_affirmations_v1';

const DEFAULT_AFFIRMATION_SLIDES: string[] = [
  'These are positive affirmations. Repeat after me.',
  'I create real value, and that is why money flows to me.',
  "I don't chase money. I create value, and money comes to me.",
  'I am calm and peaceful. I am in no rush.',
  'My work is useful. People happily pay me for it.',
  'Every single day, I give my customers something truly good.',
  'My food and my designs deliver genuine value.',
  'I speak about money with respect, clarity, and calm.',
  'Show me how good it feels when money comes to me effortlessly.',
  'Show me how it feels to earn money just by being myself.',
  'Show me how it feels to receive money freely without guilt.',
  'Show me how it feels to stay financially secure while doing what I love — my kitchen, my films, and my designs.',
  "I never say 'I can't afford it.' Instead, I ask, 'How can I make it happen?'",
];

const NO_VOICE_MSG = 'Voice playback is not supported on this device.';

const ROBOTIC_VOICE_RE =
  /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|espeak|festival|fred|good news|hysterical|jester|junior|kathy|organ|princess|ralph|superstar|trinoids|whisper|wobble|zarvox|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;

function scoreVoiceQuality(v: SpeechSynthesisVoice): number {
  const lang = (v.lang || '').toLowerCase();
  if (!lang.startsWith('en')) return -1000;

  const name = (v.name || '').toLowerCase();
  if (ROBOTIC_VOICE_RE.test(name)) return -500;

  let score = 0;

  // Strongly prefer neural / natural / enhanced / studio voices
  if (/natural|neural|online|premium|enhanced|studio|wavenet|hd/.test(name)) {
    score += 120;
  }

  // Known high-quality built-in voices on Chrome, Edge, Safari, iOS, and Android
  if (/\bgoogle\b/.test(name)) score += 65;
  if (
    /\b(aria|ava|emma|jenny|sonia|libby|neerja|prabhat|samantha|veena|rishi|karen|moira|tessa|daniel|serena|zoe|allison|nicky|martha|oliver|arthur|natasha|siri)\b/.test(
      name
    )
  ) {
    score += 55;
  }

  // Favor remote/cloud voices over basic compact local voices
  if (v.localService === false) score += 25;
  if (/compact|basic|pico|eloquence/.test(name)) score -= 45;

  // Language preference: Indian English slightly ahead, then UK/US natural voices
  if (lang === 'en-in') score += 30;
  else if (lang === 'en-gb') score += 22;
  else if (lang === 'en-us') score += 20;
  else score += 10;

  // Avoid old flat desktop fallback voices when better ones exist
  if (/\b(microsoft david|microsoft mark|microsoft zira)\b/.test(name)) {
    score -= 20;
  }

  return score;
}

function findNaturalEnglishVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | undefined {
  let best: SpeechSynthesisVoice | undefined;
  let bestScore = -999;

  for (const voice of voices) {
    const score = scoreVoiceQuality(voice);
    if (score > bestScore) {
      bestScore = score;
      best = voice;
    }
  }

  return best;
}

interface TeluguAffirmationsSectionProps {
  onNavigateTab?: (tab: 'home' | 'dreams' | 'money') => void;
  onScrollToSection?: (sectionId: string) => void;
  onQuickStartFocus?: () => void;
}

export const TeluguAffirmationsSection: React.FC<
  TeluguAffirmationsSectionProps
> = () => {
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(1);
  const [voiceUnsupported, setVoiceUnsupported] = useState<boolean>(false);
  const [showAllDrawer, setShowAllDrawer] = useState<boolean>(false);

  // Editable affirmations state persisted in localStorage
  const [affirmations, setAffirmations] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(AFFIRMATIONS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length === DEFAULT_AFFIRMATION_SLIDES.length) {
          return parsed.map((item, idx) =>
            typeof item === 'string' && item.trim()
              ? item
              : DEFAULT_AFFIRMATION_SLIDES[idx]
          );
        }
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_AFFIRMATION_SLIDES;
  });
  const [editingSlideIdx, setEditingSlideIdx] = useState<number | null>(null);
  const [editDraftText, setEditDraftText] = useState<string>('');

  useEffect(() => {
    try {
      localStorage.setItem(
        AFFIRMATIONS_STORAGE_KEY,
        JSON.stringify(affirmations)
      );
    } catch {
      // ignore storage errors
    }
  }, [affirmations]);

  const openEditSlide = (idx: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setEditingSlideIdx(idx);
    setEditDraftText(affirmations[idx] || '');
  };

  const handleSaveEditedSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSlideIdx === null) return;
    const trimmed = editDraftText.trim();
    if (trimmed) {
      setAffirmations((prev) =>
        prev.map((line, i) => (i === editingSlideIdx ? trimmed : line))
      );
    }
    setEditingSlideIdx(null);
  };

  // Luxury Vision Auto Slideshow state (Money, Gold, Supercar, Luxury + User's own millionaire photo)
  const [userPhotoUrl, setUserPhotoUrl] = useState<string | null>(null);
  const [visionIndex, setVisionIndex] = useState<number>(0);
  const [failedSlides, setFailedSlides] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const speechSessionRef = useRef<number>(0);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const pauseTimerRef = useRef<number | null>(null);

  const visionSlides: VisionSlide[] = userPhotoUrl
    ? [
        { id: 'me', label: 'Me', src: userPhotoUrl, isUserPhoto: true },
        ...DEFAULT_LUXURY_SLIDES,
      ]
    : DEFAULT_LUXURY_SLIDES;

  // Load saved personal millionaire photo from IndexedDB
  useEffect(() => {
    let mounted = true;
    getAllDreamPhotosFromDb().then((photos) => {
      if (mounted && photos[MY_PHOTO_DB_KEY]) {
        setUserPhotoUrl(photos[MY_PHOTO_DB_KEY]);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Auto-advance luxury vision slideshow every 3.5 seconds
  useEffect(() => {
    const count = visionSlides.length;
    if (count <= 1) return;
    const timer = window.setInterval(() => {
      setVisionIndex((prev) => (prev + 1) % count);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [visionSlides.length]);

  const stopSpeech = useCallback(() => {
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
        // ignore cancel errors
      }
    }
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      setVoiceUnsupported(true);
      return;
    }

    const warmVoices = () => {
      window.speechSynthesis.getVoices();
    };
    warmVoices();
    const synth = window.speechSynthesis;
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', warmVoices);
    }

    return () => {
      if (typeof synth.removeEventListener === 'function') {
        synth.removeEventListener('voiceschanged', warmVoices);
      }
      stopSpeech();
    };
  }, [stopSpeech]);

  const beginNaturalPlayback = (startIndex: number) => {
    const sessionId = speechSessionRef.current;

    const speakLineAt = (idx: number) => {
      if (speechSessionRef.current !== sessionId) return;
      if (idx >= affirmations.length) {
        activeUtteranceRef.current = null;
        setIsSpeaking(false);
        return;
      }

      setCurrentSlideIndex(idx);
      const utterance = new SpeechSynthesisUtterance(affirmations[idx]);
      const voices = window.speechSynthesis.getVoices();
      const naturalVoice = findNaturalEnglishVoice(voices);
      if (naturalVoice) {
        utterance.voice = naturalVoice;
        utterance.lang = naturalVoice.lang || 'en-IN';
      } else {
        utterance.lang = 'en-IN';
      }
      utterance.rate = 0.92;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      utterance.onend = () => {
        if (speechSessionRef.current !== sessionId) return;
        if (idx + 1 >= affirmations.length) {
          activeUtteranceRef.current = null;
          setIsSpeaking(false);
          return;
        }
        pauseTimerRef.current = window.setTimeout(() => {
          speakLineAt(idx + 1);
        }, 1400);
      };

      utterance.onerror = () => {
        if (speechSessionRef.current !== sessionId) return;
        activeUtteranceRef.current = null;
        setIsSpeaking(false);
      };

      activeUtteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    };

    speakLineAt(startIndex);
  };

  const startPlaybackFrom = (startIndex: number = 0) => {
    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      setVoiceUnsupported(true);
      return;
    }

    stopSpeech();
    setVoiceUnsupported(false);
    setIsSpeaking(true);

    const existingVoices = window.speechSynthesis.getVoices();
    if (existingVoices.length > 0) {
      beginNaturalPlayback(startIndex);
    } else {
      const sessionId = speechSessionRef.current;
      pauseTimerRef.current = window.setTimeout(() => {
        if (speechSessionRef.current !== sessionId) return;
        beginNaturalPlayback(startIndex);
      }, 150);
    }
  };

  const handleTogglePlay = () => {
    if (isSpeaking) {
      stopSpeech();
      return;
    }
    startPlaybackFrom(0);
  };

  const handlePrevSlide = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const nextIdx = currentSlideIndex <= 1 ? 12 : currentSlideIndex - 1;
    if (isSpeaking) {
      startPlaybackFrom(nextIdx);
    } else {
      setCurrentSlideIndex(nextIdx);
    }
  };

  const handleNextSlide = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const nextIdx = currentSlideIndex >= 12 ? 1 : currentSlideIndex + 1;
    if (isSpeaking) {
      startPlaybackFrom(nextIdx);
    } else {
      setCurrentSlideIndex(nextIdx);
    }
  };

  const handleUserPhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const resized = await resizeImageToMax1200(file);
      await saveDreamPhotoToDb(MY_PHOTO_DB_KEY, resized);
      setUserPhotoUrl(resized);
      setVisionIndex(0);
      setFailedSlides((prev) => ({ ...prev, me: false }));
    } catch {
      // ignore image error
    } finally {
      e.target.value = '';
    }
  };

  const handleRemoveUserPhoto = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await removeDreamPhotoFromDb(MY_PHOTO_DB_KEY);
    setUserPhotoUrl(null);
    setVisionIndex(0);
  };

  const displaySlideNum = currentSlideIndex === 0 ? 0 : currentSlideIndex;
  const formattedSlideNum = String(displaySlideNum).padStart(2, '0');
  const activeText = affirmations[currentSlideIndex] || affirmations[1];

  const slideProgressRatio = Math.max(0.08, currentSlideIndex / 12);
  const ringRadius = 64;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - slideProgressRatio);

  const safeVisionIndex = visionIndex % visionSlides.length;
  const activeVisionSlide = visionSlides[safeVisionIndex] || visionSlides[0];

  return (
    <div className="space-y-4">
      {/* 1. HERO ELECTRIC COBALT BLUE PLAYER CARD (NEON GREEN ACCENT) */}
      <div className="sss-blue-card relative rounded-[30px] px-5 py-6 overflow-hidden">
        <button
          type="button"
          onClick={handleNextSlide}
          aria-label="Next affirmation slide"
          title="Next slide"
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-[#39FF14] text-[#051404] flex items-center justify-center text-sm font-extrabold shadow-[0_0_20px_rgba(57,255,20,0.45)] active:scale-95 transition-transform"
        >
          ↗
        </button>

        <div
          aria-hidden="true"
          className="absolute left-5 right-5 top-1/2 -translate-y-1/2 h-px bg-white/15 pointer-events-none"
        />

        <div className="relative z-10 flex items-center justify-center py-2">
          <div className="relative w-[154px] h-[154px] flex items-center justify-center">
            <svg
              width="154"
              height="154"
              viewBox="0 0 154 154"
              className="absolute inset-0"
            >
              <defs>
                <radialGradient id="playerRingCore" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#040826" stopOpacity="0.96" />
                  <stop offset="72%" stopColor="#0B2274" stopOpacity="0.78" />
                  <stop offset="100%" stopColor="#2E8BFF" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="77" cy="77" r="70" fill="url(#playerRingCore)" />
              <circle
                cx="77"
                cy="77"
                r={ringRadius}
                fill="none"
                stroke="rgba(255,255,255,0.24)"
                strokeWidth="2.5"
                strokeDasharray="2 5.2"
              />
              <circle
                cx="77"
                cy="77"
                r={ringRadius}
                fill="none"
                stroke="#39FF14"
                strokeWidth="2.8"
                strokeDasharray="2 5.2"
                strokeDashoffset={isSpeaking ? ringDashOffset : 0}
                transform="rotate(-90 77 77)"
                className="transition-all duration-500"
              />
            </svg>

            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={isSpeaking ? 'Stop affirmations' : 'Play affirmations'}
              className={`relative z-10 w-16 h-16 rounded-full flex items-center justify-center transition-all active:scale-90 ${
                isSpeaking
                  ? 'bg-[#39FF14] text-[#051404] scale-105 shadow-[0_0_28px_rgba(57,255,20,0.6)]'
                  : 'bg-[#39FF14]/90 hover:bg-[#39FF14] text-[#051404] shadow-[0_0_22px_rgba(57,255,20,0.38)]'
              }`}
            >
              {isSpeaking ? (
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <rect x="6" y="6" width="12" height="12" rx="2.5" />
                </svg>
              ) : (
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="ml-0.5"
                  aria-hidden="true"
                >
                  <polygon points="7 4 20 12 7 20 7 4" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <div className="relative z-10 flex items-end justify-between mt-1">
          <div className="text-[11px] font-medium text-[#B8FFB0]">
            {isSpeaking ? 'Playing · 0.9x' : 'Tap play to listen'}
          </div>
          <div className="text-right">
            <div className="text-[11px] font-medium text-white/80 leading-none">
              Slide
            </div>
            <div className="font-dotmatrix text-2xl text-[#39FF14] leading-none mt-1">
              {formattedSlideNum}
            </div>
          </div>
        </div>
      </div>

      {voiceUnsupported && (
        <div
          role="alert"
          className="px-4 py-2.5 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs font-bold text-center"
        >
          {NO_VOICE_MSG}
        </div>
      )}

      {/* 2. 2-COLUMN BENTO ROW: LEFT AFFIRMATIONS SLIDE + RIGHT LUXURY VISION AUTO-SLIDESHOW */}
      <div className="grid grid-cols-2 gap-3 items-stretch">
        {/* LEFT COLUMN: Neon Dark Pink Affirmation Slide Card */}
        <div
          onClick={handleNextSlide}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleNextSlide();
            }
          }}
          className="rounded-[28px] p-4 flex flex-col justify-between min-h-[304px] cursor-pointer select-none active:scale-[0.99] transition-transform bg-gradient-to-br from-[#2E0720]/95 via-[#1C0515]/95 to-[#0D020A]/98 border border-[#FF2E93]/55 shadow-[0_18px_42px_-12px_rgba(255,46,147,0.38),inset_0_1px_1px_rgba(255,107,181,0.28)]"
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-[#FF8BC4] truncate">
              Affirmations
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11px] font-semibold text-[#FF5CA8] leading-none tabular-nums">
                {displaySlideNum}/12
              </span>
              <button
                type="button"
                onClick={(e) => openEditSlide(currentSlideIndex, e)}
                aria-label="Edit affirmation"
                title="Edit affirmation"
                className="w-6 h-6 rounded-full bg-[#FF2E93]/20 border border-[#FF2E93]/45 text-[#FF8BC4] hover:bg-[#FF2E93] hover:text-white flex items-center justify-center active:scale-90 transition-colors"
              >
                <Pencil className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div
            key={currentSlideIndex}
            className="animate-manifest-card my-auto py-4 px-0.5 text-center"
          >
            <p className="text-[15.5px] sm:text-[16.5px] font-medium leading-[1.55] text-white/95 tracking-tight">
              {activeText}
            </p>
          </div>

          <div
            className="flex items-center justify-between gap-1.5 pt-1"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevSlide}
                aria-label="Previous slide"
                className="w-7 h-7 rounded-full bg-[#FF2E93]/15 hover:bg-[#FF2E93]/30 text-[#FFD0E6] flex items-center justify-center active:scale-90 transition-all"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleNextSlide}
                aria-label="Next slide"
                className="w-7 h-7 rounded-full bg-[#FF2E93]/15 hover:bg-[#FF2E93]/30 text-[#FFD0E6] flex items-center justify-center active:scale-90 transition-all"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleTogglePlay}
              className={`min-h-[34px] px-3.5 rounded-full text-[11px] font-semibold transition-all active:scale-95 ${
                isSpeaking
                  ? 'bg-[#FF2E93] text-white shadow-[0_0_16px_rgba(255,46,147,0.55)]'
                  : 'bg-[#FF2E93]/20 border border-[#FF2E93]/50 text-[#FFC2DE] hover:bg-[#FF2E93]/35'
              }`}
            >
              {isSpeaking ? 'Stop' : 'Listen'}
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Auto Slideshow of Millionaire Photo + Money, Gold, Supercar, Luxury */}
        <div className="flex flex-col gap-2.5 min-h-[304px]">
          <div
            onClick={() =>
              setVisionIndex((prev) => (prev + 1) % visionSlides.length)
            }
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setVisionIndex((prev) => (prev + 1) % visionSlides.length);
              }
            }}
            aria-label="Next luxury vision photo"
            className="relative flex-1 rounded-[24px] overflow-hidden border border-[#39FF14]/25 bg-[#09090E] shadow-[0_18px_38px_rgba(0,0,0,0.65)] cursor-pointer select-none"
          >
            {/* Cross-fading Vision Slides with slow Ken Burns zoom */}
            {visionSlides.map((slide, idx) => {
              const isActive = idx === safeVisionIndex;
              const isFailed = failedSlides[slide.id];
              return (
                <div
                  key={slide.id}
                  className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                    isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
                  }`}
                >
                  {!isFailed ? (
                    <img
                      src={slide.src}
                      alt={`${slide.label} vision`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedSlides((prev) => ({
                          ...prev,
                          [slide.id]: true,
                        }))
                      }
                      className={`w-full h-full object-cover object-center transition-transform duration-[3600ms] ease-out ${
                        isActive ? 'scale-[1.08]' : 'scale-100'
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#0A1F0A] via-[#090B14] to-black flex items-center justify-center">
                      <span className="text-xs font-semibold text-[#39FF14]/70">
                        {slide.label}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Contrast Scrim */}
            <div
              aria-hidden="true"
              className="absolute inset-0 z-20 pointer-events-none bg-gradient-to-t from-black/80 via-black/10 to-black/30"
            />

            {/* Top-Right Upload My Photo Control */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUserPhotoUpload}
              className="hidden"
            />
            <div
              className="absolute top-2.5 right-2.5 z-30 flex items-center gap-1.5"
              onClick={(e) => e.stopPropagation()}
            >
              {activeVisionSlide.isUserPhoto && (
                <button
                  type="button"
                  onClick={handleRemoveUserPhoto}
                  aria-label="Remove my photo"
                  title="Remove my photo"
                  className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white/85 hover:text-white flex items-center justify-center active:scale-90 transition-all"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label={userPhotoUrl ? 'Change my photo' : 'Add my photo'}
                title={userPhotoUrl ? 'Change my photo' : 'Add my photo'}
                className="h-8 px-2.5 rounded-full bg-black/60 backdrop-blur-md border border-[#39FF14]/45 text-[#B8FFB0] hover:text-white text-[10px] font-semibold flex items-center gap-1 active:scale-90 transition-all"
              >
                <Camera className="w-3 h-3" />
                <span>{userPhotoUrl ? 'Photo' : 'Add me'}</span>
              </button>
            </div>

            {/* Bottom Label + Progress Bars */}
            <div className="absolute bottom-2.5 left-3 right-3 z-30 flex items-end justify-between gap-2 pointer-events-none">
              <span className="text-[11px] font-semibold tracking-wide text-white">
                {activeVisionSlide.label}
              </span>
              <div className="flex items-center gap-1">
                {visionSlides.map((s, idx) => (
                  <span
                    key={s.id}
                    className={`h-[3px] rounded-full transition-all duration-300 ${
                      idx === safeVisionIndex
                        ? 'w-4 bg-[#39FF14] shadow-[0_0_8px_rgba(57,255,20,0.8)]'
                        : 'w-1.5 bg-white/35'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAllDrawer((prev) => !prev)}
            className="w-full min-h-[44px] px-3 py-2 rounded-full bg-[#0C0C14]/95 border border-[#39FF14]/35 backdrop-blur-xl flex items-center justify-between gap-1.5 text-white shadow-[0_10px_28px_rgba(0,0,0,0.75)] active:scale-[0.98] transition-transform"
          >
            <span
              aria-hidden="true"
              className="flex items-center gap-[2px] shrink-0"
            >
              <span className="w-[1px] h-2 bg-[#39FF14]/60" />
              <span className="w-[1px] h-3 bg-[#39FF14]" />
              <span className="w-[1px] h-2 bg-[#39FF14]/60" />
            </span>

            <span className="text-[10px] font-bold tracking-[0.06em] uppercase whitespace-nowrap truncate">
              MONEY AFFIRMATIONS
            </span>

            <span
              aria-hidden="true"
              className="flex items-center gap-[2px] shrink-0"
            >
              <span className="w-[1px] h-2 bg-[#39FF14]/60" />
              <span className="w-[1px] h-3 bg-[#39FF14]" />
              <span className="w-[1px] h-2 bg-[#39FF14]/60" />
            </span>
          </button>
        </div>
      </div>

      {/* EXPANDED LIST OF ALL 12 ENGLISH AFFIRMATIONS (Neon Dark Pink) */}
      {showAllDrawer && (
        <section className="rounded-[28px] p-4 space-y-2.5 animate-manifest-card bg-gradient-to-br from-[#2B071E]/95 via-[#180412]/95 to-[#0B0208]/98 border border-[#FF2E93]/45 shadow-[0_18px_42px_-12px_rgba(255,46,147,0.3)]">
          <div className="flex items-center justify-between gap-2 pb-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#FF5CA8]">
              All 12 Affirmations
            </h3>
            <button
              type="button"
              onClick={() => setShowAllDrawer(false)}
              className="text-xs font-semibold text-white/60 hover:text-white"
            >
              Hide
            </button>
          </div>

          <div
            onClick={() => startPlaybackFrom(0)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                startPlaybackFrom(0);
              }
            }}
            className={`flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2 text-xs transition-all cursor-pointer ${
              currentSlideIndex === 0
                ? 'bg-[#FF2E93]/20 border border-[#FF2E93]/65 text-white font-bold'
                : 'bg-white/[0.04] border border-white/10 text-white/75'
            }`}
          >
            <span className="flex-1 min-w-0">0. {affirmations[0]}</span>
            <button
              type="button"
              onClick={(e) => openEditSlide(0, e)}
              aria-label="Edit intro affirmation"
              className="w-6 h-6 rounded-full bg-[#FF2E93]/20 text-[#FF8BC4] hover:bg-[#FF2E93] hover:text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <Pencil className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2">
            {affirmations.slice(1).map((line, offsetIdx) => {
              const lineNum = offsetIdx + 1;
              const isActive = currentSlideIndex === lineNum;
              return (
                <div
                  key={lineNum}
                  onClick={() => {
                    setCurrentSlideIndex(lineNum);
                    if (isSpeaking) {
                      startPlaybackFrom(lineNum);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setCurrentSlideIndex(lineNum);
                      if (isSpeaking) startPlaybackFrom(lineNum);
                    }
                  }}
                  className={`w-full text-left flex items-start gap-2.5 rounded-2xl px-3.5 py-2.5 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#FF2E93]/20 border border-[#FF2E93]/65 text-white shadow-[0_0_16px_rgba(255,46,147,0.22)]'
                      : 'bg-white/[0.04] border border-white/10 text-white/80 hover:bg-white/[0.08]'
                  }`}
                >
                  <span
                    className={`font-dotmatrix text-xs w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      isActive
                        ? 'bg-[#FF2E93] text-white font-bold'
                        : 'bg-white/10 text-white/60'
                    }`}
                  >
                    {lineNum}
                  </span>
                  <span
                    className={`flex-1 min-w-0 text-[13px] leading-relaxed ${
                      isActive ? 'font-bold text-white' : 'font-medium'
                    }`}
                  >
                    {line}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => openEditSlide(lineNum, e)}
                    aria-label={`Edit affirmation ${lineNum}`}
                    className="w-6 h-6 rounded-full bg-[#FF2E93]/15 text-[#FF8BC4] hover:bg-[#FF2E93] hover:text-white flex items-center justify-center shrink-0 mt-0.5 transition-colors"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* EDIT AFFIRMATION MODAL */}
      {editingSlideIdx !== null && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-5">
          <form
            onSubmit={handleSaveEditedSlide}
            className="w-full max-w-sm rounded-[28px] bg-gradient-to-br from-[#2B071E] via-[#170411] to-[#090207] border border-[#FF2E93]/55 p-5 space-y-4 shadow-[0_24px_60px_rgba(255,46,147,0.3)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                Edit Affirmation {editingSlideIdx === 0 ? '(Intro)' : `#${editingSlideIdx}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingSlideIdx(null)}
                className="text-xs font-semibold text-white/55 hover:text-white"
              >
                Cancel
              </button>
            </div>

            <textarea
              rows={4}
              value={editDraftText}
              onChange={(e) => setEditDraftText(e.target.value)}
              placeholder="Write your affirmation..."
              className="w-full rounded-2xl bg-black/40 border border-[#FF2E93]/40 p-3.5 text-sm font-medium text-white placeholder:text-white/35 focus:outline-none focus:border-[#FF5CA8]"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setEditingSlideIdx(null)}
                className="min-h-[42px] rounded-full bg-white/[0.08] border border-white/15 text-xs font-bold text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[42px] rounded-full bg-[#FF2E93] text-white text-xs font-extrabold shadow-[0_0_20px_rgba(255,46,147,0.45)]"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
