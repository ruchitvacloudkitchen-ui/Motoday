import React, { useState, useEffect, useRef } from 'react';
import { Check, Bell, Calendar, Pause, Play, Pencil } from 'lucide-react';
import {
  DailyTask,
  TimeThemeMode,
  MustDoBoxItem,
  FOCUS_QUOTES,
} from '../data/ruchitvaData';
import {
  playCoinSound,
  playGentleTaskAlert,
  playStepChime,
  playLoudAlarmSound,
  downloadAlarmIcsFile,
  setCalmMusicPlaying,
} from '../utils/soundAndVoice';
import { MeditatingPersonSVG } from './CartoonIllustrations';
import { TeluguAffirmationsSection } from './TeluguAffirmationsSection';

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
  onNavigateTab?: (tab: 'home' | 'dreams' | 'money') => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  tasks,
  onUpdateTask,
  mustDos,
  onUpdateMustDo,
  onCompleteFirstMustDo,
  mustDosDoneToday,
  manifestIndex: _manifestIndex,
  onAdvanceManifestCard: _onAdvanceManifestCard,
  streak: _streak,
  points: _points,
  theme: _theme,
  onAwardPoints,
  onTriggerConfetti,
  onNavigateTab,
}) => {
  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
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

  // Edit Current Mission modal state + Must-Do input focus refs
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTaskTitle, setEditTaskTitle] = useState<string>('');
  const [editTaskTime, setEditTaskTime] = useState<string>('');
  const [editTaskBenefit, setEditTaskBenefit] = useState<string>('');
  const mustDoInputRefs = useRef<(HTMLInputElement | null)[]>([]);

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

  const completedMustDosCount = Math.min(3, mustDosDoneToday);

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

      {/* EDIT CURRENT MISSION MODAL */}
      {editingTaskId && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (editingTaskId) {
                onUpdateTask(editingTaskId, {
                  title: editTaskTitle.trim() || 'Focus Session',
                  time: editTaskTime.trim() || 'Now',
                  benefit: editTaskBenefit.trim(),
                });
              }
              setEditingTaskId(null);
            }}
            className="w-full max-w-sm rounded-[28px] bg-[#071226] border border-[#2E8BFF]/45 p-5 space-y-3.5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Edit Mission</h3>
              <button
                type="button"
                onClick={() => setEditingTaskId(null)}
                className="text-xs font-semibold text-white/55 hover:text-white"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-2.5">
              <input
                type="text"
                value={editTaskTitle}
                onChange={(e) => setEditTaskTitle(e.target.value)}
                placeholder="Mission title"
                className="w-full rounded-xl bg-white/[0.06] border border-[#2E8BFF]/35 px-3.5 py-2.5 text-sm font-semibold text-white placeholder:text-white/35 focus:outline-none"
              />
              <input
                type="text"
                value={editTaskTime}
                onChange={(e) => setEditTaskTime(e.target.value)}
                placeholder="Time (e.g. 9:00 AM)"
                className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none"
              />
              <input
                type="text"
                value={editTaskBenefit}
                onChange={(e) => setEditTaskBenefit(e.target.value)}
                placeholder="Short benefit"
                className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setEditingTaskId(null)}
                className="min-h-[42px] rounded-full bg-white/[0.08] border border-white/15 text-xs font-bold text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[42px] rounded-full bg-[#39FF14] text-[#051404] text-xs font-extrabold"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ====================================================================
          1. NEON DARK GREEN "TODAY'S 3 MUST-DOS" (MOVED TO TOP)
          ==================================================================== */}
      <section
        id="mustdos-section"
        className="rounded-[28px] px-5 py-4 bg-gradient-to-br from-[#062411]/95 via-[#04170B]/95 to-[#020B05]/98 border border-[#39FF14]/45 shadow-[0_18px_42px_-12px_rgba(57,255,20,0.28),inset_0_1px_1px_rgba(110,255,84,0.22)]"
      >
        <div className="flex items-center justify-between gap-2 pb-2">
          <h3 className="text-sm font-semibold tracking-tight text-[#B8FFB0]">
            Today&apos;s 3 Must-Dos
          </h3>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-dotmatrix text-xs text-[#39FF14] tabular-nums">
              {mustDosDoneToday >= 3 || mustDos.every((m) => m.done)
                ? '3 / 3'
                : `${completedMustDosCount} / 3`}
            </span>
            <button
              type="button"
              onClick={() => mustDoInputRefs.current[0]?.focus()}
              aria-label="Edit must-dos"
              title="Edit must-dos"
              className="w-6 h-6 rounded-full bg-[#39FF14]/15 border border-[#39FF14]/45 text-[#39FF14] hover:bg-[#39FF14] hover:text-[#051404] flex items-center justify-center active:scale-90 transition-colors"
            >
              <Pencil className="w-3 h-3" />
            </button>
          </div>
        </div>

        {notifBannerMsg && (
          <p className="py-2 text-xs font-medium text-[#B8FFB0]">
            {notifBannerMsg}
          </p>
        )}

        <div className="divide-y divide-[#39FF14]/15">
          {mustDos.slice(0, 3).map((box, idx) => {
            const label = idx === 0 ? 'Now' : idx === 1 ? 'Next' : 'After';
            const maxWords = idx === 0 ? 8 : 6;
            const isReminderOpen = activeRemindBoxId === box.id;

            return (
              <div
                key={box.id}
                className="flex items-center gap-2 py-2.5 animate-manifest-card"
              >
                <button
                  type="button"
                  onClick={() => handleToggleMustDo(box)}
                  aria-label={`Complete ${label} must-do`}
                  className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center shrink-0 active:scale-90 transition-transform"
                >
                  <span
                    className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${
                      box.done
                        ? 'bg-[#39FF14] border-[#39FF14] text-[#051404] shadow-[0_0_12px_rgba(57,255,20,0.45)]'
                        : 'bg-transparent border-[#39FF14]/40 hover:border-[#39FF14]'
                    }`}
                  >
                    {box.done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </span>
                </button>

                <div className="flex-1 min-w-0">
                  <input
                    ref={(el) => {
                      mustDoInputRefs.current[idx] = el;
                    }}
                    type="text"
                    value={box.text}
                    onChange={(e) =>
                      handleMustDoTextChange(box.id, e.target.value, maxWords)
                    }
                    placeholder={`${label} priority...`}
                    className={`w-full bg-transparent text-[15px] font-medium leading-snug text-white focus:outline-none placeholder:text-[#B8FFB0]/35 truncate ${
                      box.done ? 'line-through text-white/40' : ''
                    }`}
                  />

                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[11px] font-medium text-[#B8FFB0]/55">
                      {label}
                    </span>

                    {box.carryOverText && !box.done && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateMustDo(box.id, {
                            text: box.carryOverText,
                            carryOverText: undefined,
                          })
                        }
                        className="text-[11px] font-medium text-[#39FF14]/90 hover:text-[#39FF14] transition-colors"
                      >
                        · Restore yesterday&apos;s
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => mustDoInputRefs.current[idx]?.focus()}
                  aria-label={`Edit ${label} must-do`}
                  title={`Edit ${label}`}
                  className="w-7 h-7 rounded-full text-[#B8FFB0]/45 hover:text-[#39FF14] flex items-center justify-center shrink-0 active:scale-90 transition-colors"
                >
                  <Pencil className="w-3 h-3" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActiveRemindBoxId(isReminderOpen ? null : box.id)
                  }
                  aria-label={`Set reminder for ${label}`}
                  title={
                    box.reminderLabel
                      ? `Reminder set for ${box.reminderLabel}`
                      : 'Set reminder'
                  }
                  className={`min-h-[44px] px-2 -mr-2 flex items-center gap-1.5 shrink-0 rounded-full transition-colors active:scale-95 ${
                    box.reminderLabel
                      ? 'text-[#39FF14]'
                      : isReminderOpen
                      ? 'text-white'
                      : 'text-[#B8FFB0]/45 hover:text-[#39FF14]'
                  }`}
                >
                  {box.reminderLabel && (
                    <span className="text-[11px] font-medium tabular-nums">
                      {box.reminderLabel}
                    </span>
                  )}
                  <Bell className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        {/* MINIMAL INLINE REMINDER PICKER */}
        {activeRemindBoxId &&
          (() => {
            const targetBox = mustDos.find((m) => m.id === activeRemindBoxId);
            if (!targetBox) return null;
            const targetLabel =
              targetBox.boxNumber === 1
                ? 'Now'
                : targetBox.boxNumber === 2
                ? 'Next'
                : 'After';

            return (
              <div className="mt-2 pt-3 border-t border-[#39FF14]/15 space-y-3 text-white">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#B8FFB0]">
                    Remind · {targetLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveRemindBoxId(null)}
                    className="text-white/45 hover:text-white transition-colors"
                  >
                    Close
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setRemindMode('1h')}
                    className={`min-h-[38px] rounded-xl text-xs font-medium transition-colors ${
                      remindMode === '1h'
                        ? 'bg-[#39FF14] text-[#051404]'
                        : 'bg-white/[0.06] text-white/75 hover:bg-white/10'
                    }`}
                  >
                    In 1 hr
                  </button>
                  <button
                    type="button"
                    onClick={() => setRemindMode('evening')}
                    className={`min-h-[38px] rounded-xl text-xs font-medium transition-colors ${
                      remindMode === 'evening'
                        ? 'bg-[#39FF14] text-[#051404]'
                        : 'bg-white/[0.06] text-white/75 hover:bg-white/10'
                    }`}
                  >
                    Evening
                  </button>
                  <button
                    type="button"
                    onClick={() => setRemindMode('custom')}
                    className={`min-h-[38px] rounded-xl text-xs font-medium transition-colors ${
                      remindMode === 'custom'
                        ? 'bg-[#39FF14] text-[#051404]'
                        : 'bg-white/[0.06] text-white/75 hover:bg-white/10'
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
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.06] text-white text-sm font-medium focus:outline-none"
                  />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSetReminder(targetBox)}
                    className="min-h-[40px] flex-1 rounded-xl bg-[#39FF14] text-[#051404] text-xs font-bold shadow-[0_0_18px_rgba(57,255,20,0.3)] active:scale-[0.99] transition-transform"
                  >
                    Set reminder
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
                    className="min-h-[40px] px-3.5 rounded-xl bg-white/[0.06] text-white/80 hover:text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
                    title="Download calendar alarm"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Calendar</span>
                  </button>
                </div>
              </div>
            );
          })()}
      </section>

      {/* ====================================================================
          2. AFFIRMATIONS PLAYER & LUXURY VISION SLIDESHOW
          ==================================================================== */}
      <TeluguAffirmationsSection
        onNavigateTab={onNavigateTab}
        onScrollToSection={scrollToSection}
        onQuickStartFocus={() => currentTask && handleStartNowTask(currentTask)}
      />

      {/* ====================================================================
          3. CURRENT MISSION CARD (WITH SMALL PEN EDIT ICON)
          ==================================================================== */}
      <div
        id="mission-section"
        key={currentTask?.id}
        className="animate-manifest-card sss-blue-card rounded-[30px] p-5 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-white/90">
              Current Mission
            </span>
            {currentTask && (
              <button
                type="button"
                onClick={() => {
                  setEditingTaskId(currentTask.id);
                  setEditTaskTitle(currentTask.title);
                  setEditTaskTime(currentTask.time);
                  setEditTaskBenefit(currentTask.benefit);
                }}
                aria-label="Edit current mission"
                title="Edit mission"
                className="w-6 h-6 rounded-full bg-white/15 border border-white/25 text-white hover:bg-white hover:text-[#09090B] flex items-center justify-center active:scale-90 transition-colors"
              >
                <Pencil className="w-3 h-3" />
              </button>
            )}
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

        <div className="flex items-center justify-between gap-3">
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
    </div>
  );
};
