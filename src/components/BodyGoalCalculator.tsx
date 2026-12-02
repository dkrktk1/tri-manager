import React, { useState, useEffect, useMemo } from 'react';
import {
  Target,
  Activity,
  Flame,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Check,
  Calendar,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface MacroTargets {
  carbs: number;
  protein: number;
  fat: number;
  kcal: number;
  intensityLabel: string;
}

interface BodyMetricsState {
  weight: number;
  muscleMass: number;
  fatMass: number;
  bodyFatPct: number;
}

type TrainingIntensityKey = 'rest' | 'normal' | 'high';

interface SavedBodyGoalState {
  current: BodyMetricsState;
  target: BodyMetricsState;
  targetWeeks: number;
  intensity: TrainingIntensityKey;
}

interface BodyGoalCalculatorProps {
  isOpen?: boolean;
  onToggle?: () => void;
  onApplyMacros: (macros: MacroTargets) => void;
}

const STORAGE_KEY = 'triathlon_body_goal_v1';

const INTENSITY_OPTIONS: {
  key: TrainingIntensityKey;
  label: string;
  multiplier: number;
  badge: string;
}[] = [
  { key: 'rest', label: '휴식일', multiplier: 1.45, badge: '×1.45' },
  { key: 'normal', label: '일반 훈련일', multiplier: 1.72, badge: '×1.72' },
  { key: 'high', label: '고강도 훈련일', multiplier: 1.9, badge: '×1.90' },
];

function getIntensityLabel(key: TrainingIntensityKey): string {
  const opt =
    INTENSITY_OPTIONS.find((item) => item.key === key) || INTENSITY_OPTIONS[1];
  return `${opt.label} (${opt.badge})`;
}

export function getSavedIntensityLabel(): string {
  return getIntensityLabel(loadSavedState().intensity);
}

const DEFAULT_STATE: SavedBodyGoalState = {
  current: {
    weight: 71.6,
    muscleMass: 33.6,
    fatMass: 12.1,
    bodyFatPct: 16.9,
  },
  target: {
    weight: 70.5,
    muscleMass: 34.8,
    fatMass: 8.1,
    bodyFatPct: 11.5,
  },
  targetWeeks: 12,
  intensity: 'normal',
};

const round1 = (val: number) => Math.round(val * 10) / 10;

function isValidMetrics(obj: unknown): obj is BodyMetricsState {
  if (!obj || typeof obj !== 'object') return false;
  const m = obj as Record<string, unknown>;
  return (
    typeof m.weight === 'number' &&
    Number.isFinite(m.weight) &&
    typeof m.muscleMass === 'number' &&
    Number.isFinite(m.muscleMass) &&
    typeof m.fatMass === 'number' &&
    Number.isFinite(m.fatMass) &&
    typeof m.bodyFatPct === 'number' &&
    Number.isFinite(m.bodyFatPct)
  );
}

function loadSavedState(): SavedBodyGoalState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_STATE;

    const current = isValidMetrics(parsed.current)
      ? parsed.current
      : DEFAULT_STATE.current;
    const target = isValidMetrics(parsed.target)
      ? parsed.target
      : DEFAULT_STATE.target;
    const targetWeeks =
      typeof parsed.targetWeeks === 'number' && Number.isFinite(parsed.targetWeeks)
        ? Math.min(52, Math.max(4, Math.round(parsed.targetWeeks)))
        : DEFAULT_STATE.targetWeeks;
    const intensity: TrainingIntensityKey =
      parsed.intensity === 'rest' ||
      parsed.intensity === 'normal' ||
      parsed.intensity === 'high'
        ? parsed.intensity
        : DEFAULT_STATE.intensity;

    return { current, target, targetWeeks, intensity };
  } catch {
    return DEFAULT_STATE;
  }
}

export function calculateBodyGoalNutrition(state: SavedBodyGoalState) {
  const { current, target, targetWeeks, intensity } = state;
  const intensityObj =
    INTENSITY_OPTIONS.find((opt) => opt.key === intensity) ||
    INTENSITY_OPTIONS[1];

  // 1. Current Lean Body Mass
  const currentLBM = Math.max(0, current.weight - current.fatMass);

  // 2. Katch-McArdle BMR
  const bmr = 370 + 21.6 * currentLBM;

  // 3. TDEE
  const tdee = bmr * intensityObj.multiplier;

  // 4. Raw daily calorie delta
  const safeWeeks = Math.max(1, targetWeeks);
  const rawDelta =
    ((target.fatMass - current.fatMass) * 7700 +
      (target.muscleMass - current.muscleMass) * 2500) /
    (safeWeeks * 7);

  // 5. Safety guardrails: clamp between -600 and +400 kcal/day
  const clampedDelta = Math.min(400, Math.max(-600, rawDelta));
  const isClamped = rawDelta < -600 || rawDelta > 400;
  const recommendedKcal = Math.round(Math.max(bmr, tdee + clampedDelta));

  // 6. Recommended macros
  const protein = Math.round(current.weight * (clampedDelta < -300 ? 2.1 : 2.0));
  const fat = Math.max(
    Math.round(current.weight * 0.7),
    Math.round((recommendedKcal * 0.22) / 9)
  );
  const carbs = Math.max(
    0,
    Math.round((recommendedKcal - protein * 4 - fat * 9) / 4)
  );

  return {
    currentLBM,
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    rawDelta: Math.round(rawDelta),
    clampedDelta: Math.round(clampedDelta),
    isClamped,
    recommendedKcal,
    protein,
    fat,
    carbs,
  };
}

interface DecimalInputProps {
  value: number;
  onChange: (nextVal: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit: string;
  ariaLabel: string;
  accent?: 'slate' | 'indigo';
}

const DecimalInput: React.FC<DecimalInputProps> = ({
  value,
  onChange,
  min = 0,
  max = 300,
  unit,
  ariaLabel,
  accent = 'slate',
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState(value.toFixed(1));

  useEffect(() => {
    if (!isFocused) {
      setDraft(value.toFixed(1));
    }
  }, [value, isFocused]);

  const focusBorder =
    accent === 'indigo'
      ? 'focus:border-indigo-500'
      : 'focus:border-orange-500';

  return (
    <div className="flex items-center gap-1">
      <input
        type="text"
        inputMode="decimal"
        aria-label={ariaLabel}
        value={isFocused ? draft : value.toFixed(1)}
        onFocus={(e) => {
          setIsFocused(true);
          setDraft(value.toFixed(1));
          e.currentTarget.select();
        }}
        onChange={(e) => {
          // Allow digits and at most one decimal point, max 1 decimal digit
          const raw = e.target.value.replace(/[^0-9.]/g, '');
          const parts = raw.split('.');
          const normalized =
            parts.length > 1
              ? `${parts[0]}.${parts.slice(1).join('').slice(0, 1)}`
              : raw;
          setDraft(normalized);

          if (normalized !== '' && normalized !== '.') {
            const parsed = parseFloat(normalized);
            if (Number.isFinite(parsed)) {
              const clamped = Math.min(max, Math.max(min, round1(parsed)));
              onChange(clamped);
            }
          }
        }}
        onBlur={() => {
          setIsFocused(false);
          const parsed = parseFloat(draft);
          if (!Number.isFinite(parsed)) {
            setDraft(value.toFixed(1));
            return;
          }
          const clamped = Math.min(max, Math.max(min, round1(parsed)));
          onChange(clamped);
          setDraft(clamped.toFixed(1));
        }}
        className={`w-full min-w-0 bg-white border border-slate-200 ${focusBorder} focus:outline-none rounded-lg px-2 py-1.5 text-xs sm:text-sm font-black font-mono text-slate-900 text-right transition-colors`}
      />
      <span className="text-[11px] font-bold text-slate-400 shrink-0 w-4">
        {unit}
      </span>
    </div>
  );
};

export const BodyGoalCalculator: React.FC<BodyGoalCalculatorProps> = ({
  isOpen = true,
  onToggle,
  onApplyMacros,
}) => {
  const [goalState, setGoalState] = useState<SavedBodyGoalState>(() =>
    loadSavedState()
  );
  const [justApplied, setJustApplied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(goalState));
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [goalState]);

  const calc = useMemo(
    () => calculateBodyGoalNutrition(goalState),
    [goalState]
  );

  const commitStateAndSync = (nextState: SavedBodyGoalState) => {
    setGoalState(nextState);
    const nextCalc = calculateBodyGoalNutrition(nextState);
    onApplyMacros({
      carbs: nextCalc.carbs,
      protein: nextCalc.protein,
      fat: nextCalc.fat,
      kcal: nextCalc.recommendedKcal,
      intensityLabel: getIntensityLabel(nextState.intensity),
    });
  };

  // Auto-sync weight / bodyFatPct / fatMass within either Current or Target
  const handleMetricChange = (
    group: 'current' | 'target',
    field: keyof BodyMetricsState,
    rawVal: number
  ) => {
    const prevMetrics = goalState[group];
    const nextMetrics: BodyMetricsState = { ...prevMetrics };

    if (field === 'weight') {
      const nextWeight = Math.max(20, Math.min(250, round1(rawVal)));
      nextMetrics.weight = nextWeight;
      nextMetrics.fatMass = round1(nextWeight * (prevMetrics.bodyFatPct / 100));
    } else if (field === 'bodyFatPct') {
      const nextPct = Math.max(2, Math.min(65, round1(rawVal)));
      nextMetrics.bodyFatPct = nextPct;
      nextMetrics.fatMass = round1(prevMetrics.weight * (nextPct / 100));
    } else if (field === 'fatMass') {
      const nextFat = Math.max(0, Math.min(prevMetrics.weight, round1(rawVal)));
      nextMetrics.fatMass = nextFat;
      nextMetrics.bodyFatPct =
        prevMetrics.weight > 0
          ? round1((nextFat / prevMetrics.weight) * 100)
          : 0;
    } else if (field === 'muscleMass') {
      nextMetrics.muscleMass = Math.max(0, Math.min(150, round1(rawVal)));
    }

    commitStateAndSync({
      ...goalState,
      [group]: nextMetrics,
    });
  };

  const handleWeeksChange = (nextWeeks: number) => {
    const clamped = Math.min(52, Math.max(4, Math.round(nextWeeks)));
    commitStateAndSync({
      ...goalState,
      targetWeeks: clamped,
    });
  };

  const handleIntensityChange = (nextIntensity: TrainingIntensityKey) => {
    commitStateAndSync({
      ...goalState,
      intensity: nextIntensity,
    });
  };

  const handleReapply = () => {
    onApplyMacros({
      carbs: calc.carbs,
      protein: calc.protein,
      fat: calc.fat,
      kcal: calc.recommendedKcal,
      intensityLabel: getIntensityLabel(goalState.intensity),
    });
    setJustApplied(true);
    window.setTimeout(() => setJustApplied(false), 1600);
  };

  const handleReset = () => {
    commitStateAndSync(DEFAULT_STATE);
  };

  const currentLBM = Math.max(
    0,
    goalState.current.weight - goalState.current.fatMass
  );
  const targetLBM = Math.max(
    0,
    goalState.target.weight - goalState.target.fatMass
  );
  const currentMaxMuscle = round1(currentLBM * 0.6);
  const targetMaxMuscle = round1(targetLBM * 0.6);
  const isCurrentMuscleWarn = goalState.current.muscleMass > currentLBM * 0.6;
  const isTargetMuscleWarn = goalState.target.muscleMass > targetLBM * 0.6;

  const weightDiff = round1(goalState.target.weight - goalState.current.weight);
  const muscleDiff = round1(
    goalState.target.muscleMass - goalState.current.muscleMass
  );
  const fatDiff = round1(goalState.target.fatMass - goalState.current.fatMass);
  const fatPctDiff = round1(
    goalState.target.bodyFatPct - goalState.current.bodyFatPct
  );

  const formatDiff = (val: number, unit: string) =>
    `${val > 0 ? '+' : ''}${val.toFixed(1)}${unit}`;

  return (
    <section className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Accordion Header */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full p-4 sm:p-5 flex items-center justify-between text-left focus:outline-none hover:bg-slate-50 transition-colors gap-3"
      >
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <Target size={16} className="text-indigo-600 shrink-0" />
          <h2 className="text-sm font-bold text-slate-800">
            체성분 목표 & 자동 칼로리 계산기
          </h2>
          <span className="text-[11px] font-mono font-bold text-orange-600 bg-orange-50 border border-orange-100 px-2 py-0.5 rounded-lg whitespace-nowrap">
            권장 {calc.recommendedKcal.toLocaleString()} kcal
          </span>
        </div>
        {isOpen ? (
          <ChevronUp size={18} className="text-slate-400 shrink-0" />
        ) : (
          <ChevronDown size={18} className="text-slate-400 shrink-0" />
        )}
      </button>

      {/* Accordion Body */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden border-t border-slate-100"
          >
            <div className="p-4 sm:p-5 space-y-4">
              {/* Current vs Target 2-Column Compact Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Current State Card */}
                <div className="bg-slate-50/80 rounded-xl p-3.5 border border-slate-200/70 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-slate-500" />
                      현재 체성분
                    </span>
                    <span className="text-[10px] font-mono font-semibold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200/80">
                      제지방 {round1(currentLBM).toFixed(1)}kg
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-600 block">
                        체중
                      </label>
                      <DecimalInput
                        value={goalState.current.weight}
                        onChange={(v) =>
                          handleMetricChange('current', 'weight', v)
                        }
                        min={20}
                        max={250}
                        unit="kg"
                        ariaLabel="현재 체중(kg)"
                        accent="slate"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <label className="text-[11px] font-bold text-slate-600">
                          골격근량
                        </label>
                        {isCurrentMuscleWarn && (
                          <span
                            title={`골격근량이 제지방량의 60%(${currentMaxMuscle}kg)를 초과합니다.`}
                            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-orange-600 bg-orange-50 border border-orange-200 px-1.5 py-0.2 rounded cursor-help"
                          >
                            <AlertTriangle size={10} />
                            60% 초과
                          </span>
                        )}
                      </div>
                      <DecimalInput
                        value={goalState.current.muscleMass}
                        onChange={(v) =>
                          handleMetricChange('current', 'muscleMass', v)
                        }
                        min={0}
                        max={150}
                        unit="kg"
                        ariaLabel="현재 골격근량(kg)"
                        accent="slate"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-600 block">
                        체지방량
                      </label>
                      <DecimalInput
                        value={goalState.current.fatMass}
                        onChange={(v) =>
                          handleMetricChange('current', 'fatMass', v)
                        }
                        min={0}
                        max={goalState.current.weight}
                        unit="kg"
                        ariaLabel="현재 체지방량(kg)"
                        accent="slate"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-600 block">
                        체지방률
                      </label>
                      <DecimalInput
                        value={goalState.current.bodyFatPct}
                        onChange={(v) =>
                          handleMetricChange('current', 'bodyFatPct', v)
                        }
                        min={2}
                        max={65}
                        unit="%"
                        ariaLabel="현재 체지방률(%)"
                        accent="slate"
                      />
                    </div>
                  </div>

                  {isCurrentMuscleWarn && (
                    <p className="text-[11px] text-orange-700 bg-orange-50/90 border border-orange-200/80 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 break-keep">
                      <AlertTriangle size={13} className="shrink-0 text-orange-500" />
                      <span>
                        현재 골격근량이 제지방량의 60%({currentMaxMuscle}kg)를 초과하는 비현실적인 수치입니다.
                      </span>
                    </p>
                  )}
                </div>

                {/* Target State Card */}
                <div className="bg-indigo-50/40 rounded-xl p-3.5 border border-indigo-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-indigo-900 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-indigo-600" />
                      목표 체성분
                    </span>
                    <span className="text-[10px] font-mono font-semibold text-indigo-700 bg-white px-2 py-0.5 rounded-md border border-indigo-100">
                      제지방 {round1(targetLBM).toFixed(1)}kg
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <label className="text-[11px] font-bold text-slate-700">
                          체중
                        </label>
                        <span className="text-[10px] font-mono font-bold text-indigo-600">
                          {formatDiff(weightDiff, 'kg')}
                        </span>
                      </div>
                      <DecimalInput
                        value={goalState.target.weight}
                        onChange={(v) =>
                          handleMetricChange('target', 'weight', v)
                        }
                        min={20}
                        max={250}
                        unit="kg"
                        ariaLabel="목표 체중(kg)"
                        accent="indigo"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <label className="text-[11px] font-bold text-slate-700">
                          골격근량
                        </label>
                        {isTargetMuscleWarn ? (
                          <span
                            title={`골격근량이 목표 제지방량의 60%(${targetMaxMuscle}kg)를 초과합니다.`}
                            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-orange-600 bg-orange-50 border border-orange-200 px-1.5 py-0.2 rounded cursor-help"
                          >
                            <AlertTriangle size={10} />
                            60% 초과
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono font-bold text-emerald-600">
                            {formatDiff(muscleDiff, 'kg')}
                          </span>
                        )}
                      </div>
                      <DecimalInput
                        value={goalState.target.muscleMass}
                        onChange={(v) =>
                          handleMetricChange('target', 'muscleMass', v)
                        }
                        min={0}
                        max={150}
                        unit="kg"
                        ariaLabel="목표 골격근량(kg)"
                        accent="indigo"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <label className="text-[11px] font-bold text-slate-700">
                          체지방량
                        </label>
                        <span className="text-[10px] font-mono font-bold text-orange-600">
                          {formatDiff(fatDiff, 'kg')}
                        </span>
                      </div>
                      <DecimalInput
                        value={goalState.target.fatMass}
                        onChange={(v) =>
                          handleMetricChange('target', 'fatMass', v)
                        }
                        min={0}
                        max={goalState.target.weight}
                        unit="kg"
                        ariaLabel="목표 체지방량(kg)"
                        accent="indigo"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <label className="text-[11px] font-bold text-slate-700">
                          체지방률
                        </label>
                        <span className="text-[10px] font-mono font-bold text-orange-600">
                          {formatDiff(fatPctDiff, '%')}
                        </span>
                      </div>
                      <DecimalInput
                        value={goalState.target.bodyFatPct}
                        onChange={(v) =>
                          handleMetricChange('target', 'bodyFatPct', v)
                        }
                        min={2}
                        max={65}
                        unit="%"
                        ariaLabel="목표 체지방률(%)"
                        accent="indigo"
                      />
                    </div>
                  </div>

                  {isTargetMuscleWarn && (
                    <p className="text-[11px] text-orange-700 bg-orange-50/90 border border-orange-200/80 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 break-keep">
                      <AlertTriangle size={13} className="shrink-0 text-orange-500" />
                      <span>
                        목표 골격근량이 제지방량의 60%({targetMaxMuscle}kg)를 초과하는 비현실적인 수치입니다.
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {/* Target Weeks & Today's Training Intensity */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Target Period */}
                <div className="bg-slate-50/80 rounded-xl p-3.5 border border-slate-100 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="target-weeks-slider"
                      className="text-xs font-bold text-slate-800 flex items-center gap-1.5"
                    >
                      <Calendar size={14} className="text-indigo-600" />
                      목표 기간
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min={4}
                        max={52}
                        aria-label="목표 기간(주)"
                        value={goalState.targetWeeks}
                        onChange={(e) => {
                          const parsed = parseInt(e.target.value, 10);
                          if (Number.isFinite(parsed)) {
                            handleWeeksChange(parsed);
                          }
                        }}
                        className="w-14 bg-white border border-indigo-200 focus:border-indigo-500 focus:outline-none rounded-lg px-2 py-0.5 text-xs font-black font-mono text-indigo-700 text-right"
                      />
                      <span className="text-xs font-bold text-slate-500">
                        주 ({goalState.targetWeeks * 7}일)
                      </span>
                    </div>
                  </div>
                  <input
                    id="target-weeks-slider"
                    type="range"
                    min={4}
                    max={52}
                    step={1}
                    value={goalState.targetWeeks}
                    onChange={(e) => handleWeeksChange(Number(e.target.value))}
                    className="w-full accent-indigo-600 bg-slate-200 h-2 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>4주</span>
                    <span>12주</span>
                    <span>24주</span>
                    <span>52주</span>
                  </div>
                </div>

                {/* Today's Training Intensity */}
                <div className="bg-slate-50/80 rounded-xl p-3.5 border border-slate-100 space-y-2 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Activity size={14} className="text-orange-500" />
                      오늘의 훈련 강도
                    </span>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="text-[11px] font-semibold text-slate-400 hover:text-orange-600 flex items-center gap-1 transition-colors"
                    >
                      <RotateCcw size={11} />
                      기본값
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {INTENSITY_OPTIONS.map((opt) => {
                      const isActive = goalState.intensity === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => handleIntensityChange(opt.key)}
                          className={`py-2 px-1.5 rounded-xl border text-center transition-all ${
                            isActive
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50/40'
                          }`}
                        >
                          <div className="text-[11px] font-bold leading-tight break-keep">
                            {opt.label}
                          </div>
                          <div
                            className={`text-[10px] font-mono font-semibold mt-0.5 ${
                              isActive ? 'text-indigo-100' : 'text-slate-400'
                            }`}
                          >
                            {opt.badge}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Safety Guardrail Warning Badge */}
              {calc.isClamped && (
                <div className="bg-orange-50 border border-orange-200/80 rounded-xl px-3.5 py-2.5 flex items-start gap-2 text-xs text-orange-800">
                  <AlertTriangle
                    size={15}
                    className="text-orange-500 shrink-0 mt-0.5"
                  />
                  <div className="break-keep leading-snug">
                    <span className="font-bold">
                      목표 기간이 다소 짧습니다. 안전한 범위로 자동 보정되었습니다.
                    </span>{' '}
                    <span className="text-[11px] text-orange-700 font-mono">
                      (계산값 {calc.rawDelta > 0 ? '+' : ''}
                      {calc.rawDelta} → 적용 {calc.clampedDelta > 0 ? '+' : ''}
                      {calc.clampedDelta} kcal/일)
                    </span>
                  </div>
                </div>
              )}

              {/* Bottom Summary Badges & Reapply Action */}
              <div className="bg-gradient-to-br from-slate-50 via-indigo-50/30 to-orange-50/20 rounded-xl p-3.5 border border-slate-100 space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {/* BMR Badge */}
                  <div className="bg-white rounded-xl p-2.5 border border-slate-100 shadow-2xs">
                    <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                      <Flame size={11} className="text-slate-400 shrink-0" />
                      <span className="truncate">추정 기초대사량(BMR)</span>
                    </div>
                    <div className="text-xs sm:text-sm font-black font-mono text-slate-800 mt-1">
                      {calc.bmr.toLocaleString()}{' '}
                      <span className="text-[10px] font-bold text-slate-400">
                        kcal
                      </span>
                    </div>
                  </div>

                  {/* TDEE Badge */}
                  <div className="bg-white rounded-xl p-2.5 border border-slate-100 shadow-2xs">
                    <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                      <Activity size={11} className="text-indigo-500 shrink-0" />
                      <span className="truncate">일일 소비열량(TDEE)</span>
                    </div>
                    <div className="text-xs sm:text-sm font-black font-mono text-indigo-700 mt-1">
                      {calc.tdee.toLocaleString()}{' '}
                      <span className="text-[10px] font-bold text-indigo-400">
                        kcal
                      </span>
                    </div>
                  </div>

                  {/* Calorie Delta Badge */}
                  <div className="bg-white rounded-xl p-2.5 border border-slate-100 shadow-2xs">
                    <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                      {calc.clampedDelta <= 0 ? (
                        <TrendingDown
                          size={11}
                          className="text-orange-500 shrink-0"
                        />
                      ) : (
                        <TrendingUp
                          size={11}
                          className="text-emerald-500 shrink-0"
                        />
                      )}
                      <span className="truncate">일일 칼로리 조절폭</span>
                    </div>
                    <div
                      className={`text-xs sm:text-sm font-black font-mono mt-1 ${
                        calc.clampedDelta < 0
                          ? 'text-orange-600'
                          : calc.clampedDelta > 0
                          ? 'text-emerald-600'
                          : 'text-slate-700'
                      }`}
                    >
                      {calc.clampedDelta > 0 ? '+' : ''}
                      {calc.clampedDelta}{' '}
                      <span className="text-[10px] font-bold opacity-70">
                        kcal/일
                      </span>
                    </div>
                  </div>
                </div>

                {/* Calculated Daily Macro Target Bar + Reapply Button */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1 border-t border-slate-200/60">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="font-bold text-slate-600">
                      목표 권장 섭취량:
                    </span>
                    <span className="font-mono font-black text-slate-900 bg-white px-2 py-0.5 rounded-lg border border-slate-200">
                      {calc.recommendedKcal.toLocaleString()} kcal
                    </span>
                    <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-lg">
                      탄 {calc.carbs}g
                    </span>
                    <span className="font-mono font-bold text-orange-700 bg-orange-50 px-2 py-0.5 rounded-lg">
                      단 {calc.protein}g
                    </span>
                    <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg">
                      지 {calc.fat}g
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleReapply}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 shrink-0 ${
                      justApplied
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                    }`}
                  >
                    {justApplied ? (
                      <>
                        <Check size={13} />
                        4끼 배분표에 적용됨
                      </>
                    ) : (
                      <>
                        <RefreshCw size={12} />
                        목표 기준 재적용
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
