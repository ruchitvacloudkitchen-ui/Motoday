import React, { useState, useEffect, useCallback } from 'react';
import { Home, Sparkles, Wallet } from 'lucide-react';
import {
  DayMode,
  DailyTask,
  DreamCardItem,
  MoneyStateData,
  MustDoBoxItem,
  TimeThemeMode,
  WEEKDAY_TASKS,
  SATURDAY_TASKS,
  SUNDAY_TASKS,
  INITIAL_DREAMS,
  INITIAL_MONEY_STATE,
  INITIAL_MUST_DOS,
  MANIFESTATION_CARDS,
  getThemeByHour,
} from './data/ruchitvaData';
import { HomeScreen } from './components/TodayAndFocusScreens';
import {
  DreamsScreen,
  MoneyScreen,
} from './components/DreamsMoneyMeScreens';
import {
  playHappyCakeFanfare,
  playStepChime,
} from './utils/soundAndVoice';

type TabId = 'home' | 'dreams' | 'money';

const STORAGE_KEY = 'ruchitva_rising_darkglass_v7';
const MANIFEST_STORAGE_KEY = 'ruchitva_manifest_banner_v1';

interface PersistedState {
  weekdayTasks: DailyTask[];
  saturdayTasks: DailyTask[];
  sundayTasks: DailyTask[];
  mustDos: MustDoBoxItem[];
  mustDosDate: string;
  mustDosDoneToday: number;
  dreams: DreamCardItem[];
  money: MoneyStateData;
  streak: number;
  points: number;
}

const getTodayDateKey = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(now.getDate()).padStart(2, '0')}`;
};

const getAutoDayMode = (): DayMode => {
  const day = new Date().getDay();
  if (day === 6) return 'saturday';
  if (day === 0) return 'sunday';
  return 'weekday';
};

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [dayMode] = useState<DayMode>(getAutoDayMode);
  const [theme, setTheme] = useState<TimeThemeMode>(() =>
    getThemeByHour(new Date().getHours())
  );
  const [celebratingCake, setCelebratingCake] = useState<boolean>(false);
  const [confettiPieces, setConfettiPieces] = useState<
    { id: number; left: number; emoji: string; delay: number }[]
  >([]);

  const totalManifestCards = MANIFESTATION_CARDS.length || 1;
  const todayDayNumber = Math.floor(Date.now() / 86400000);

  const [manifestIndex, setManifestIndex] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(MANIFEST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          parsed &&
          parsed.dayNumber === todayDayNumber &&
          typeof parsed.index === 'number'
        ) {
          return parsed.index % totalManifestCards;
        }
      }
    } catch {
      // ignore storage errors
    }
    return todayDayNumber % totalManifestCards;
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        MANIFEST_STORAGE_KEY,
        JSON.stringify({
          dayNumber: todayDayNumber,
          index: manifestIndex,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [manifestIndex, todayDayNumber]);

  const handleAdvanceManifestCard = useCallback(() => {
    setManifestIndex((prev) => (prev + 1) % totalManifestCards);
  }, [totalManifestCards]);

  // Update theme automatically by phone clock
  useEffect(() => {
    const updateClockTheme = () => {
      setTheme(getThemeByHour(new Date().getHours()));
    };
    updateClockTheme();
    const interval = setInterval(updateClockTheme, 30000);
    return () => clearInterval(interval);
  }, []);

  const [state, setState] = useState<PersistedState>(() => {
    const todayKey = getTodayDateKey();
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as PersistedState;
        const storedMustDos = Array.isArray(parsed.mustDos)
          ? parsed.mustDos
          : INITIAL_MUST_DOS;

        if (parsed.mustDosDate && parsed.mustDosDate !== todayKey) {
          const resetMustDos: MustDoBoxItem[] = storedMustDos.map(
            (b, idx) => ({
              ...b,
              boxNumber: (idx + 1) as 1 | 2 | 3,
              pastelTone:
                idx === 0 ? 'peach' : idx === 1 ? 'mint' : 'lavender',
              text: '',
              done: false,
              reminderAtMs: undefined,
              reminderLabel: undefined,
              reminderTriggered: false,
              carryOverText:
                !b.done && b.text && b.text.trim().length > 0
                  ? b.text.trim()
                  : b.carryOverText,
            })
          );
          return {
            ...parsed,
            mustDos: resetMustDos,
            mustDosDate: todayKey,
            mustDosDoneToday: 0,
          };
        }

        return {
          ...parsed,
          mustDos: storedMustDos,
          mustDosDate: todayKey,
          mustDosDoneToday: parsed.mustDosDoneToday || 0,
          dreams: Array.isArray(parsed.dreams)
            ? parsed.dreams.map((d) =>
                d.id === 'dream_gold'
                  ? {
                      ...d,
                      planHow: d.planHow ?? '100 grams',
                      planTime: d.planTime ?? '15 Dec 2027',
                      planPerMonth: d.planPerMonth ?? '8 grams',
                      planMore: d.planMore ?? '',
                    }
                  : d
              )
            : INITIAL_DREAMS,
        };
      }
    } catch {
      // Ignore storage errors
    }
    return {
      weekdayTasks: WEEKDAY_TASKS,
      saturdayTasks: SATURDAY_TASKS,
      sundayTasks: SUNDAY_TASKS,
      mustDos: INITIAL_MUST_DOS,
      mustDosDate: todayKey,
      mustDosDoneToday: 0,
      dreams: INITIAL_DREAMS,
      money: INITIAL_MONEY_STATE,
      streak: 12,
      points: 40,
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  // Daily rollover check
  useEffect(() => {
    const checkDayRollover = () => {
      const todayKey = getTodayDateKey();
      setState((prev) => {
        if (prev.mustDosDate === todayKey) return prev;
        return {
          ...prev,
          mustDosDate: todayKey,
          mustDosDoneToday: 0,
          mustDos: prev.mustDos.map((b, idx) => ({
            ...b,
            boxNumber: (idx + 1) as 1 | 2 | 3,
            pastelTone: idx === 0 ? 'peach' : idx === 1 ? 'mint' : 'lavender',
            text: '',
            done: false,
            reminderAtMs: undefined,
            reminderLabel: undefined,
            reminderTriggered: false,
            carryOverText:
              !b.done && b.text && b.text.trim().length > 0
                ? b.text.trim()
                : b.carryOverText,
          })),
        };
      });
    };
    const interval = setInterval(checkDayRollover, 60000);
    return () => clearInterval(interval);
  }, []);

  const triggerConfetti = useCallback(() => {
    const emojis = ['🎂', '✨', '🎉', '🌸', '🌟', '🍰'];
    const pieces = Array.from({ length: 24 }).map((_, idx) => ({
      id: Date.now() + idx,
      left: Math.random() * 90 + 5,
      emoji: emojis[idx % emojis.length],
      delay: Math.random() * 0.35,
    }));
    setConfettiPieces(pieces);
    setTimeout(() => setConfettiPieces([]), 2400);
  }, []);

  const handleAwardPoints = useCallback(
    (pts: number) => {
      setState((prev) => {
        const nextPoints = prev.points + pts;
        if (nextPoints >= 100) {
          setTimeout(() => {
            playHappyCakeFanfare();
            triggerConfetti();
            setCelebratingCake(true);
          }, 120);
          return {
            ...prev,
            points: 100,
          };
        }
        return {
          ...prev,
          points: nextPoints,
        };
      });
    },
    [triggerConfetti]
  );

  const handleAteCake = () => {
    playStepChime();
    setCelebratingCake(false);
    setState((prev) => ({
      ...prev,
      points: 0,
    }));
  };

  const currentTasks =
    dayMode === 'weekday'
      ? state.weekdayTasks
      : dayMode === 'saturday'
      ? state.saturdayTasks
      : state.sundayTasks;

  const handleUpdateTask = (id: string, updates: Partial<DailyTask>) => {
    const key =
      dayMode === 'weekday'
        ? 'weekdayTasks'
        : dayMode === 'saturday'
        ? 'saturdayTasks'
        : 'sundayTasks';

    setState((prev) => ({
      ...prev,
      [key]: prev[key].map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));
  };

  const handleUpdateMustDo = (
    id: string,
    updates: Partial<MustDoBoxItem>
  ) => {
    setState((prev) => ({
      ...prev,
      mustDos: prev.mustDos.map((b) =>
        b.id === id ? { ...b, ...updates } : b
      ),
    }));
  };

  const handleCompleteFirstMustDo = useCallback(() => {
    setState((prev) => {
      const box2 = prev.mustDos[1];
      const box3 = prev.mustDos[2];

      const nextNowBox: MustDoBoxItem = box2
        ? {
            ...box2,
            boxNumber: 1,
            pastelTone: 'peach',
          }
        : {
            id: `md_${Date.now()}_1`,
            boxNumber: 1,
            text: '',
            done: false,
            pastelTone: 'peach',
          };

      const nextNextBox: MustDoBoxItem = box3
        ? {
            ...box3,
            boxNumber: 2,
            pastelTone: 'mint',
          }
        : {
            id: `md_${Date.now()}_2`,
            boxNumber: 2,
            text: '',
            done: false,
            pastelTone: 'mint',
          };

      const newAfterBox: MustDoBoxItem = {
        id: `md_${Date.now()}_3`,
        boxNumber: 3,
        text: '',
        done: false,
        pastelTone: 'lavender',
      };

      return {
        ...prev,
        mustDosDoneToday: (prev.mustDosDoneToday || 0) + 1,
        mustDos: [nextNowBox, nextNextBox, newAfterBox],
      };
    });
  }, []);

  const handleUpdateDream = (id: string, updates: Partial<DreamCardItem>) => {
    setState((prev) => ({
      ...prev,
      dreams: prev.dreams.map((d) =>
        d.id === id ? { ...d, ...updates } : d
      ),
    }));
  };

  const handleAddDream = (newDream: DreamCardItem) => {
    setState((prev) => ({
      ...prev,
      dreams: [newDream, ...prev.dreams],
    }));
  };

  const handleDeleteDream = (id: string) => {
    setState((prev) => ({
      ...prev,
      dreams: prev.dreams.filter((d) => d.id !== id),
    }));
  };

  const handleSaveWeekMoney = (
    sales: number,
    costs: number,
    loanPaid: number,
    saved: number,
    ordersToday: number
  ) => {
    const entryProfit = Math.max(0, sales - costs);
    setState((prev) => {
      const prevSaved = prev.money.saved || 0;
      const nextSaved = prevSaved + saved;

      const milestones = [125000, 250000, 375000, 500000];
      const crossedMilestone = milestones.some(
        (m) => prevSaved < m && nextSaved >= m
      );
      if (crossedMilestone) {
        setTimeout(() => {
          playHappyCakeFanfare();
          triggerConfetti();
        }, 100);
      }

      const prevOrdersWeek = prev.money.ordersWeek ?? 110;
      const prevOrdersMonth = prev.money.ordersMonth ?? 420;

      return {
        ...prev,
        money: {
          ...prev.money,
          loansLeft: Math.max(0, prev.money.loansLeft - loanPaid),
          saved: nextSaved,
          profit: entryProfit > 0 ? entryProfit : prev.money.profit,
          ordersToday:
            ordersToday > 0 ? ordersToday : (prev.money.ordersToday ?? 25),
          ordersWeek: prevOrdersWeek + ordersToday,
          ordersMonth: prevOrdersMonth + ordersToday,
        },
      };
    });
  };

  const handleEditMoney = (updates: {
    loansLeft: number;
    saved: number;
    profit: number;
    ordersToday: number;
  }) => {
    setState((prev) => ({
      ...prev,
      money: {
        ...prev.money,
        loansLeft: Math.max(0, updates.loansLeft),
        saved: Math.max(0, updates.saved),
        profit: Math.max(0, updates.profit),
        ordersToday: Math.max(0, updates.ordersToday),
      },
    }));
  };

  const isNight = theme === 'night';

  return (
    <div className="min-h-screen sss-canvas text-[#F8FAFC] transition-colors duration-700">
      {/* CONFETTI OVERLAY */}
      {confettiPieces.length > 0 && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {confettiPieces.map((p) => (
            <div
              key={p.id}
              style={{
                left: `${p.left}%`,
                animationDelay: `${p.delay}s`,
              }}
              className="confetti-piece text-3xl select-none"
            >
              {p.emoji}
            </div>
          ))}
        </div>
      )}

      {/* 100 POINTS CAKE CELEBRATION */}
      {celebratingCake && (
        <div className="fixed inset-0 z-50 dusk-canvas text-white flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-xs w-full space-y-6 rounded-[34px] dusk-glass p-7 shadow-2xl">
            <svg
              viewBox="0 0 180 160"
              className="w-40 h-36 mx-auto select-none"
            >
              <ellipse cx="90" cy="144" rx="72" ry="10" fill="rgba(255,255,255,0.2)" />
              <rect
                x="30"
                y="98"
                width="120"
                height="42"
                rx="14"
                fill="#FBCFE8"
              />
              <rect
                x="44"
                y="62"
                width="92"
                height="36"
                rx="12"
                fill="#FDE68A"
              />
              <rect
                x="60"
                y="34"
                width="60"
                height="28"
                rx="10"
                fill="#A7F3D0"
              />
              {[74, 90, 106].map((cx) => (
                <g key={cx}>
                  <rect
                    x={cx - 3}
                    y="16"
                    width="6"
                    height="18"
                    rx="3"
                    fill="#FFFFFF"
                  />
                  <circle cx={cx} cy="11" r="5" fill="#FB923C" />
                </g>
              ))}
            </svg>

            <h1 className="text-3xl font-extrabold leading-snug">
              100 POINTS! EAT THE CAKE!
            </h1>

            <button
              onClick={handleAteCake}
              className="w-full min-h-[48px] py-3.5 rounded-full bg-white text-[#14171A] font-extrabold text-base shadow-md active:scale-95 transition-transform"
            >
              I ate it
            </button>
          </div>
        </div>
      )}

      {/* MAIN MOBILE CONTAINER */}
      <main className="max-w-md mx-auto px-4 pt-3.5">
        {activeTab === 'home' && (
          <HomeScreen
            tasks={currentTasks}
            onUpdateTask={handleUpdateTask}
            mustDos={state.mustDos}
            onUpdateMustDo={handleUpdateMustDo}
            onCompleteFirstMustDo={handleCompleteFirstMustDo}
            mustDosDoneToday={state.mustDosDoneToday || 0}
            manifestIndex={manifestIndex}
            onAdvanceManifestCard={handleAdvanceManifestCard}
            streak={state.streak}
            points={state.points}
            theme={theme}
            onAwardPoints={handleAwardPoints}
            onTriggerConfetti={triggerConfetti}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'dreams' && (
          <DreamsScreen
            dreams={state.dreams}
            money={state.money}
            onUpdateDream={handleUpdateDream}
            onAddDream={handleAddDream}
            onDeleteDream={handleDeleteDream}
            onTriggerConfetti={triggerConfetti}
          />
        )}

        {activeTab === 'money' && (
          <MoneyScreen
            money={state.money}
            onSaveEntry={handleSaveWeekMoney}
            onEditMoney={handleEditMoney}
            isNight={isNight}
          />
        )}
      </main>

      {/* ====================================================================
          REFERENCE DARK OBSIDIAN GLASS FLOATING BOTTOM NAV (White Active Pill)
          ==================================================================== */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 px-6 pb-5 pt-2 pointer-events-none">
        <div className="max-w-[276px] mx-auto h-[62px] rounded-full px-2 flex items-center justify-between bg-[#0B0B14]/85 backdrop-blur-2xl border border-[#39FF14]/25 text-white shadow-[0_14px_38px_rgba(0,0,0,0.65)] pointer-events-auto">
          <button
            onClick={() => {
              playStepChime();
              setActiveTab('home');
            }}
            aria-label="Home"
            className={`min-w-[78px] h-11 rounded-full flex items-center justify-center gap-1.5 px-3 transition-all duration-200 active:scale-95 ${
              activeTab === 'home'
                ? 'bg-[#39FF14] text-[#051404] shadow-[0_0_18px_rgba(57,255,20,0.35)]'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <Home className="w-4 h-4" />
            <span className="text-xs font-bold tracking-tight">Home</span>
          </button>

          <button
            onClick={() => {
              playStepChime();
              setActiveTab('dreams');
            }}
            aria-label="Dreams"
            className={`min-w-[84px] h-11 rounded-full flex items-center justify-center gap-1.5 px-3 transition-all duration-200 active:scale-95 ${
              activeTab === 'dreams'
                ? 'bg-[#39FF14] text-[#051404] shadow-[0_0_18px_rgba(57,255,20,0.35)]'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span className="text-xs font-bold tracking-tight">Dreams</span>
          </button>

          <button
            onClick={() => {
              playStepChime();
              setActiveTab('money');
            }}
            aria-label="Money"
            className={`min-w-[82px] h-11 rounded-full flex items-center justify-center gap-1.5 px-3 transition-all duration-200 active:scale-95 ${
              activeTab === 'money'
                ? 'bg-[#39FF14] text-[#051404] shadow-[0_0_18px_rgba(57,255,20,0.35)]'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <Wallet className="w-4 h-4" />
            <span className="text-xs font-bold tracking-tight">Money</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default App;
