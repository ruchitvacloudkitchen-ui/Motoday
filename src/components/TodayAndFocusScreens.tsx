import React, { useState, useEffect, useRef } from 'react';
import { Check, Bell, Calendar, Pause, Play } from 'lucide-react';
import {
  DailyTask,
  TimeThemeMode,
  MustDoBoxItem,
  FOCUS_QUOTES,
  MANIFESTATION_CARDS,
} from '../data/ruchitvaData';
import {
  playCoinSound,
  playGentleTaskAlert,
  playSoftPopSound,
  playStepChime,
  playLoudAlarmSound,
  downloadAlarmIcsFile,
  setCalmMusicPlaying,
} from '../utils/soundAndVoice';
import {
  NatureLandscapeHeader,
  ManifestationBanner,
  MeditatingPersonSVG,
  CakeProgressCard,
} from './CartoonIllustrations';

interface HomeScreenProps {
  tasks: DailyTask[];
  onUpdateTask: (id: string, updates: Partial<DailyTask>) => void;
  mustDos: MustDoBoxItem[];
  onUpdateMustDo: (id: string, updates: Partial<MustDoBoxItem>) => void;
  onCompleteFirstMustDo: () => void;
  mustDosDoneToday: number;
  manifestIndex: number;
  onAdvanceManifestCard: () => void;
  streak: number;
  points: number;
  theme: TimeThemeMode;
  onAwardPoints: (pts: number) => void;
  onTriggerConfetti: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  tasks,
  onUpdateTask,
  mustDos,
  onUpdateMustDo,
  onCompleteFirstMustDo,
  mustDosDoneToday,
  manifestIndex,
  onAdvanceManifestCard,
  streak,
  points,
  theme,
  onAwardPoints,
  onTriggerConfetti,
}) => {
  const isNight = theme === 'night';
  const [currentTimeDate, setCurrentTimeDate] = useState<Date>(
    () => new Date()
  );
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  // Full-Screen Focus Mode state
  const [focusTask, setFocusTask] = useState<DailyTask | null>(null);
  const [focusSecondsLeft, setFocusSecondsLeft] = useState<number>(25 * 60);
  const [focusPaused, setFocusPaused] = useState<boolean>(false);
  const [distractionCount, setDistractionCount] = useState<number>(0);
  const [breathePhase, setBreathePhase] = useState<'Breathe In' | 'Breathe Out'>(
    'Breathe In'
  );

  // 3 Must-Dos Reminder Time Picker & Active Alarm state
  const [activeRemindBoxId, setActiveRemindBoxId] = useState<string | null>(
    null
  );
  const [remindMode, setRemindMode] = useState<'1h' | 'evening' | 'custom'>(
    '1h'
  );
  const [customTimeVal, setCustomTimeVal] = useState<string>('18:00');
  const [notifBannerMsg, setNotifBannerMsg] = useState<string | null>(null);
  const [ringingMustDo, setRingingMustDo] = useState<MustDoBoxItem | null>(
    null
  );
  const [allThreeCelebrated, setAllThreeCelebrated] = useState<boolean>(false);

  const lastAlertedTaskIdRef = useRef<string | null>(null);

  // Update phone clock every 15 seconds
  useEffect(() => {
    const checkClock = () => setCurrentTimeDate(new Date());
    checkClock();
    const interval = setInterval(checkClock, 15000);
    return () => clearInterval(interval);
  }, []);

  // Live timer tick every second for running tasks AND reminder alarm check
  useEffect(() => {
    const interval = setInterval(() => {
      const nowMs = Date.now();
      setNowTick(nowMs);

      for (const item of mustDos) {
        if (
          !item.done &&
          item.reminderAtMs &&
          !item.reminderTriggered &&
          nowMs >= item.reminderAtMs
        ) {
          onUpdateMustDo(item.id, { reminderTriggered: true });
          setRingingMustDo(item);
          playLoudAlarmSound();

          if (
            typeof window !== 'undefined' &&
            'Notification' in window &&
            Notification.permission === 'granted'
          ) {
            try {
              new Notification('⏰ Must-Do Reminder', {
                body: item.text || `Must-Do #${item.boxNumber}`,
              });
            } catch {
              // ignore notification error
            }
          }
          break;
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [mustDos, onUpdateMustDo]);

  // Determine 3 Task Cards: NOW, NEXT, NEXT AFTER
  const currentTotalMins =
    currentTimeDate.getHours() * 60 + currentTimeDate.getMinutes();

  let clockSlotIndex = -1;
  for (let i = 0; i < tasks.length; i++) {
    const start = tasks[i].startMins;
    const nextStart =
      i + 1 < tasks.length ? tasks[i + 1].startMins : 24 * 60 + 60;
    if (currentTotalMins >= start && currentTotalMins < nextStart) {
      clockSlotIndex = i;
      break;
    }
  }
  if (clockSlotIndex === -1 && tasks.length > 0) {
    clockSlotIndex = 0;
  }

  let nowIndex = tasks.findIndex((t) => t.status === 'processing');
  if (nowIndex === -1) {
    const fromClock = tasks.findIndex(
      (t, idx) =>
        idx >= clockSlotIndex &&
        t.status !== 'completed' &&
        t.status !== 'cancelled'
    );
    if (fromClock !== -1) {
      nowIndex = fromClock;
    } else {
      const anyOpen = tasks.findIndex(
        (t) => t.status !== 'completed' && t.status !== 'cancelled'
      );
      nowIndex = anyOpen !== -1 ? anyOpen : clockSlotIndex;
    }
  }

  const currentTask = tasks[nowIndex] || tasks[0];
  const nextTask =
    tasks[(nowIndex + 1) % Math.max(1, tasks.length)] || tasks[0];
  const nextAfterTask =
    tasks[(nowIndex + 2) % Math.max(1, tasks.length)] || tasks[0];

  const rawDiffMins = nextTask ? nextTask.startMins - currentTotalMins : 25;
  const minsUntilNext =
    rawDiffMins > 0 && rawDiffMins < 360 ? rawDiffMins : 25;

  // Gentle sound & small vibration when a new task window starts
  useEffect(() => {
    if (!currentTask) return;
    if (lastAlertedTaskIdRef.current === null) {
      lastAlertedTaskIdRef.current = currentTask.id;
      return;
    }
    if (lastAlertedTaskIdRef.current !== currentTask.id) {
      lastAlertedTaskIdRef.current = currentTask.id;
      playGentleTaskAlert();
    }
  }, [currentTask?.id]);

  // Focus Mode countdown + breathing text toggle
  useEffect(() => {
    if (!focusTask || focusPaused) return;
    const interval = setInterval(() => {
      setFocusSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [focusTask, focusPaused]);

  useEffect(() => {
    if (!focusTask) return;
    const breathInterval = setInterval(() => {
      setBreathePhase((prev) =>
        prev === 'Breathe In' ? 'Breathe Out' : 'Breathe In'
      );
    }, 3500);
    return () => clearInterval(breathInterval);
  }, [focusTask]);

  // Count how many times the user leaves the app during Focus Mode
  useEffect(() => {
    if (!focusTask) return;
    const handleVisibility = () => {
      if (document.hidden) {
        setDistractionCount((c) => c + 1);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [focusTask]);

  const formatRunningTime = (startedAt?: number) => {
    if (!startedAt) return '00:00';
    const secs = Math.max(0, Math.floor((nowTick - startedAt) / 1000));
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Start button on NOW card
  const handleStartNowTask = (task: DailyTask) => {
    playGentleTaskAlert();
    setCalmMusicPlaying(true);
    const startedTime = task.startedAt || Date.now();
    onUpdateTask(task.id, {
      status: 'processing',
      startedAt: startedTime,
      rescheduledTo: undefined,
    });
    setFocusTask({ ...task, status: 'processing', startedAt: startedTime });
    setFocusSecondsLeft(25 * 60);
    setFocusPaused(false);
    setDistractionCount(0);
  };

  // Done button (cards slide up: NEXT becomes NOW!)
  const handleDoneTask = (task: DailyTask, fromFocusMode: boolean = false) => {
    setCalmMusicPlaying(false);
    playCoinSound();
    onTriggerConfetti();
    const wasAlreadyDone = task.status === 'completed';
    onUpdateTask(task.id, {
      status: 'completed',
      minutesTaken: 25,
    });
    if (!wasAlreadyDone) {
      onAwardPoints(fromFocusMode ? 20 : 10);
    } else if (fromFocusMode) {
      onAwardPoints(20);
    }
    setFocusTask(null);
  };

  // Must-Do Box text edit
  const handleMustDoTextChange = (
    boxId: string,
    rawVal: string,
    maxWords: number
  ) => {
    const words = rawVal.trim().split(/\s+/);
    if (words.length > maxWords && rawVal.endsWith(' ')) {
      return;
    }
    const capped =
      words.length > maxWords ? words.slice(0, maxWords).join(' ') : rawVal;
    onUpdateMustDo(boxId, { text: capped });
  };

  // Must-Do Checkbox tick
  const handleToggleMustDo = (box: MustDoBoxItem) => {
    const nextDone = !box.done;
    onUpdateMustDo(box.id, { done: nextDone });

    if (nextDone) {
      playCoinSound();
      onTriggerConfetti();
      onAwardPoints(10);

      const newDoneCount =
        mustDosDoneToday +
        (box.boxNumber === 1
          ? 1
          : mustDos.filter((m) => m.id !== box.id && m.done).length + 1);

      if (
        (newDoneCount >= 3 ||
          mustDos.filter((m) => m.id !== box.id).every((m) => m.done)) &&
        !allThreeCelebrated
      ) {
        setAllThreeCelebrated(true);
        setTimeout(() => {
          onTriggerConfetti();
          onAwardPoints(20);
        }, 420);
      }

      if (box.boxNumber === 1) {
        setTimeout(() => {
          onCompleteFirstMustDo();
        }, 360);
      }
    }
  };

  // Calculate target timestamp for Must-Do Reminder
  const computeReminderTimestamp = (): { ms: number; label: string } => {
    const now = new Date();
    if (remindMode === '1h') {
      const target = new Date(now.getTime() + 60 * 60 * 1000);
      return {
        ms: target.getTime(),
        label: target.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        }),
      };
    }
    if (remindMode === 'evening') {
      const target = new Date();
      target.setHours(18, 0, 0, 0);
      if (target.getTime() <= now.getTime()) {
        target.setTime(now.getTime() + 2 * 60 * 60 * 1000);
      }
      return {
        ms: target.getTime(),
        label: target.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        }),
      };
    }
    const [hh, mm] = (customTimeVal || '18:00').split(':').map(Number);
    const target = new Date();
    target.setHours(hh || 18, mm || 0, 0, 0);
    if (target.getTime() <= now.getTime()) {
      target.setDate(target.getDate() + 1);
    }
    return {
      ms: target.getTime(),
      label: target.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      }),
    };
  };

  const handleSetReminder = async (box: MustDoBoxItem) => {
    playStepChime();
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'default'
    ) {
      setNotifBannerMsg(
        'Allow notifications so your Must-Do alarm rings on time.'
      );
      try {
        await Notification.requestPermission();
      } catch {
        // ignore permission errors
      }
      setTimeout(() => setNotifBannerMsg(null), 3500);
    }

    const { ms, label } = computeReminderTimestamp();
    onUpdateMustDo(box.id, {
      reminderAtMs: ms,
      reminderLabel: label,
      reminderTriggered: false,
    });
    setActiveRemindBoxId(null);
  };

  const doneCount = tasks.filter((t) => t.status === 'completed').length;
  const focusMM = String(Math.floor(focusSecondsLeft / 60)).padStart(2, '0');
  const focusSS = String(focusSecondsLeft % 60).padStart(2, '0');
  const quoteLine = FOCUS_QUOTES[doneCount % FOCUS_QUOTES.length];

  // Dot-Matrix Date display for Reference Hero Blue Card
  const dayNumLabel = String(currentTimeDate.getDate()).padStart(2, '0');
  const monthShortLabel = currentTimeDate.toLocaleDateString('en-US', {
    month: 'short',
  });
  const weekdayLabel = currentTimeDate.toLocaleDateString('en-US', {
    weekday: 'short',
  });

  // Focus Mode circular SVG dotted arc progress
  const focusTotal = 25 * 60;
  const focusProgress = Math.max(
    0,
    Math.min(1, (focusTotal - focusSecondsLeft) / focusTotal)
  );
  const arcR = 114;
  const arcCirc = 2 * Math.PI * arcR;
  const arcDashOffset = arcCirc * (1 - Math.max(0.08, focusProgress));
  const thumbAngleRad =
    (-90 + Math.max(0.08, focusProgress) * 360) * (Math.PI / 180);
  const thumbX = 132 + arcR * Math.cos(thumbAngleRad);
  const thumbY = 132 + arcR * Math.sin(thumbAngleRad);

  // Segmented progress meter for Today's 3 Must-Dos
  const completedMustDosCount = Math.min(3, mustDosDoneToday);
  const totalSegments = 18;
  const filledSegments = Math.round((completedMustDosCount / 3) * totalSegments);
  const mustDosLeft = Math.max(0, 3 - completedMustDosCount);

  return (
    <div className="space-y-4 pb-28">
      {/* ====================================================================
          FULL-SCREEN REMINDER ALARM CARD
          ==================================================================== */}
      {ringingMustDo && (
        <div className="fixed inset-0 z-50 sss-canvas text-white flex flex-col items-center justify-center p-6 text-center">
          <div className="w-full max-w-xs rounded-[34px] sss-blue-card p-7 space-y-6 shadow-2xl">
            <div className="w-16 h-16 mx-auto rounded-full bg-white/15 border border-white/30 flex items-center justify-center text-3xl animate-bounce">
              ⏰
            </div>

            <div className="space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-widest text-sky-200">
                MUST-DO #{ringingMustDo.boxNumber} ALARM
              </span>
              <h2 className="text-3xl font-extrabold leading-snug">
                {ringingMustDo.text || `Must-Do #${ringingMustDo.boxNumber}`}
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => {
                  playStepChime();
                  const snoozeMs = Date.now() + 10 * 60 * 1000;
                  const snoozeLabel = new Date(snoozeMs).toLocaleTimeString(
                    'en-US',
                    { hour: 'numeric', minute: '2-digit' }
                  );
                  onUpdateMustDo(ringingMustDo.id, {
                    reminderAtMs: snoozeMs,
                    reminderLabel: snoozeLabel,
                    reminderTriggered: false,
                  });
                  setRingingMustDo(null);
                }}
                className="min-h-[48px] py-3.5 rounded-full bg-white/15 border border-white/25 text-white font-bold text-sm active:scale-95 transition-transform"
              >
                Snooze 10 min
              </button>

              <button
                onClick={() => {
                  handleToggleMustDo(ringingMustDo);
                  setRingingMustDo(null);
                }}
                className="min-h-[48px] py-3.5 rounded-full bg-white text-[#09090B] font-extrabold text-sm shadow-lg active:scale-95 transition-transform"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          DEEP FOCUS MODE (FULL SCREEN — Electric Dotted Halo Ring)
          ==================================================================== */}
      {focusTask && (
        <div className="fixed inset-0 z-50 dusk-canvas text-white flex flex-col items-center justify-between px-6 py-8 text-center">
          <div className="w-full max-w-sm flex items-center justify-between">
            <button
              onClick={() => {
                setCalmMusicPlaying(false);
                setFocusTask(null);
              }}
              className="w-11 h-11 rounded-full dusk-glass flex items-center justify-center text-white text-sm font-bold active:scale-95 transition-transform"
              aria-label="Minimize focus"
            >
              ‹
            </button>

            <div className="px-3.5 py-1.5 rounded-full dusk-glass text-xs font-bold tracking-wide">
              {distractionCount === 0
                ? '✨ Zero distractions'
                : `${distractionCount} distraction${
                    distractionCount > 1 ? 's' : ''
                  }`}
            </div>

            <button
              onClick={() => handleDoneTask(focusTask, true)}
              className="h-11 px-4 rounded-full bg-white text-[#09090B] text-xs font-extrabold shadow-md active:scale-95 transition-transform"
            >
              Done +20
            </button>
          </div>

          <div className="my-auto flex flex-col items-center justify-center space-y-5">
            <div className="relative w-[264px] h-[264px] flex items-center justify-center">
              <div
                className={`absolute inset-6 rounded-full bg-[#2E8BFF]/30 blur-2xl ${
                  focusPaused ? '' : 'animate-breathe'
                }`}
              />

              <svg
                width="264"
                height="264"
                viewBox="0 0 264 264"
                className="absolute inset-0"
              >
                <circle
                  cx="132"
                  cy="132"
                  r={arcR}
                  fill="none"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="3"
                  strokeDasharray="2 7"
                />
                <circle
                  cx="132"
                  cy="132"
                  r={arcR}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={arcCirc}
                  strokeDashoffset={arcDashOffset}
                  transform="rotate(-90 132 132)"
                />
                <circle cx={thumbX} cy={thumbY} r="7" fill="#FFFFFF" />
              </svg>

              <div className="relative z-10 flex flex-col items-center justify-center space-y-1.5">
                <MeditatingPersonSVG />
                <span className="font-dotmatrix text-4xl font-bold tracking-tight">
                  {focusMM}:{focusSS}
                </span>
                <span className="text-xs font-semibold text-white/75 tracking-wider uppercase">
                  {focusPaused ? 'Paused' : breathePhase}
                </span>
              </div>
            </div>

            <div className="space-y-1 max-w-xs">
              <h2 className="text-2xl font-bold leading-snug">
                {focusTask.title}
              </h2>
              <p className="text-xs font-medium text-white/65">{quoteLine}</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-6 pb-3">
            <button
              onClick={() => setFocusSecondsLeft((s) => Math.max(0, s - 60))}
              className="w-12 h-12 rounded-full dusk-glass text-xs font-bold flex items-center justify-center active:scale-95 transition-transform"
              title="-1 min"
            >
              -1m
            </button>

            <button
              onClick={() => {
                const nextPaused = !focusPaused;
                setFocusPaused(nextPaused);
                setCalmMusicPlaying(!nextPaused);
              }}
              aria-label={focusPaused ? 'Resume' : 'Pause'}
              className="w-16 h-16 rounded-full bg-white text-[#09090B] flex items-center justify-center shadow-[0_12px_30px_rgba(46,139,255,0.4)] active:scale-95 transition-transform"
            >
              {focusPaused ? (
                <Play className="w-7 h-7 fill-current ml-0.5" />
              ) : (
                <Pause className="w-7 h-7 fill-current" />
              )}
            </button>

            <button
              onClick={() => setFocusSecondsLeft((s) => s + 300)}
              className="w-12 h-12 rounded-full dusk-glass text-xs font-bold flex items-center justify-center active:scale-95 transition-transform"
              title="+5 min"
            >
              +5m
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          1. CLEAN DARK OBSIDIAN HEADER
          ==================================================================== */}
      <NatureLandscapeHeader theme={theme} streak={streak} />

      {/* ====================================================================
          2. MANIFESTATION / AFFIRMATIONS BANNER (With Listen / Stop Speech)
          ==================================================================== */}
      <ManifestationBanner
        theme={theme}
        cards={MANIFESTATION_CARDS}
        currentIndex={manifestIndex}
        onAdvanceCard={onAdvanceManifestCard}
        onPlayPop={playSoftPopSound}
      />

      {/* ====================================================================
          3. REFERENCE HERO ELECTRIC COBALT-BLUE GLOW CARD (SCHEDULE)
          Mirrors "Upcoming Payments" with Dotted Halo Ring & Dot-Matrix Numerals
          ==================================================================== */}
      <div
        key={currentTask?.id}
        className="animate-manifest-card sss-blue-card rounded-[30px] p-5 space-y-4"
      >
        {/* Top Row: Title + White Circular "↗" Focus Trigger */}
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-sm font-semibold text-white/90">
              Current Mission
            </span>
          </div>

          {currentTask && (
            <button
              type="button"
              onClick={() => handleStartNowTask(currentTask)}
              aria-label="Start focus mode"
              title="Start focus"
              className="w-10 h-10 rounded-full bg-white text-[#09090B] flex items-center justify-center text-sm font-extrabold shadow-md active:scale-95 transition-transform"
            >
              ↗
            </button>
          )}
        </div>

        {/* Middle 3-Part Visual: Left (NOW & NEXT) | Center (Dotted Halo Ring) | Right (Dot-Matrix Date) */}
        <div className="flex items-center justify-between gap-3">
          {/* Left: NOW & NEXT task names */}
          <div className="min-w-0 flex-1 space-y-3">
            {currentTask && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-sky-200/90">
                  NOW · {currentTask.time}
                </div>
                <div className="text-lg font-bold text-white leading-tight truncate mt-0.5">
                  {currentTask.title}
                </div>
                <div className="text-[11px] font-medium text-white/70 truncate">
                  {currentTask.benefit}
                </div>
              </div>
            )}

            {nextTask && (
              <div className="pt-1 border-t border-white/15">
                <div className="text-[10px] font-semibold text-sky-100/75">
                  NEXT IN {minsUntilNext}M · {nextTask.time}
                </div>
                <div className="text-xs font-semibold text-white/90 truncate mt-0.5">
                  {nextTask.title}
                </div>
              </div>
            )}
          </div>

          {/* Center-Right: Glowing Dotted Circular Halo Ring + Dot-Matrix Date */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="relative w-24 h-24 flex items-center justify-center">
              <svg width="96" height="96" viewBox="0 0 96 96">
                <defs>
                  <radialGradient id="blueRingCore" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#050B2E" stopOpacity="0.95" />
                    <stop offset="75%" stopColor="#0D2578" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#2E8BFF" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx="48" cy="48" r="42" fill="url(#blueRingCore)" />
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  fill="none"
                  stroke="rgba(255,255,255,0.85)"
                  strokeWidth="2.5"
                  strokeDasharray="2 5.5"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-dotmatrix text-xl text-white leading-none">
                  {currentTask?.status === 'processing'
                    ? formatRunningTime(currentTask.startedAt)
                    : dayNumLabel}
                </span>
                <span className="text-[10px] font-semibold text-sky-100/80 mt-1">
                  {currentTask?.status === 'processing'
                    ? 'Active'
                    : `${monthShortLabel} · ${weekdayLabel}`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Action Row + Next After Peek */}
        {currentTask && (
          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              {currentTask.status !== 'processing' && (
                <button
                  onClick={() => handleStartNowTask(currentTask)}
                  className="min-h-[40px] px-5 rounded-full bg-white text-[#09090B] text-xs font-extrabold shadow-sm active:scale-95 transition-transform"
                >
                  Start
                </button>
              )}
              <button
                onClick={() => handleDoneTask(currentTask, false)}
                className="min-h-[40px] px-5 rounded-full bg-white/15 border border-white/25 text-white text-xs font-bold backdrop-blur-md active:scale-95 transition-transform"
              >
                Done
              </button>
            </div>

            {nextAfterTask && (
              <div className="text-right min-w-0">
                <div className="text-[10px] font-medium text-white/60">
                  Later · {nextAfterTask.time}
                </div>
                <div className="text-[11px] font-semibold text-white/85 truncate max-w-[130px]">
                  {nextAfterTask.title}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ====================================================================
          4. REFERENCE 2-COLUMN BENTO ROW (Smoke Points Card + Magenta Focus)
          ==================================================================== */}
      <CakeProgressCard
        points={points}
        doneCount={doneCount}
        totalCount={tasks.length}
        isNight={isNight}
        onQuickStartFocus={() => currentTask && handleStartNowTask(currentTask)}
      />

      {/* ====================================================================
          5. DARK FROSTED OBSIDIAN CARD: "TODAY'S 3 MUST-DOS"
          ==================================================================== */}
      <section className="sss-smoke-card rounded-[28px] p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold tracking-tight text-white leading-tight">
              Today&apos;s 3 Must-Dos
            </h3>
            <p className="text-[11px] font-medium text-white/50">
              Tap text to edit · Tap picture to add photo
            </p>
          </div>

          <div className="px-3 py-1.5 rounded-full bg-white/[0.08] border border-white/15 text-xs font-bold text-white shrink-0 tabular-nums">
            {mustDosDoneToday >= 3 || mustDos.every((m) => m.done)
              ? 'All 3 Done 🎉'
              : `${completedMustDosCount}/3 done`}
          </div>
        </div>

        {/* Segmented Vertical Bar Progress Meter */}
        <div className="flex items-center justify-between gap-3 px-0.5">
          <div className="flex items-center gap-1 flex-1">
            {Array.from({ length: totalSegments }).map((_, idx) => (
              <span
                key={idx}
                className={`h-3.5 flex-1 rounded-full transition-colors duration-300 ${
                  idx < filledSegments
                    ? 'bg-[#2E8BFF] shadow-[0_0_8px_rgba(46,139,255,0.6)]'
                    : 'bg-white/12'
                }`}
              />
            ))}
          </div>
          <span className="font-dotmatrix text-xs text-white/75 shrink-0">
            {mustDosLeft === 0 ? '+20 PTS' : `${mustDosLeft} LEFT`}
          </span>
        </div>

        {notifBannerMsg && (
          <div className="px-4 py-2 rounded-2xl bg-sky-500/20 border border-sky-400/35 text-sky-100 text-xs font-bold">
            {notifBannerMsg}
          </div>
        )}

        {/* BOX 1: BIG FULL-WIDTH BOX ("NOW") */}
        {mustDos[0] &&
          (() => {
            const box1 = mustDos[0];
            const box1Bg = box1.done
              ? 'bg-emerald-950/70 border border-emerald-400/45 text-emerald-50'
              : 'bg-gradient-to-br from-[#0F2C7A]/80 via-[#0C1946]/85 to-[#080B18]/95 border border-sky-400/30 text-white';

            const handleBox1PhotoChange = (
              e: React.ChangeEvent<HTMLInputElement>
            ) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                const img = new Image();
                img.onload = () => {
                  const maxDim = 420;
                  const scale = Math.min(
                    1,
                    maxDim / Math.max(img.width, img.height)
                  );
                  const canvas = document.createElement('canvas');
                  canvas.width = Math.round(img.width * scale);
                  canvas.height = Math.round(img.height * scale);
                  const ctx = canvas.getContext('2d');
                  if (ctx) {
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
                    onUpdateMustDo(box1.id, { photoDataUrl: dataUrl });
                    playStepChime();
                  }
                };
                img.src = reader.result as string;
              };
              reader.readAsDataURL(file);
            };

            return (
              <div
                key={box1.id}
                className={`animate-manifest-card relative rounded-[24px] p-4 overflow-hidden transition-all ${box1Bg}`}
              >
                <div className="flex items-stretch justify-between gap-3">
                  <div className="flex-1 flex flex-col justify-between min-w-0 z-10 space-y-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-3 py-1 rounded-full bg-white text-[#09090B] text-[10px] font-extrabold tracking-wider">
                        NOW
                      </span>

                      {box1.carryOverText && !box1.done && (
                        <button
                          onClick={() =>
                            onUpdateMustDo(box1.id, {
                              text: box1.carryOverText,
                              carryOverText: undefined,
                            })
                          }
                          className="px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[10px] font-bold"
                        >
                          Carry over?
                        </button>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      <input
                        type="text"
                        value={box1.text}
                        onChange={(e) =>
                          handleMustDoTextChange(box1.id, e.target.value, 8)
                        }
                        placeholder="Tap to type must-do (up to 8 words)..."
                        className={`w-full bg-transparent text-lg sm:text-xl font-bold text-white leading-tight focus:outline-none placeholder:text-white/40 ${
                          box1.done ? 'line-through opacity-70' : ''
                        }`}
                      />

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleMustDo(box1)}
                          aria-label="Complete NOW Must-Do"
                          className={`w-11 h-11 rounded-full border flex items-center justify-center transition-all active:scale-90 ${
                            box1.done
                              ? 'bg-emerald-500 border-emerald-400 text-white'
                              : 'bg-white border-white text-[#09090B] hover:bg-sky-100'
                          }`}
                        >
                          <Check className="w-5 h-5 stroke-[3]" />
                        </button>

                        <button
                          onClick={() =>
                            setActiveRemindBoxId(
                              activeRemindBoxId === box1.id ? null : box1.id
                            )
                          }
                          className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-full bg-white/10 border border-white/20 text-white text-xs font-bold backdrop-blur-md active:scale-95 transition-transform"
                        >
                          <Bell className="w-3.5 h-3.5" />
                          <span>
                            {box1.reminderLabel
                              ? `⏰ ${box1.reminderLabel}`
                              : '⏰ Remind'}
                          </span>
                        </button>

                        {box1.done && (
                          <span className="text-xs font-bold text-emerald-300">
                            +10 pts
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Organic Blob Picture Area */}
                  <label
                    title="Tap to add or change photo"
                    style={{
                      borderRadius: '54% 46% 42% 58% / 52% 48% 52% 48%',
                    }}
                    className="relative w-24 h-24 sm:w-28 sm:h-28 bg-white/10 border border-white/25 shadow-inner flex flex-col items-center justify-center shrink-0 cursor-pointer overflow-hidden self-center active:scale-95 transition-transform"
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBox1PhotoChange}
                      className="hidden"
                    />
                    {box1.photoDataUrl ? (
                      <img
                        src={box1.photoDataUrl}
                        alt="NOW Must-Do"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <>
                        <span className="text-3xl select-none">
                          {box1.emoji || '🍲'}
                        </span>
                        <span className="text-[9px] font-bold uppercase tracking-wider text-white/60 mt-0.5">
                          + Photo
                        </span>
                      </>
                    )}
                  </label>
                </div>
              </div>
            );
          })()}

        {/* TWO SMALL BOXES SIDE BY SIDE: NEXT & AFTER */}
        <div className="grid grid-cols-2 gap-3">
          {mustDos.slice(1, 3).map((box, idx) => {
            const label = idx === 0 ? 'NEXT' : 'AFTER';
            const defaultEmoji = idx === 0 ? '💬' : '💰';
            const cardBg = box.done
              ? 'bg-emerald-950/70 border border-emerald-400/45 text-emerald-50'
              : idx === 0
              ? 'bg-white/[0.05] border border-white/15 text-white'
              : 'bg-[#431032]/55 border border-pink-400/25 text-white';

            const handleSmallPhotoChange = (
              e: React.ChangeEvent<HTMLInputElement>
            ) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                const img = new Image();
                img.onload = () => {
                  const maxDim = 360;
                  const scale = Math.min(
                    1,
                    maxDim / Math.max(img.width, img.height)
                  );
                  const canvas = document.createElement('canvas');
                  canvas.width = Math.round(img.width * scale);
                  canvas.height = Math.round(img.height * scale);
                  const ctx = canvas.getContext('2d');
                  if (ctx) {
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
                    onUpdateMustDo(box.id, { photoDataUrl: dataUrl });
                    playStepChime();
                  }
                };
                img.src = reader.result as string;
              };
              reader.readAsDataURL(file);
            };

            return (
              <div
                key={box.id}
                className={`animate-manifest-card relative rounded-[22px] p-3.5 flex flex-col justify-between min-h-[168px] overflow-hidden transition-all ${cardBg}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col items-start gap-1 z-10">
                    <span className="px-2.5 py-1 rounded-full bg-white/12 border border-white/20 text-white text-[10px] font-bold tracking-wider">
                      {label}
                    </span>

                    {box.carryOverText && !box.done && (
                      <button
                        onClick={() =>
                          onUpdateMustDo(box.id, {
                            text: box.carryOverText,
                            carryOverText: undefined,
                          })
                        }
                        className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 text-[9px] font-bold"
                      >
                        Carry over?
                      </button>
                    )}
                  </div>

                  <label
                    title="Tap to add or change photo"
                    style={{
                      borderRadius:
                        idx === 0
                          ? '56% 44% 48% 52% / 48% 54% 46% 52%'
                          : '46% 54% 52% 48% / 54% 46% 54% 46%',
                    }}
                    className="relative w-14 h-14 bg-white/10 border border-white/20 shadow-inner flex flex-col items-center justify-center shrink-0 cursor-pointer overflow-hidden active:scale-95 transition-transform"
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleSmallPhotoChange}
                      className="hidden"
                    />
                    {box.photoDataUrl ? (
                      <img
                        src={box.photoDataUrl}
                        alt={label}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xl select-none">
                        {box.emoji || defaultEmoji}
                      </span>
                    )}
                  </label>
                </div>

                <div className="space-y-2 pt-2 z-10">
                  <input
                    type="text"
                    value={box.text}
                    onChange={(e) =>
                      handleMustDoTextChange(box.id, e.target.value, 6)
                    }
                    placeholder="Tap to type..."
                    className={`w-full bg-transparent text-sm font-bold text-white leading-snug focus:outline-none placeholder:text-white/40 ${
                      box.done ? 'line-through opacity-70' : ''
                    }`}
                  />

                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleToggleMustDo(box)}
                        aria-label={`Tick ${label} Must-Do`}
                        className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-all active:scale-90 ${
                          box.done
                            ? 'bg-emerald-500 border-emerald-400 text-white'
                            : 'bg-white border-white text-[#09090B]'
                        }`}
                      >
                        <Check className="w-4 h-4 stroke-[3]" />
                      </button>

                      <button
                        onClick={() =>
                          setActiveRemindBoxId(
                            activeRemindBoxId === box.id ? null : box.id
                          )
                        }
                        title="Set Reminder"
                        className="min-h-[36px] inline-flex items-center gap-1 px-2.5 rounded-full bg-white/10 border border-white/15 text-white text-[11px] font-bold active:scale-95 transition-transform"
                      >
                        <span>
                          {box.reminderLabel ? `⏰ ${box.reminderLabel}` : '⏰'}
                        </span>
                      </button>
                    </div>

                    {box.done && (
                      <span className="text-[10px] font-bold text-emerald-300">
                        +10 pts
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* REMINDER TIME PICKER PANEL */}
        {activeRemindBoxId &&
          (() => {
            const targetBox = mustDos.find((m) => m.id === activeRemindBoxId);
            if (!targetBox) return null;
            const targetLabel =
              targetBox.boxNumber === 1
                ? 'NOW'
                : targetBox.boxNumber === 2
                ? 'NEXT'
                : 'AFTER';

            return (
              <div className="rounded-[22px] p-4 space-y-2.5 bg-white/[0.06] border border-white/15 text-white">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>⏰ Set alarm for {targetLabel} must-do</span>
                  <button
                    type="button"
                    onClick={() => setActiveRemindBoxId(null)}
                    className="opacity-60 hover:opacity-100"
                  >
                    Close
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setRemindMode('1h')}
                    className={`min-h-[38px] py-2 px-2 rounded-xl text-xs font-bold ${
                      remindMode === '1h'
                        ? 'bg-white text-[#09090B]'
                        : 'bg-white/10 text-white'
                    }`}
                  >
                    In 1 hour
                  </button>
                  <button
                    type="button"
                    onClick={() => setRemindMode('evening')}
                    className={`min-h-[38px] py-2 px-2 rounded-xl text-xs font-bold ${
                      remindMode === 'evening'
                        ? 'bg-white text-[#09090B]'
                        : 'bg-white/10 text-white'
                    }`}
                  >
                    This evening
                  </button>
                  <button
                    type="button"
                    onClick={() => setRemindMode('custom')}
                    className={`min-h-[38px] py-2 px-2 rounded-xl text-xs font-bold ${
                      remindMode === 'custom'
                        ? 'bg-white text-[#09090B]'
                        : 'bg-white/10 text-white'
                    }`}
                  >
                    Pick time
                  </button>
                </div>

                {remindMode === 'custom' && (
                  <input
                    type="time"
                    value={customTimeVal}
                    onChange={(e) => setCustomTimeVal(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-white/10 border border-white/20 text-white text-sm font-bold"
                  />
                )}

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => handleSetReminder(targetBox)}
                    className="min-h-[40px] flex-1 py-2 rounded-xl bg-[#2E8BFF] text-white text-xs font-extrabold shadow-2xs"
                  >
                    Set
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const { ms } = computeReminderTimestamp();
                      downloadAlarmIcsFile(
                        targetBox.text || `${targetLabel} Must-Do`,
                        ms
                      );
                    }}
                    className="min-h-[40px] px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-white text-xs font-bold flex items-center gap-1.5"
                    title="Downloads a .ics alarm file for your phone"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Add to phone alarm</span>
                  </button>
                </div>
              </div>
            );
          })()}
      </section>
    </div>
  );
};
