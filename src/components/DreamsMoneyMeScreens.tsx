import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Check,
  Trash2,
  Pencil,
  Camera,
  ZoomIn,
  X,
  Bike,
  Truck,
  MessageCircle,
} from 'lucide-react';
import {
  DreamCardItem,
  DreamFilterCategory,
  DreamItemCategory,
  MoneyStateData,
  MONEY_QUOTES,
  formatShortINR,
  getMonthlyOrderPlan,
  getDaysLeftToJune2027,
  getDaysLeftForDate,
} from '../data/ruchitvaData';
import {
  playCoinSound,
  playSoftPopSound,
  playStepChime,
  setCalmMusicPlaying,
} from '../utils/soundAndVoice';
import {
  getAllDreamPhotosFromDb,
  saveDreamPhotoToDb,
  removeDreamPhotoFromDb,
  resizeImageToMax1200,
} from '../utils/dreamPhotoDb';

const FILTER_CHIPS: DreamFilterCategory[] = [
  'All',
  'Car',
  'Trip',
  'Home',
  'Gold',
  'Film',
  'Business',
];

const DREAM_CATEGORIES: DreamItemCategory[] = [
  'Car',
  'Trip',
  'Home',
  'Gold',
  'Film',
  'Business',
];

// ============================================================================
// ELECTRIC BLUE SAVINGS GOAL BANNER (Top of Dreams Tab)
// ============================================================================
interface SavingsGoalBannerProps {
  money: MoneyStateData;
  darkGlass?: boolean;
}

export const SavingsGoalBanner: React.FC<SavingsGoalBannerProps> = ({
  money,
}) => {
  const [cardIndex, setCardIndex] = useState<number>(0);

  const now = new Date();
  const plan = getMonthlyOrderPlan(now);
  const daysLeft = getDaysLeftToJune2027(now);

  const savedAmount = money.saved || 0;
  const goalFiveLakh = 500000;
  const savedPct = Math.min(
    100,
    Math.round((savedAmount / goalFiveLakh) * 100)
  );

  const ordersToday = money.ordersToday ?? 0;
  const ordersWeek = money.ordersWeek ?? 0;
  const ordersMonth = money.ordersMonth ?? 0;

  const monthPct = Math.min(
    100,
    Math.round((ordersMonth / Math.max(1, plan.monthlyTarget)) * 100)
  );
  const weekPct = Math.min(
    100,
    Math.round((ordersWeek / Math.max(1, plan.weeklyTarget)) * 100)
  );

  const isAhead = savedAmount >= plan.monthlySaveTarget;
  const unlockedStretch = savedAmount >= goalFiveLakh;
  const stretchPct = unlockedStretch
    ? Math.min(100, Math.round((savedAmount / 1000000) * 100))
    : 0;

  const handleFlipBanner = () => {
    playSoftPopSound();
    setCardIndex((prev) => (prev + 1) % 4);
  };

  return (
    <div
      onClick={handleFlipBanner}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleFlipBanner();
        }
      }}
      className="sss-blue-card relative w-full rounded-[30px] p-5 cursor-pointer select-none transition-transform active:scale-[0.99] overflow-hidden text-white"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-xs font-semibold text-white/90">
          Dream Goal Score
        </span>
        <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/15 border border-white/25 text-white">
          {isAhead ? 'Ahead 🟢' : 'On Track ✨'}
        </span>
      </div>

      {/* Centered Dotted Halo Ring with Dot-Matrix Score */}
      <div className="relative flex flex-col items-center justify-center py-1">
        <svg width="108" height="108" viewBox="0 0 108 108">
          <defs>
            <radialGradient id="goalRingCore" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#050B2E" stopOpacity="0.95" />
              <stop offset="75%" stopColor="#0D2578" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#2E8BFF" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="54" cy="54" r="46" fill="url(#goalRingCore)" />
          <circle
            cx="54"
            cy="54"
            r="44"
            fill="none"
            stroke="rgba(255,255,255,0.85)"
            strokeWidth="2.5"
            strokeDasharray="2 5.5"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-dotmatrix text-3xl text-white">
            {savedPct}%
          </span>
        </div>
      </div>

      <div key={cardIndex} className="animate-manifest-card space-y-2.5 mt-2">
        {cardIndex === 0 && (
          <>
            <h2 className="text-xl sm:text-2xl font-bold text-center tracking-tight text-white">
              ₹5 LAKH BY 30 JUN 2027
            </h2>

            <div className="rounded-2xl bg-black/25 border border-white/15 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-white/75">Saved</span>
                <span className="font-dotmatrix text-sm text-white">
                  {formatShortINR(savedAmount)} / ₹5L
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/20 overflow-hidden">
                <div
                  style={{ width: `${Math.max(6, savedPct)}%` }}
                  className="h-full bg-white rounded-full transition-all duration-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-left">
              <div className="rounded-2xl bg-black/25 border border-white/15 px-3 py-2.5">
                <div className="text-[10px] font-semibold uppercase text-white/65">
                  Days Left
                </div>
                <div className="font-dotmatrix text-lg text-white mt-0.5">
                  {daysLeft}
                </div>
              </div>

              <div className="rounded-2xl bg-black/25 border border-white/15 px-3 py-2.5">
                <div className="text-[10px] font-semibold uppercase text-white/65">
                  Today&apos;s Target
                </div>
                <div className="font-dotmatrix text-lg text-white mt-0.5">
                  {plan.dailyTarget} orders
                </div>
              </div>
            </div>
          </>
        )}

        {cardIndex === 1 && (
          <div className="rounded-2xl bg-black/25 border border-white/15 p-4 space-y-2.5">
            <h2 className="text-xl font-bold tracking-tight text-white">
              THIS MONTH: {plan.monthlyTarget.toLocaleString('en-IN')} ORDERS
            </h2>
            <div className="h-2 w-full rounded-full bg-white/20 overflow-hidden">
              <div
                style={{ width: `${Math.max(4, monthPct)}%` }}
                className="h-full bg-white rounded-full transition-all duration-500"
              />
            </div>
            <div className="flex items-center justify-between text-xs font-semibold text-white/85 tabular-nums">
              <span>
                {ordersMonth.toLocaleString('en-IN')} /{' '}
                {plan.monthlyTarget.toLocaleString('en-IN')}
              </span>
              <span className="uppercase">
                {plan.monthName}: {plan.monthlySaveLabel}
              </span>
            </div>
          </div>
        )}

        {cardIndex === 2 && (
          <div className="rounded-2xl bg-black/25 border border-white/15 p-4 space-y-2.5">
            <h2 className="text-xl font-bold tracking-tight text-white">
              THIS WEEK: {plan.weeklyTarget} ORDERS
            </h2>
            <div className="h-2 w-full rounded-full bg-white/20 overflow-hidden">
              <div
                style={{ width: `${Math.max(4, weekPct)}%` }}
                className="h-full bg-white rounded-full transition-all duration-500"
              />
            </div>
            <div className="flex items-center justify-between text-xs font-semibold text-white/85 tabular-nums">
              <span>
                {ordersWeek} / {plan.weeklyTarget} done
              </span>
              <span>
                Today: {ordersToday} / {plan.dailyTarget}
              </span>
            </div>
          </div>
        )}

        {cardIndex === 3 && (
          <div className="rounded-2xl bg-black/25 border border-white/15 p-4 space-y-2.5">
            <h2 className="text-xl font-bold tracking-tight text-white">
              STRETCH DREAM: ₹10 LAKH
            </h2>
            <div className="h-2 w-full rounded-full bg-white/20 overflow-hidden">
              <div
                style={{ width: `${Math.max(4, stretchPct)}%` }}
                className="h-full bg-white rounded-full transition-all duration-500"
              />
            </div>
            <div className="flex items-center justify-between text-xs font-semibold text-white/85">
              <span>
                {unlockedStretch ? '🔓 Unlocked!' : '🔒 Unlocks at ₹5 Lakh'}
              </span>
              <span className="tabular-nums">
                {formatShortINR(savedAmount)} / ₹10L
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Indicator Dots */}
      <div className="flex items-center justify-center gap-1.5 mt-4">
        {[0, 1, 2, 3].map((idx) => (
          <span
            key={idx}
            className={`rounded-full transition-all duration-300 ${
              idx === cardIndex
                ? 'w-4 h-1.5 bg-white'
                : 'w-1.5 h-1.5 bg-white/35'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// TAB 2: DREAMS PAGE (Obsidian Smoke Glass + Empty IndexedDB Photo Frames)
// ============================================================================
interface DreamsScreenProps {
  dreams: DreamCardItem[];
  money: MoneyStateData;
  onUpdateDream: (id: string, updates: Partial<DreamCardItem>) => void;
  onAddDream: (dream: DreamCardItem, photoDataUrl?: string) => void;
  onDeleteDream: (id: string) => void;
  onTriggerConfetti: () => void;
}

export const DreamsScreen: React.FC<DreamsScreenProps> = ({
  dreams,
  money,
  onUpdateDream,
  onAddDream,
  onDeleteDream,
  onTriggerConfetti,
}) => {
  const [activeFilter, setActiveFilter] = useState<DreamFilterCategory>('All');
  const [photoMap, setPhotoMap] = useState<Record<string, string>>({});
  const [selectedDreamId, setSelectedDreamId] = useState<string | null>(null);

  const [visualising, setVisualising] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(60);
  const [receivedDone, setReceivedDone] = useState<boolean>(false);

  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);

  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingDreamId, setEditingDreamId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState<string>('');
  const [formCategory, setFormCategory] = useState<DreamItemCategory>('Car');
  const [formDate, setFormDate] = useState<string>('2027-06-30');
  const [formPlanHow, setFormPlanHow] = useState<string>('');
  const [formPlanTime, setFormPlanTime] = useState<string>('');
  const [formPlanPerMonth, setFormPlanPerMonth] = useState<string>('');
  const [formPlanMore, setFormPlanMore] = useState<string>('');
  const [formPhotoPreview, setFormPhotoPreview] = useState<string>('');

  const cardFileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const fullScreenFileRef = useRef<HTMLInputElement | null>(null);
  const modalFileRef = useRef<HTMLInputElement | null>(null);

  const dragStartRef = useRef<{
    dreamId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const pinchStartDistRef = useRef<{
    dreamId: string;
    startDist: number;
    origZoom: number;
  } | null>(null);

  useEffect(() => {
    let mounted = true;
    getAllDreamPhotosFromDb().then((loaded) => {
      if (mounted) {
        setPhotoMap(loaded);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!visualising) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setVisualising(false);
          setCalmMusicPlaying(false);
          setReceivedDone(true);
          playCoinSound();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [visualising]);

  const selectedDream =
    dreams.find((d) => d.id === selectedDreamId) || null;

  const handleSelectPhotoForDream = async (
    dreamId: string,
    file?: File | null
  ) => {
    if (!file) return;
    try {
      const resizedDataUrl = await resizeImageToMax1200(file);
      await saveDreamPhotoToDb(dreamId, resizedDataUrl);
      setPhotoMap((prev) => ({ ...prev, [dreamId]: resizedDataUrl }));
      onUpdateDream(dreamId, { zoom: 1, offsetX: 0, offsetY: 0 });
      playStepChime();
    } catch {
      // ignore decode error
    }
  };

  const handleRemovePhoto = async (dreamId: string) => {
    await removeDreamPhotoFromDb(dreamId);
    setPhotoMap((prev) => {
      const next = { ...prev };
      delete next[dreamId];
      return next;
    });
    onUpdateDream(dreamId, { zoom: 1, offsetX: 0, offsetY: 0 });
    playStepChime();
  };

  const handlePointerDown = (
    dream: DreamCardItem,
    clientX: number,
    clientY: number
  ) => {
    dragStartRef.current = {
      dreamId: dream.id,
      startX: clientX,
      startY: clientY,
      origX: dream.offsetX || 0,
      origY: dream.offsetY || 0,
    };
  };

  const handlePointerMove = (clientX: number, clientY: number) => {
    if (!dragStartRef.current) return;
    const { dreamId, startX, startY, origX, origY } = dragStartRef.current;
    const dx = Math.max(-160, Math.min(160, origX + (clientX - startX)));
    const dy = Math.max(-160, Math.min(160, origY + (clientY - startY)));
    onUpdateDream(dreamId, { offsetX: dx, offsetY: dy });
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
    pinchStartDistRef.current = null;
  };

  const handleTouchStartPhoto = (
    dream: DreamCardItem,
    e: React.TouchEvent
  ) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      pinchStartDistRef.current = {
        dreamId: dream.id,
        startDist: Math.max(10, dist),
        origZoom: dream.zoom || 1,
      };
      dragStartRef.current = null;
    } else if (e.touches.length === 1) {
      handlePointerDown(dream, e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  const handleTouchMovePhoto = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartDistRef.current) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const ratio = dist / pinchStartDistRef.current.startDist;
      const nextZoom = Math.max(
        1,
        Math.min(
          3,
          Math.round(pinchStartDistRef.current.origZoom * ratio * 100) / 100
        )
      );
      onUpdateDream(pinchStartDistRef.current.dreamId, { zoom: nextZoom });
    } else if (e.touches.length === 1 && dragStartRef.current) {
      handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  const handleTitleInput = (val: string) => {
    const words = val.trim().split(/\s+/);
    if (words.length > 4 && val.endsWith(' ')) return;
    const capped = words.length > 4 ? words.slice(0, 4).join(' ') : val;
    setFormTitle(capped);
  };

  const openAddDreamModal = () => {
    playStepChime();
    setEditingDreamId(null);
    setFormTitle('');
    setFormCategory(activeFilter === 'All' ? 'Car' : activeFilter);
    setFormDate('2027-06-30');
    setFormPlanHow('');
    setFormPlanTime('');
    setFormPlanPerMonth('');
    setFormPlanMore('');
    setFormPhotoPreview('');
    setFormOpen(true);
  };

  const openEditDreamModal = (dream: DreamCardItem) => {
    playStepChime();
    setEditingDreamId(dream.id);
    setFormTitle(dream.title);
    setFormCategory(dream.category);
    setFormDate(dream.targetDate || '2027-06-30');
    setFormPlanHow(dream.planHow ?? '');
    setFormPlanTime(dream.planTime ?? '');
    setFormPlanPerMonth(dream.planPerMonth ?? '');
    setFormPlanMore(dream.planMore ?? '');
    setFormPhotoPreview(photoMap[dream.id] || '');
    setFormOpen(true);
  };

  const handleSaveDreamForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = formTitle.trim() || 'My New Dream';
    playCoinSound();

    if (editingDreamId) {
      onUpdateDream(editingDreamId, {
        title: cleanName,
        category: formCategory,
        targetDate: formDate,
        planHow: formPlanHow,
        planTime: formPlanTime,
        planPerMonth: formPlanPerMonth,
        planMore: formPlanMore,
      });
      if (formPhotoPreview) {
        await saveDreamPhotoToDb(editingDreamId, formPhotoPreview);
        setPhotoMap((prev) => ({
          ...prev,
          [editingDreamId]: formPhotoPreview,
        }));
      }
    } else {
      const newId = `dream_${Date.now()}`;
      const newDream: DreamCardItem = {
        id: newId,
        title: cleanName,
        category: formCategory,
        targetDate: formDate,
        progressPct: 25,
        achieved: false,
        zoom: 1,
        offsetX: 0,
        offsetY: 0,
        planHow: formPlanHow,
        planTime: formPlanTime,
        planPerMonth: formPlanPerMonth,
        planMore: formPlanMore,
      };
      if (formPhotoPreview) {
        await saveDreamPhotoToDb(newId, formPhotoPreview);
        setPhotoMap((prev) => ({ ...prev, [newId]: formPhotoPreview }));
      }
      onAddDream(newDream, formPhotoPreview);
    }
    setFormOpen(false);
  };

  const filteredDreams =
    activeFilter === 'All'
      ? dreams
      : dreams.filter((d) => d.category === activeFilter);

  return (
    <div className="space-y-4 pb-32 pt-1 text-white">
      {/* ====================================================================
          FULL-SCREEN DREAM VIEW (Obsidian Electric Backdrop)
          ==================================================================== */}
      {selectedDream && (
        <div className="fixed inset-0 z-50 sss-canvas flex flex-col justify-between px-5 py-6 text-white overflow-y-auto">
          <div className="max-w-md w-full mx-auto flex items-center justify-between">
            <button
              onClick={() => {
                setCalmMusicPlaying(false);
                setVisualising(false);
                setSelectedDreamId(null);
                setConfirmDelete(false);
              }}
              className="min-h-[44px] px-4 rounded-full dusk-glass text-xs font-bold"
            >
              ← Back
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => openEditDreamModal(selectedDream)}
                className="w-11 h-11 rounded-full dusk-glass flex items-center justify-center"
                title="Edit dream"
              >
                <Pencil className="w-4 h-4" />
              </button>

              {confirmDelete ? (
                <button
                  onClick={() => {
                    const idToRemove = selectedDream.id;
                    setSelectedDreamId(null);
                    setConfirmDelete(false);
                    removeDreamPhotoFromDb(idToRemove);
                    onDeleteDream(idToRemove);
                  }}
                  className="min-h-[44px] px-4 rounded-full bg-rose-500 text-white text-xs font-bold shadow-lg"
                >
                  Sure?
                </button>
              ) : (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="w-11 h-11 rounded-full dusk-glass flex items-center justify-center text-rose-300"
                  title="Delete dream"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="max-w-md w-full mx-auto my-3 space-y-3">
            <div
              onMouseDown={(e) =>
                photoMap[selectedDream.id] &&
                handlePointerDown(selectedDream, e.clientX, e.clientY)
              }
              onMouseMove={(e) => handlePointerMove(e.clientX, e.clientY)}
              onMouseUp={handlePointerUp}
              onMouseLeave={handlePointerUp}
              onTouchStart={(e) =>
                photoMap[selectedDream.id] &&
                handleTouchStartPhoto(selectedDream, e)
              }
              onTouchMove={handleTouchMovePhoto}
              onTouchEnd={handlePointerUp}
              className={`relative w-full h-[46vh] min-h-[300px] rounded-[34px] sss-smoke-card overflow-hidden select-none ${
                visualising ? 'animate-breathe' : ''
              }`}
            >
              {photoMap[selectedDream.id] ? (
                <>
                  <img
                    src={photoMap[selectedDream.id]}
                    alt={selectedDream.title}
                    draggable={false}
                    style={{
                      transform: `translate3d(${selectedDream.offsetX || 0}px, ${
                        selectedDream.offsetY || 0
                      }px, 0) scale(${selectedDream.zoom || 1})`,
                      transformOrigin: 'center center',
                    }}
                    className="w-full h-full object-cover cursor-grab active:cursor-grabbing transition-transform duration-75"
                  />
                  <div className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-white/90 pointer-events-none">
                    Drag to move · Pinch to zoom
                  </div>
                </>
              ) : (
                <button
                  onClick={() => fullScreenFileRef.current?.click()}
                  className="w-full h-full flex flex-col items-center justify-center gap-3 text-white/85 hover:text-white transition-colors"
                >
                  <div className="w-16 h-16 rounded-full bg-white/10 border border-white/25 flex items-center justify-center text-3xl">
                    +
                  </div>
                  <span className="text-base font-bold tracking-wide">
                    Add photo
                  </span>
                </button>
              )}

              {visualising && (
                <div className="absolute inset-0 bg-black/45 backdrop-blur-xs flex flex-col items-center justify-center pointer-events-none">
                  <div className="font-dotmatrix text-4xl text-white">
                    0:{String(secondsLeft).padStart(2, '0')}
                  </div>
                  <div className="text-xs font-semibold uppercase tracking-widest text-sky-200 mt-1">
                    Feel it real
                  </div>
                </div>
              )}
            </div>

            {photoMap[selectedDream.id] && (
              <div className="flex items-center justify-between gap-3 px-2">
                <div className="flex items-center gap-2 flex-1">
                  <ZoomIn className="w-4 h-4 text-white/80 shrink-0" />
                  <input
                    type="range"
                    min="1"
                    max="2.6"
                    step="0.05"
                    value={selectedDream.zoom || 1}
                    onChange={(e) =>
                      onUpdateDream(selectedDream.id, {
                        zoom: parseFloat(e.target.value),
                      })
                    }
                    className="w-full accent-[#2E8BFF]"
                  />
                </div>
                <button
                  onClick={() => handleRemovePhoto(selectedDream.id)}
                  className="min-h-[36px] px-3.5 rounded-full dusk-glass text-xs font-bold text-rose-200"
                >
                  Remove photo
                </button>
              </div>
            )}

            <div className="pt-1 px-1">
              <div className="flex items-center gap-2">
                <span className="font-dotmatrix px-3 py-0.5 rounded-full dusk-glass text-xs">
                  {getDaysLeftForDate(selectedDream.targetDate)} DAYS
                </span>
                <span className="text-xs font-semibold text-white/65">
                  {selectedDream.category}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-2">
                {selectedDream.title}
              </h1>

              {/* Compact Editable Plan Bars in Full-Screen View */}
              <div className="mt-3 grid grid-cols-1 gap-1.5">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.06] border border-[#2E8BFF]/30">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#60A5FA] w-20 shrink-0">
                    how
                  </span>
                  <input
                    type="text"
                    value={selectedDream.planHow ?? ''}
                    onChange={(e) =>
                      onUpdateDream(selectedDream.id, {
                        planHow: e.target.value,
                      })
                    }
                    placeholder={
                      selectedDream.category === 'Gold' ? '100 grams' : 'target'
                    }
                    className="w-full bg-transparent text-xs font-semibold text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.06] border border-[#2E8BFF]/30">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#60A5FA] w-20 shrink-0">
                    time
                  </span>
                  <input
                    type="text"
                    value={selectedDream.planTime ?? ''}
                    onChange={(e) =>
                      onUpdateDream(selectedDream.id, {
                        planTime: e.target.value,
                      })
                    }
                    placeholder={
                      selectedDream.category === 'Gold'
                        ? '15 Dec 2027'
                        : 'target date'
                    }
                    className="w-full bg-transparent text-xs font-semibold text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.06] border border-[#39FF14]/30">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#39FF14] w-20 shrink-0">
                    per month
                  </span>
                  <input
                    type="text"
                    value={selectedDream.planPerMonth ?? ''}
                    onChange={(e) =>
                      onUpdateDream(selectedDream.id, {
                        planPerMonth: e.target.value,
                      })
                    }
                    placeholder={
                      selectedDream.category === 'Gold' ? '8 grams' : 'monthly'
                    }
                    className="w-full bg-transparent text-xs font-semibold text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.06] border border-white/15">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-white/60 w-20 shrink-0">
                    more
                  </span>
                  <input
                    type="text"
                    value={selectedDream.planMore ?? ''}
                    onChange={(e) =>
                      onUpdateDream(selectedDream.id, {
                        planMore: e.target.value,
                      })
                    }
                    placeholder="write your plan"
                    className="w-full bg-transparent text-xs font-semibold text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>
              </div>

              {receivedDone && (
                <div className="mt-2 py-2.5 px-4 rounded-2xl sss-blue-card text-white text-base font-bold">
                  ✨ I am receiving this
                </div>
              )}
            </div>
          </div>

          <input
            ref={fullScreenFileRef}
            type="file"
            accept="image/*"
            onChange={(e) =>
              handleSelectPhotoForDream(
                selectedDream.id,
                e.target.files?.[0]
              )
            }
            className="hidden"
          />

          <div className="max-w-md w-full mx-auto grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => fullScreenFileRef.current?.click()}
              className="min-h-[48px] py-3.5 rounded-full dusk-glass text-white font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform"
            >
              <Camera className="w-4 h-4" />
              <span>Change photo</span>
            </button>

            <button
              onClick={() => {
                playStepChime();
                setReceivedDone(false);
                setSecondsLeft(60);
                setVisualising(true);
                setCalmMusicPlaying(true);
              }}
              disabled={visualising}
              className="min-h-[48px] py-3.5 rounded-full bg-white text-[#09090B] font-extrabold text-sm shadow-lg disabled:opacity-60 active:scale-95 transition-transform"
            >
              {visualising ? 'Visualising...' : 'Visualise 1 min'}
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          ADD OR EDIT A DREAM MODAL
          ==================================================================== */}
      {formOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xl flex items-center justify-center p-5">
          <form
            onSubmit={handleSaveDreamForm}
            className="w-full max-w-sm rounded-[32px] sss-smoke-card p-6 space-y-4 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingDreamId ? 'Edit Dream' : 'Add Dream'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="w-10 h-10 rounded-full dusk-glass flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/65 mb-1">
                Dream Name (max 4 words)
              </label>
              <input
                type="text"
                required
                placeholder="e.g. My Dream Car"
                value={formTitle}
                onChange={(e) => handleTitleInput(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-white/[0.06] border border-white/15 text-white font-bold focus:outline-none placeholder:text-white/40"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/65 mb-1">
                Type
              </label>
              <div className="flex flex-wrap gap-1.5">
                {DREAM_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFormCategory(cat)}
                    className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold transition-all ${
                      formCategory === cat
                        ? 'bg-white text-[#09090B]'
                        : 'bg-white/[0.06] border border-white/15 text-white/80'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/65 mb-1">
                Target Date
              </label>
              <input
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-white/[0.06] border border-white/15 text-white font-bold focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#60A5FA] mb-1">
                  How
                </label>
                <input
                  type="text"
                  placeholder="100 grams"
                  value={formPlanHow}
                  onChange={(e) => setFormPlanHow(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-[#2E8BFF]/30 text-xs text-white font-semibold focus:outline-none placeholder:text-white/35"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#60A5FA] mb-1">
                  Time
                </label>
                <input
                  type="text"
                  placeholder="15 Dec 2027"
                  value={formPlanTime}
                  onChange={(e) => setFormPlanTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-[#2E8BFF]/30 text-xs text-white font-semibold focus:outline-none placeholder:text-white/35"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#39FF14] mb-1">
                  Per month
                </label>
                <input
                  type="text"
                  placeholder="8 grams"
                  value={formPlanPerMonth}
                  onChange={(e) => setFormPlanPerMonth(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-[#39FF14]/30 text-xs text-white font-semibold focus:outline-none placeholder:text-white/35"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-white/60 mb-1">
                  More
                </label>
                <input
                  type="text"
                  placeholder="write your plan"
                  value={formPlanMore}
                  onChange={(e) => setFormPlanMore(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white font-semibold focus:outline-none placeholder:text-white/35"
                />
              </div>
            </div>

            <div>
              <input
                ref={modalFileRef}
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const resized = await resizeImageToMax1200(file);
                  setFormPhotoPreview(resized);
                }}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => modalFileRef.current?.click()}
                className="w-full min-h-[44px] py-3 rounded-2xl bg-white/[0.06] border border-dashed border-white/25 text-xs font-bold flex items-center justify-center gap-2"
              >
                <Camera className="w-4 h-4" />
                <span>
                  {formPhotoPreview ? 'Photo Selected ✓ (Change)' : '+ Add Photo'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="min-h-[44px] py-3 rounded-full dusk-glass text-white font-bold text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] py-3 rounded-full bg-white text-[#09090B] font-extrabold text-sm shadow-lg"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 1. ELECTRIC BLUE SAVINGS GOAL BANNER */}
      <SavingsGoalBanner money={money} darkGlass={true} />

      {/* 2. CATEGORY CHIPS (Reference Top Bar Pill Style) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {FILTER_CHIPS.map((chip) => {
          const active = activeFilter === chip;
          return (
            <button
              key={chip}
              onClick={() => {
                playStepChime();
                setActiveFilter(chip);
              }}
              className={`min-h-[38px] px-4 rounded-full text-xs font-bold shrink-0 transition-all ${
                active
                  ? 'bg-white text-[#09090B] shadow-md'
                  : 'bg-white/[0.05] border border-violet-300/20 text-white/80 hover:bg-white/10'
              }`}
            >
              {chip}
            </button>
          );
        })}
      </div>

      {/* 3. VERTICAL LIST OF EMPTY FROSTED SMOKE PHOTO FRAMES (IndexedDB) */}
      <div className="space-y-4">
        {filteredDreams.map((dream) => {
          const photoUrl = photoMap[dream.id];
          const daysLeft = getDaysLeftForDate(dream.targetDate);
          const pct = dream.achieved ? 100 : dream.progressPct || 35;

          return (
            <div key={dream.id} className="space-y-1.5">
              <div
                onClick={() => {
                  if (photoUrl) {
                    playStepChime();
                    setSelectedDreamId(dream.id);
                  } else {
                    cardFileInputRefs.current[dream.id]?.click();
                  }
                }}
                className={`sss-smoke-card relative w-full h-56 sm:h-64 rounded-[30px] overflow-hidden cursor-pointer select-none transition-all duration-300 ${
                  dream.achieved
                    ? 'ring-2 ring-[#2E8BFF] shadow-[0_0_26px_rgba(46,139,255,0.45)]'
                    : ''
                }`}
              >
                <input
                  ref={(el) => {
                    cardFileInputRefs.current[dream.id] = el;
                  }}
                  type="file"
                  accept="image/*"
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) =>
                    handleSelectPhotoForDream(dream.id, e.target.files?.[0])
                  }
                  className="hidden"
                />

                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={dream.title}
                    draggable={false}
                    style={{
                      transform: `translate3d(${dream.offsetX || 0}px, ${
                        dream.offsetY || 0
                      }px, 0) scale(${dream.zoom || 1})`,
                      transformOrigin: 'center center',
                    }}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-white/80 hover:text-white transition-colors">
                    <div className="w-14 h-14 rounded-full bg-white/[0.08] border border-white/20 flex items-center justify-center text-3xl font-light">
                      +
                    </div>
                    <span className="text-sm font-bold tracking-wide">
                      Add photo
                    </span>
                  </div>
                )}

                <div className="font-dotmatrix absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-black/55 backdrop-blur-xl border border-white/20 text-xs text-white tracking-wide">
                  {daysLeft} DAYS
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    playStepChime();
                    setSelectedDreamId(dream.id);
                  }}
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/55 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white/90 hover:text-white"
                  title="Open Dream"
                >
                  <Pencil className="w-4 h-4" />
                </button>

                <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                  <div className="flex-1 px-4 py-2.5 rounded-full bg-black/55 backdrop-blur-xl border border-white/20 text-sm font-bold text-white truncate">
                    {dream.title}
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const nextAchieved = !dream.achieved;
                      onUpdateDream(dream.id, {
                        achieved: nextAchieved,
                        progressPct: nextAchieved ? 100 : 50,
                      });
                      if (nextAchieved) {
                        playCoinSound();
                        onTriggerConfetti();
                      }
                    }}
                    title={dream.achieved ? 'Achieved!' : 'Mark Achieved'}
                    className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-all ${
                      dream.achieved
                        ? 'bg-white text-[#09090B] shadow-[0_0_20px_rgba(255,255,255,0.7)] scale-105'
                        : 'bg-black/55 backdrop-blur-xl border border-white/25 text-white hover:bg-white/20'
                    }`}
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                  </button>
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/15">
                  <div
                    style={{ width: `${pct}%` }}
                    className={`h-full transition-all duration-500 ${
                      dream.achieved ? 'bg-[#2E8BFF]' : 'bg-white'
                    }`}
                  />
                </div>
              </div>

              {/* Small editable text bars below each dream */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="rounded-2xl bg-[#070B14]/85 backdrop-blur-xl border border-white/10 p-2 space-y-1.5"
              >
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-[#2E8BFF]/25 focus-within:border-[#2E8BFF]/70 transition-colors">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#60A5FA] w-20 shrink-0">
                    how
                  </span>
                  <input
                    type="text"
                    value={dream.planHow ?? ''}
                    onChange={(e) =>
                      onUpdateDream(dream.id, { planHow: e.target.value })
                    }
                    placeholder={
                      dream.category === 'Gold' ? '100 grams' : 'write target'
                    }
                    aria-label={`${dream.title} how`}
                    className="w-full bg-transparent text-xs font-semibold text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-[#2E8BFF]/25 focus-within:border-[#2E8BFF]/70 transition-colors">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#60A5FA] w-20 shrink-0">
                    time
                  </span>
                  <input
                    type="text"
                    value={dream.planTime ?? ''}
                    onChange={(e) =>
                      onUpdateDream(dream.id, { planTime: e.target.value })
                    }
                    placeholder={
                      dream.category === 'Gold' ? '15 Dec 2027' : 'target date'
                    }
                    aria-label={`${dream.title} time`}
                    className="w-full bg-transparent text-xs font-semibold text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-[#39FF14]/25 focus-within:border-[#39FF14]/70 transition-colors">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#39FF14] w-20 shrink-0">
                    per month
                  </span>
                  <input
                    type="text"
                    value={dream.planPerMonth ?? ''}
                    onChange={(e) =>
                      onUpdateDream(dream.id, {
                        planPerMonth: e.target.value,
                      })
                    }
                    placeholder={
                      dream.category === 'Gold' ? '8 grams' : 'per month'
                    }
                    aria-label={`${dream.title} per month`}
                    className="w-full bg-transparent text-xs font-semibold text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/15 focus-within:border-white/40 transition-colors">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-white/60 w-20 shrink-0">
                    more
                  </span>
                  <input
                    type="text"
                    value={dream.planMore ?? ''}
                    onChange={(e) =>
                      onUpdateDream(dream.id, { planMore: e.target.value })
                    }
                    placeholder="write your plan"
                    aria-label={`${dream.title} more`}
                    className="w-full bg-transparent text-xs font-semibold text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* FLOATING ROUND "+" BUTTON */}
      <button
        onClick={openAddDreamModal}
        aria-label="Add new dream"
        className="fixed bottom-24 right-5 z-30 w-14 h-14 rounded-full bg-white text-[#09090B] shadow-[0_12px_30px_rgba(46,139,255,0.45)] flex items-center justify-center active:scale-90 transition-transform"
      >
        <Plus className="w-7 h-7 stroke-[2.5]" />
      </button>
    </div>
  );
};

// ============================================================================
// TAB 3: MONEY TAB (Reference Electric Blue + Smoke + Magenta Bento Grid)
// ============================================================================
interface ProfitTableData {
  orderValue: number;
  swiggyPerOrder: number;
  waYouPayPerOrder: number;
  waCustomerPaysPerOrder: number;
  tier1Orders: number;
  tier2Orders: number;
  tier3Orders: number;
  swiggyM1: number;
  waM1: number;
  swiggyM2: number;
  waM2: number;
  swiggyM3: number;
  waM3: number;
  note: string;
}

const PROFIT_TABLE_STORAGE_KEY = 'ruchitva_profit_table_v1';

const DEFAULT_PROFIT_TABLE: ProfitTableData = {
  orderValue: 150,
  swiggyPerOrder: 46,
  waYouPayPerOrder: 43,
  waCustomerPaysPerOrder: 88,
  tier1Orders: 20,
  tier2Orders: 40,
  tier3Orders: 65,
  swiggyM1: 27300,
  waM1: 52800,
  swiggyM2: 54600,
  waM2: 105600,
  swiggyM3: 88700,
  waM3: 171600,
  note: 'These numbers are before rent, gas and salary. To save this as a photo, take a screenshot.',
};

const formatFullINR = (value: number): string =>
  `₹${Math.round(value).toLocaleString('en-IN')}`;

interface MoneyScreenProps {
  money: MoneyStateData;
  onSaveEntry: (
    sales: number,
    costs: number,
    loanPaid: number,
    saved: number,
    ordersToday: number
  ) => void;
  onEditMoney?: (updates: {
    loansLeft: number;
    saved: number;
    profit: number;
    ordersToday: number;
  }) => void;
  isNight: boolean;
}

export const MoneyScreen: React.FC<MoneyScreenProps> = ({
  money,
  onSaveEntry,
  onEditMoney,
}) => {
  const [showAddSheet, setShowAddSheet] = useState<boolean>(false);
  const [showEditSheet, setShowEditSheet] = useState<boolean>(false);

  const [salesVal, setSalesVal] = useState<string>('');
  const [costsVal, setCostsVal] = useState<string>('');
  const [loanPaidVal, setLoanPaidVal] = useState<string>('');
  const [savedVal, setSavedVal] = useState<string>('');
  const [ordersTodayVal, setOrdersTodayVal] = useState<string>('');

  const [editLoansVal, setEditLoansVal] = useState<string>('');
  const [editSavedVal, setEditSavedVal] = useState<string>('');
  const [editProfitVal, setEditProfitVal] = useState<string>('');
  const [editOrdersVal, setEditOrdersVal] = useState<string>('');

  // Editable Order Profit Table state (persisted in localStorage)
  const [profitTable, setProfitTable] = useState<ProfitTableData>(() => {
    try {
      const raw = localStorage.getItem(PROFIT_TABLE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ProfitTableData>;
        return { ...DEFAULT_PROFIT_TABLE, ...parsed };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PROFIT_TABLE;
  });
  const [showProfitTableEdit, setShowProfitTableEdit] =
    useState<boolean>(false);
  const [draftTable, setDraftTable] =
    useState<ProfitTableData>(DEFAULT_PROFIT_TABLE);

  useEffect(() => {
    try {
      localStorage.setItem(
        PROFIT_TABLE_STORAGE_KEY,
        JSON.stringify(profitTable)
      );
    } catch {
      // ignore storage errors
    }
  }, [profitTable]);

  const openProfitTableEdit = () => {
    setDraftTable({ ...profitTable });
    setShowProfitTableEdit(true);
  };

  const handleAutoCalcDraftTable = () => {
    setDraftTable((prev) => ({
      ...prev,
      swiggyM1: Math.round(prev.swiggyPerOrder * prev.tier1Orders * 30),
      waM1: Math.round(prev.waCustomerPaysPerOrder * prev.tier1Orders * 30),
      swiggyM2: Math.round(prev.swiggyPerOrder * prev.tier2Orders * 30),
      waM2: Math.round(prev.waCustomerPaysPerOrder * prev.tier2Orders * 30),
      swiggyM3: Math.round(prev.swiggyPerOrder * prev.tier3Orders * 30),
      waM3: Math.round(prev.waCustomerPaysPerOrder * prev.tier3Orders * 30),
    }));
  };

  const handleSaveProfitTable = (e: React.FormEvent) => {
    e.preventDefault();
    playStepChime();
    setProfitTable({
      ...draftTable,
      orderValue: Math.max(0, Number(draftTable.orderValue) || 0),
      swiggyPerOrder: Math.max(0, Number(draftTable.swiggyPerOrder) || 0),
      waYouPayPerOrder: Math.max(0, Number(draftTable.waYouPayPerOrder) || 0),
      waCustomerPaysPerOrder: Math.max(
        0,
        Number(draftTable.waCustomerPaysPerOrder) || 0
      ),
      tier1Orders: Math.max(0, Number(draftTable.tier1Orders) || 0),
      tier2Orders: Math.max(0, Number(draftTable.tier2Orders) || 0),
      tier3Orders: Math.max(0, Number(draftTable.tier3Orders) || 0),
      swiggyM1: Math.max(0, Number(draftTable.swiggyM1) || 0),
      waM1: Math.max(0, Number(draftTable.waM1) || 0),
      swiggyM2: Math.max(0, Number(draftTable.swiggyM2) || 0),
      waM2: Math.max(0, Number(draftTable.waM2) || 0),
      swiggyM3: Math.max(0, Number(draftTable.swiggyM3) || 0),
      waM3: Math.max(0, Number(draftTable.waM3) || 0),
    });
    setShowProfitTableEdit(false);
  };

  const dayOfYear = Math.floor(Date.now() / 86400000);
  const advisorQuote = MONEY_QUOTES[dayOfYear % MONEY_QUOTES.length];

  const openEditSheet = () => {
    setEditLoansVal(String(money.loansLeft ?? 0));
    setEditSavedVal(String(money.saved ?? 0));
    setEditProfitVal(String(money.profit ?? 0));
    setEditOrdersVal(String(money.ordersToday ?? 0));
    setShowEditSheet(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const s = Number(salesVal) || 0;
    const c = Number(costsVal) || 0;
    const lp = Number(loanPaidVal) || 0;
    const sv = Number(savedVal) || 0;
    const ord = Number(ordersTodayVal) || 0;
    playCoinSound();
    onSaveEntry(s, c, lp, sv, ord);
    setSalesVal('');
    setCostsVal('');
    setLoanPaidVal('');
    setSavedVal('');
    setOrdersTodayVal('');
    setShowAddSheet(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    playStepChime();
    onEditMoney?.({
      loansLeft: Math.max(0, Number(editLoansVal) || 0),
      saved: Math.max(0, Number(editSavedVal) || 0),
      profit: Math.max(0, Number(editProfitVal) || 0),
      ordersToday: Math.max(0, Number(editOrdersVal) || 0),
    });
    setShowEditSheet(false);
  };

  return (
    <div className="space-y-4 pb-28 pt-2 text-white">
      {/* EDIT MONEY MODAL */}
      {showEditSheet && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xl flex items-center justify-center p-5">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-sm rounded-[30px] sss-smoke-card p-6 space-y-4"
          >
            <h2 className="text-2xl font-bold text-center tracking-tight">
              Edit Money
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl p-3.5 bg-white/[0.06] border border-white/15">
                <label className="block text-xs font-semibold text-white/65 mb-1">
                  Loans left
                </label>
                <input
                  type="number"
                  placeholder="0"
                  value={editLoansVal}
                  onChange={(e) => setEditLoansVal(e.target.value)}
                  className="font-dotmatrix w-full bg-transparent text-2xl text-white focus:outline-none"
                />
              </div>

              <div className="rounded-2xl p-3.5 bg-white/[0.06] border border-white/15">
                <label className="block text-xs font-semibold text-white/65 mb-1">
                  Saved
                </label>
                <input
                  type="number"
                  placeholder="0"
                  value={editSavedVal}
                  onChange={(e) => setEditSavedVal(e.target.value)}
                  className="font-dotmatrix w-full bg-transparent text-2xl text-white focus:outline-none"
                />
              </div>

              <div className="rounded-2xl p-3.5 bg-white/[0.06] border border-white/15">
                <label className="block text-xs font-semibold text-white/65 mb-1">
                  Profit
                </label>
                <input
                  type="number"
                  placeholder="0"
                  value={editProfitVal}
                  onChange={(e) => setEditProfitVal(e.target.value)}
                  className="font-dotmatrix w-full bg-transparent text-2xl text-white focus:outline-none"
                />
              </div>

              <div className="rounded-2xl p-3.5 bg-white/[0.06] border border-white/15">
                <label className="block text-xs font-semibold text-white/65 mb-1">
                  Orders today
                </label>
                <input
                  type="number"
                  placeholder="0"
                  value={editOrdersVal}
                  onChange={(e) => setEditOrdersVal(e.target.value)}
                  className="font-dotmatrix w-full bg-transparent text-2xl text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowEditSheet(false)}
                className="min-h-[46px] py-3 rounded-full dusk-glass text-white font-bold text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[46px] py-3 rounded-full bg-[#39FF14] text-[#051404] font-extrabold text-sm shadow-[0_0_20px_rgba(57,255,20,0.35)]"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ADD DAILY MODAL */}
      {showAddSheet && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xl flex items-center justify-center p-5">
          <form
            onSubmit={handleSave}
            className="w-full max-w-sm rounded-[30px] sss-smoke-card p-6 space-y-4"
          >
            <h2 className="text-2xl font-bold text-center tracking-tight">
              Add Daily
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl p-3.5 bg-white/[0.06] border border-white/15">
                <label className="block text-xs font-semibold text-white/65 mb-1">
                  Sales
                </label>
                <input
                  type="number"
                  placeholder="0"
                  value={salesVal}
                  onChange={(e) => setSalesVal(e.target.value)}
                  className="font-dotmatrix w-full bg-transparent text-2xl text-white focus:outline-none"
                />
              </div>

              <div className="rounded-2xl p-3.5 bg-white/[0.06] border border-white/15">
                <label className="block text-xs font-semibold text-white/65 mb-1">
                  Costs
                </label>
                <input
                  type="number"
                  placeholder="0"
                  value={costsVal}
                  onChange={(e) => setCostsVal(e.target.value)}
                  className="font-dotmatrix w-full bg-transparent text-2xl text-white focus:outline-none"
                />
              </div>

              <div className="rounded-2xl p-3.5 bg-white/[0.06] border border-white/15">
                <label className="block text-xs font-semibold text-white/65 mb-1">
                  Loan paid
                </label>
                <input
                  type="number"
                  placeholder="0"
                  value={loanPaidVal}
                  onChange={(e) => setLoanPaidVal(e.target.value)}
                  className="font-dotmatrix w-full bg-transparent text-2xl text-white focus:outline-none"
                />
              </div>

              <div className="rounded-2xl p-3.5 bg-white/[0.06] border border-white/15">
                <label className="block text-xs font-semibold text-white/65 mb-1">
                  Saved
                </label>
                <input
                  type="number"
                  placeholder="0"
                  value={savedVal}
                  onChange={(e) => setSavedVal(e.target.value)}
                  className="font-dotmatrix w-full bg-transparent text-2xl text-white focus:outline-none"
                />
              </div>

              <div className="col-span-2 rounded-2xl p-3.5 bg-white/[0.06] border border-white/15 flex items-center justify-between gap-3">
                <label className="text-xs font-bold text-white/75">
                  Orders today
                </label>
                <input
                  type="number"
                  placeholder="25"
                  value={ordersTodayVal}
                  onChange={(e) => setOrdersTodayVal(e.target.value)}
                  className="font-dotmatrix w-28 text-right bg-transparent text-2xl text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddSheet(false)}
                className="min-h-[46px] py-3 rounded-full dusk-glass text-white font-bold text-sm"
              >
                Back
              </button>
              <button
                type="submit"
                className="min-h-[46px] py-3 rounded-full bg-white text-[#09090B] font-extrabold text-sm shadow-md"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Hero Electric Blue Card: Loans Left + Edit Button */}
      <div className="sss-blue-card rounded-[30px] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-white/90">
            Loans Left
          </span>
          <button
            type="button"
            onClick={openEditSheet}
            aria-label="Edit money"
            title="Edit Money"
            className="h-9 px-3.5 rounded-full bg-[#39FF14] text-[#051404] flex items-center gap-1.5 text-xs font-bold shadow-[0_0_16px_rgba(57,255,20,0.4)] active:scale-95 transition-transform"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="font-dotmatrix text-3xl sm:text-4xl text-white tracking-tight">
              {formatShortINR(money.loansLeft)}
            </div>
            <p className="text-xs font-medium text-sky-100/75 mt-1">
              Target: Loan Free by 2027
            </p>
          </div>

          <div className="w-16 h-16 rounded-full border-2 border-dashed border-[#39FF14]/70 bg-black/25 flex items-center justify-center">
            <span className="font-dotmatrix text-xs text-white">
              {money.ordersToday ?? 25} ord
            </span>
          </div>
        </div>
      </div>

      {/* 2-Column Bento Row: Neon Blue Saved Card + Neon Green Profit Card */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-[28px] p-5 flex flex-col justify-between min-h-[132px] bg-[#060E1F]/90 border border-[#2E8BFF]/35 shadow-[0_14px_34px_-12px_rgba(46,139,255,0.28)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#93C5FD]">Saved</span>
            <button
              type="button"
              onClick={openEditSheet}
              aria-label="Edit saved amount"
              title="Edit saved"
              className="w-6 h-6 rounded-full bg-[#2E8BFF]/15 border border-[#2E8BFF]/40 text-[#60A5FA] hover:bg-[#2E8BFF] hover:text-white flex items-center justify-center active:scale-90 transition-colors"
            >
              <Pencil className="w-3 h-3" />
            </button>
          </div>
          <div className="font-dotmatrix text-2xl sm:text-3xl text-white mt-2">
            {formatShortINR(money.saved)}
          </div>
          <span className="text-[11px] font-medium text-[#93C5FD]/65 mt-2">
            Goal ₹5L
          </span>
        </div>

        <div className="rounded-[28px] p-5 flex flex-col justify-between min-h-[132px] bg-[#051408]/90 border border-[#39FF14]/40 shadow-[0_14px_34px_-12px_rgba(57,255,20,0.25)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#B8FFB0]">Profit</span>
            <button
              type="button"
              onClick={openEditSheet}
              aria-label="Edit profit"
              title="Edit profit"
              className="w-6 h-6 rounded-full bg-[#39FF14]/15 border border-[#39FF14]/45 text-[#39FF14] hover:bg-[#39FF14] hover:text-[#051404] flex items-center justify-center active:scale-90 transition-colors"
            >
              <Pencil className="w-3 h-3" />
            </button>
          </div>
          <div className="font-dotmatrix text-2xl sm:text-3xl text-[#39FF14] mt-2">
            {formatShortINR(money.profit)}
          </div>
          <span className="text-[11px] font-medium text-[#B8FFB0]/70 mt-2">
            Latest net
          </span>
        </div>
      </div>

      {/* ORDER PROFIT & MONTHLY PROFIT TABLE (Neon Dark Pink Filled Card like Loans Left) */}
      <section className="sss-neon-pink-card rounded-[30px] p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-bold tracking-tight text-white">
            Profit on one {formatFullINR(profitTable.orderValue)} order
          </h3>
          <button
            type="button"
            onClick={openProfitTableEdit}
            aria-label="Edit profit table"
            className="h-8 px-3 rounded-full bg-[#39FF14] text-[#051404] flex items-center gap-1.5 text-xs font-bold shrink-0 shadow-[0_0_16px_rgba(57,255,20,0.4)] transition-transform active:scale-95"
          >
            <Pencil className="w-3 h-3" />
            <span>Edit</span>
          </button>
        </div>

        {/* Row 1: Swiggy/Zomato (Neon Blue) + WhatsApp you pay transport (Neon Blue) */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl px-3 py-4 text-center bg-black/40 backdrop-blur-md border border-[#60A5FA]/45 shadow-[0_0_20px_rgba(46,139,255,0.16)] flex flex-col items-center justify-center gap-1">
            <Bike className="w-4 h-4 text-[#60A5FA]" />
            <span className="text-[11px] font-medium text-[#BFDBFE] leading-tight">
              Swiggy / Zomato
            </span>
            <span className="font-dotmatrix text-2xl text-[#60A5FA] leading-tight mt-0.5 tabular-nums">
              {formatFullINR(profitTable.swiggyPerOrder)}
            </span>
          </div>

          <div className="rounded-2xl px-3 py-4 text-center bg-black/40 backdrop-blur-md border border-[#60A5FA]/40 flex flex-col items-center justify-center gap-1">
            <Truck className="w-4 h-4 text-[#60A5FA]" />
            <span className="text-[11px] font-medium text-[#BFDBFE] leading-tight">
              WhatsApp, you pay transport
            </span>
            <span className="font-dotmatrix text-2xl text-[#60A5FA] leading-tight mt-0.5 tabular-nums">
              {formatFullINR(profitTable.waYouPayPerOrder)}
            </span>
          </div>
        </div>

        {/* Row 2: Full Width — WhatsApp, customer pays transport (Neon Green) */}
        <div className="rounded-2xl px-4 py-4 text-center bg-black/40 backdrop-blur-md border border-[#39FF14]/55 shadow-[0_0_22px_rgba(57,255,20,0.18)] flex flex-col items-center justify-center gap-1">
          <MessageCircle className="w-4 h-4 text-[#39FF14]" />
          <span className="text-[11px] font-medium text-[#D2FFC9] leading-tight">
            WhatsApp, customer pays transport
          </span>
          <span className="font-dotmatrix text-3xl text-[#39FF14] leading-tight mt-0.5 tabular-nums">
            {formatFullINR(profitTable.waCustomerPaysPerOrder)}
          </span>
        </div>

        {/* Monthly Profit Section */}
        <div className="pt-1 space-y-2.5">
          <h4 className="text-sm sm:text-base font-bold tracking-tight text-white">
            Monthly profit ({formatFullINR(profitTable.orderValue)} order)
          </h4>

          <div className="grid grid-cols-2 gap-2.5">
            {[
              {
                orders: profitTable.tier1Orders,
                swiggy: profitTable.swiggyM1,
                wa: profitTable.waM1,
              },
              {
                orders: profitTable.tier2Orders,
                swiggy: profitTable.swiggyM2,
                wa: profitTable.waM2,
              },
              {
                orders: profitTable.tier3Orders,
                swiggy: profitTable.swiggyM3,
                wa: profitTable.waM3,
              },
            ].map((row, idx) => (
              <React.Fragment key={idx}>
                <div className="rounded-2xl px-3 py-3.5 text-center bg-black/40 backdrop-blur-md border border-[#60A5FA]/40 flex flex-col items-center justify-center gap-0.5">
                  <span className="text-[10.5px] font-medium text-[#BFDBFE] leading-tight">
                    Swiggy/Zomato · {row.orders} a day
                  </span>
                  <span className="font-dotmatrix text-xl text-[#60A5FA] tabular-nums mt-0.5">
                    {formatFullINR(row.swiggy)}
                  </span>
                </div>

                <div className="rounded-2xl px-3 py-3.5 text-center bg-black/40 backdrop-blur-md border border-[#39FF14]/45 flex flex-col items-center justify-center gap-0.5">
                  <span className="text-[10.5px] font-medium text-[#D2FFC9] leading-tight">
                    WhatsApp · {row.orders} a day
                  </span>
                  <span className="font-dotmatrix text-xl text-[#39FF14] tabular-nums mt-0.5">
                    {formatFullINR(row.wa)}
                  </span>
                </div>
              </React.Fragment>
            ))}
          </div>

          <p className="text-[11px] font-normal text-pink-100/80 pt-1 leading-relaxed">
            {profitTable.note}
          </p>
        </div>
      </section>

      {/* EDIT PROFIT TABLE MODAL */}
      {showProfitTableEdit && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveProfitTable}
            className="w-full max-w-sm rounded-[28px] bg-[#070B14] border border-[#39FF14]/35 p-5 space-y-4 shadow-2xl my-auto max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight">
                Edit Profit Table
              </h2>
              <button
                type="button"
                onClick={handleAutoCalcDraftTable}
                className="px-3 py-1 rounded-full bg-[#2E8BFF]/20 border border-[#2E8BFF]/50 text-[#60A5FA] text-[11px] font-semibold"
              >
                Auto-calc
              </button>
            </div>

            <div className="space-y-3">
              <div className="rounded-2xl p-3 bg-[#2E8BFF]/[0.1] border border-[#2E8BFF]/35 flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-[#93C5FD]">
                  Order value (₹)
                </label>
                <input
                  type="number"
                  value={draftTable.orderValue}
                  onChange={(e) =>
                    setDraftTable((p) => ({
                      ...p,
                      orderValue: Number(e.target.value),
                    }))
                  }
                  className="font-dotmatrix w-24 text-right bg-transparent text-xl text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl p-3 bg-[#2E8BFF]/[0.08] border border-[#2E8BFF]/35">
                  <label className="block text-[11px] font-medium text-[#93C5FD] mb-1">
                    Swiggy / Zomato (₹)
                  </label>
                  <input
                    type="number"
                    value={draftTable.swiggyPerOrder}
                    onChange={(e) =>
                      setDraftTable((p) => ({
                        ...p,
                        swiggyPerOrder: Number(e.target.value),
                      }))
                    }
                    className="font-dotmatrix w-full bg-transparent text-xl text-[#60A5FA] focus:outline-none"
                  />
                </div>

                <div className="rounded-2xl p-3 bg-[#2E8BFF]/[0.08] border border-[#2E8BFF]/35">
                  <label className="block text-[11px] font-medium text-[#93C5FD] mb-1">
                    WA you pay (₹)
                  </label>
                  <input
                    type="number"
                    value={draftTable.waYouPayPerOrder}
                    onChange={(e) =>
                      setDraftTable((p) => ({
                        ...p,
                        waYouPayPerOrder: Number(e.target.value),
                      }))
                    }
                    className="font-dotmatrix w-full bg-transparent text-xl text-[#60A5FA] focus:outline-none"
                  />
                </div>

                <div className="col-span-2 rounded-2xl p-3 bg-[#39FF14]/[0.1] border border-[#39FF14]/40 flex items-center justify-between gap-2">
                  <label className="text-[11px] font-medium text-[#B8FFB0]">
                    WA customer pays (₹)
                  </label>
                  <input
                    type="number"
                    value={draftTable.waCustomerPaysPerOrder}
                    onChange={(e) =>
                      setDraftTable((p) => ({
                        ...p,
                        waCustomerPaysPerOrder: Number(e.target.value),
                      }))
                    }
                    className="font-dotmatrix w-24 text-right bg-transparent text-xl text-[#39FF14] focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-1 space-y-2">
                <span className="text-[11px] font-semibold text-white/60 block">
                  Monthly Rows (Orders/day · Swiggy ₹ · WhatsApp ₹)
                </span>

                {(
                  [
                    ['tier1Orders', 'swiggyM1', 'waM1'],
                    ['tier2Orders', 'swiggyM2', 'waM2'],
                    ['tier3Orders', 'swiggyM3', 'waM3'],
                  ] as const
                ).map(([tierKey, sKey, wKey], rowIdx) => (
                  <div
                    key={rowIdx}
                    className="grid grid-cols-3 gap-2 items-center"
                  >
                    <input
                      type="number"
                      aria-label={`Row ${rowIdx + 1} orders per day`}
                      value={draftTable[tierKey]}
                      onChange={(e) =>
                        setDraftTable((p) => ({
                          ...p,
                          [tierKey]: Number(e.target.value),
                        }))
                      }
                      className="font-dotmatrix px-2.5 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white text-center focus:outline-none"
                    />
                    <input
                      type="number"
                      aria-label={`Row ${rowIdx + 1} Swiggy monthly profit`}
                      value={draftTable[sKey]}
                      onChange={(e) =>
                        setDraftTable((p) => ({
                          ...p,
                          [sKey]: Number(e.target.value),
                        }))
                      }
                      className="font-dotmatrix px-2.5 py-2 rounded-xl bg-[#2E8BFF]/[0.1] border border-[#2E8BFF]/40 text-sm text-[#60A5FA] text-center focus:outline-none"
                    />
                    <input
                      type="number"
                      aria-label={`Row ${rowIdx + 1} WhatsApp monthly profit`}
                      value={draftTable[wKey]}
                      onChange={(e) =>
                        setDraftTable((p) => ({
                          ...p,
                          [wKey]: Number(e.target.value),
                        }))
                      }
                      className="font-dotmatrix px-2.5 py-2 rounded-xl bg-[#39FF14]/[0.1] border border-[#39FF14]/40 text-sm text-[#39FF14] text-center focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowProfitTableEdit(false)}
                className="min-h-[44px] py-2.5 rounded-full bg-white/[0.08] border border-white/15 text-white font-bold text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] py-2.5 rounded-full bg-[#39FF14] text-[#051404] font-extrabold text-sm shadow-[0_0_20px_rgba(57,255,20,0.35)]"
              >
                Save Table
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Weekly Activity Bar Chart Card (Smoke Glass) */}
      <div className="sss-smoke-card rounded-[28px] p-5">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-bold tracking-tight text-white">
            Weekly Flow
          </span>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-[#2E8BFF]/15 border border-[#2E8BFF]/35 text-[11px] font-semibold text-[#93C5FD] tabular-nums">
              This week
            </span>
            <button
              type="button"
              onClick={openEditSheet}
              aria-label="Edit weekly flow"
              title="Edit money"
              className="w-6 h-6 rounded-full bg-[#2E8BFF]/15 border border-[#2E8BFF]/40 text-[#60A5FA] hover:bg-[#2E8BFF] hover:text-white flex items-center justify-center active:scale-90 transition-colors"
            >
              <Pencil className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="flex items-end justify-between gap-2.5 h-28 px-2">
          {money.weeklyBars.map((bar, idx) => (
            <div
              key={idx}
              className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
            >
              <div
                style={{
                  height: `${bar.pct}%`,
                  background:
                    idx % 2 === 0
                      ? 'linear-gradient(180deg, #60A5FA 0%, #1D4ED8 100%)'
                      : 'linear-gradient(180deg, #39FF14 0%, #15803D 100%)',
                }}
                className="w-full max-w-[24px] rounded-full transition-all duration-500 shadow-[0_0_12px_rgba(46,139,255,0.25)]"
              />
              <span className="font-dotmatrix text-[11px] text-white/60">
                {bar.day}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={openEditSheet}
          className="min-h-[50px] py-3.5 rounded-full bg-[#2E8BFF]/15 border border-[#2E8BFF]/45 text-[#93C5FD] font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition-transform"
        >
          <Pencil className="w-4 h-4 text-[#60A5FA]" />
          <span>Edit Money</span>
        </button>

        <button
          type="button"
          onClick={() => setShowAddSheet(true)}
          className="min-h-[50px] py-3.5 rounded-full bg-[#39FF14] text-[#051404] font-extrabold text-sm shadow-[0_10px_28px_rgba(57,255,20,0.3)] active:scale-[0.99] transition-transform"
        >
          Add Daily
        </button>
      </div>

      <p className="text-center text-xs font-medium text-white/55 pt-1">
        “{advisorQuote.quote}” — {advisorQuote.author}
      </p>
    </div>
  );
};
