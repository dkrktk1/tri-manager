import React, { useState, useEffect } from 'react';
import {
  Target,
  Activity,
  Flame,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Calendar,
  Briefcase,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ACTIVITY_LEVEL_OPTIONS,
  ActivityLevelKey,
  BodyGoalState,
  BodyMetricsState,
  UnifiedNutritionResult,
  round1,
} from '../utils/nutritionCalculator';

interface BodyGoalCalculatorProps {
  isOpen?: boolean;
  onToggle?: () => void;
  goalState: BodyGoalState;
  nutrition: UnifiedNutritionResult;
  activePresetLabel: string;
  activeEee: number;
  onChangeGoalState: (nextState: BodyGoalState) => void;
  onResetGoalState: () => void;
}

interface DecimalInputProps {
  value: number;
  onChange: (nextVal: number) => void;
  min?: number;
  max?: number;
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
  goalState,
  nutrition,
  activePresetLabel,
  activeEee,
  onChangeGoalState,
  onResetGoalState,
}) => {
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

    onChangeGoalState({
      ...goalState,
      [group]: nextMetrics,
    });
  };

  const handleWeeksChange = (nextWeeks: number) => {
    const clamped = Math.min(52, Math.max(4, Math.round(nextWeeks)));
    onChangeGoalState({
      ...goalState,
      targetWeeks: clamped,
    });
  };

  const handleActivityChange = (nextActivity: ActivityLevelKey) => {
    onChangeGoalState({
      ...goalState,
      activityLevel: nextActivity,
    });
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
          <span className="text-[11px] font-bold text-orange-600 bg-orange-50 border border-orange-100 px-2 py-0.5 rounded-lg whitespace-nowrap">
            {activePresetLabel} · 권장{' '}
            <span className="font-mono">
              {nutrition.finalKcal.toLocaleString()} kcal
            </span>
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
                            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-orange-600 bg-orange-50 border border-orange-200 px-1.5 rounded cursor-help"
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
                      <AlertTriangle
                        size={13}
                        className="shrink-0 text-orange-500"
                      />
                      <span>
                        현재 골격근량이 제지방량의 60%({currentMaxMuscle}kg)를
                        초과하는 비현실적인 수치입니다.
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
                            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-orange-600 bg-orange-50 border border-orange-200 px-1.5 rounded cursor-help"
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
                      <AlertTriangle
                        size={13}
                        className="shrink-0 text-orange-500"
                      />
                      <span>
                        목표 골격근량이 제지방량의 60%({targetMaxMuscle}kg)를
                        초과하는 비현실적인 수치입니다.
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {/* Target Weeks & Daily Non-Exercise Activity Level (NEAT) */}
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

                {/* Daily Non-Exercise Activity Level (NEAT) */}
                <div className="bg-slate-50/80 rounded-xl p-3.5 border border-slate-100 space-y-2 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Briefcase size={14} className="text-orange-500" />
                      일상 활동 수준 (비운동 대사)
                    </span>
                    <button
                      type="button"
                      onClick={onResetGoalState}
                      className="text-[11px] font-semibold text-slate-400 hover:text-orange-600 flex items-center gap-1 transition-colors shrink-0"
                    >
                      <RotateCcw size={11} />
                      기본값
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {ACTIVITY_LEVEL_OPTIONS.map((opt) => {
                      const isActive = goalState.activityLevel === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => handleActivityChange(opt.key)}
                          className={`py-2 px-2.5 rounded-xl border text-center transition-all ${
                            isActive
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50/40'
                          }`}
                        >
                          <div className="text-xs font-bold leading-tight">
                            {opt.label}{' '}
                            <span
                              className={`font-mono ${
                                isActive ? 'text-indigo-100' : 'text-slate-400'
                              }`}
                            >
                              {opt.badge}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Safety Guardrail Warning Badge */}
              {nutrition.isClamped && (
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
                      (계산값 {nutrition.rawDelta > 0 ? '+' : ''}
                      {nutrition.rawDelta} → 적용{' '}
                      {nutrition.clampedDelta > 0 ? '+' : ''}
                      {nutrition.clampedDelta} kcal/일)
                    </span>
                  </div>
                </div>
              )}

              {/* Bottom Summary Badges (BMR | NEAT | TDEE | Daily Delta) */}
              <div className="bg-gradient-to-br from-slate-50 via-indigo-50/30 to-orange-50/20 rounded-xl p-3.5 border border-slate-100 space-y-3">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                  {/* BMR Badge */}
                  <div className="bg-white rounded-xl p-2.5 border border-slate-100 shadow-2xs">
                    <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                      <Flame size={11} className="text-slate-400 shrink-0" />
                      <span className="truncate">추정 기초대사량(BMR)</span>
                    </div>
                    <div className="text-xs sm:text-sm font-black font-mono text-slate-800 mt-1">
                      {nutrition.bmr.toLocaleString()}{' '}
                      <span className="text-[10px] font-bold text-slate-400">
                        kcal
                      </span>
                    </div>
                  </div>

                  {/* NEAT Badge */}
                  <div className="bg-white rounded-xl p-2.5 border border-slate-100 shadow-2xs">
                    <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                      <Briefcase size={11} className="text-slate-500 shrink-0" />
                      <span className="truncate">일상 대사(NEAT)</span>
                    </div>
                    <div className="text-xs sm:text-sm font-black font-mono text-slate-800 mt-1">
                      {nutrition.neat.toLocaleString()}{' '}
                      <span className="text-[10px] font-bold text-slate-400">
                        kcal
                      </span>
                    </div>
                  </div>

                  {/* TDEE Badge */}
                  <div className="bg-white rounded-xl p-2.5 border border-indigo-100 shadow-2xs">
                    <div className="text-[10px] font-bold text-indigo-500 flex items-center gap-1">
                      <Activity size={11} className="text-indigo-500 shrink-0" />
                      <span className="truncate">일일 소비열량(TDEE)</span>
                    </div>
                    <div className="text-xs sm:text-sm font-black font-mono text-indigo-700 mt-1">
                      {nutrition.tdee.toLocaleString()}{' '}
                      <span className="text-[10px] font-bold text-indigo-400">
                        kcal
                      </span>
                    </div>
                    <div className="text-[9px] font-mono text-slate-400 mt-0.5 truncate">
                      NEAT + EEE {activeEee.toLocaleString()}
                    </div>
                  </div>

                  {/* Calorie Delta Badge */}
                  <div className="bg-white rounded-xl p-2.5 border border-slate-100 shadow-2xs">
                    <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                      {nutrition.clampedDelta <= 0 ? (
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
                        nutrition.clampedDelta < 0
                          ? 'text-orange-600'
                          : nutrition.clampedDelta > 0
                          ? 'text-emerald-600'
                          : 'text-slate-700'
                      }`}
                    >
                      {nutrition.clampedDelta > 0 ? '+' : ''}
                      {nutrition.clampedDelta}{' '}
                      <span className="text-[10px] font-bold opacity-70">
                        kcal/일
                      </span>
                    </div>
                  </div>
                </div>

                {/* Calculated Daily Macro Target Summary Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1.5 border-t border-slate-200/60">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="font-bold text-slate-600">
                      목표 권장 섭취량:
                    </span>
                    <span className="font-mono font-black text-slate-900 bg-white px-2 py-0.5 rounded-lg border border-slate-200">
                      {nutrition.finalKcal.toLocaleString()} kcal
                    </span>
                    <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-lg">
                      탄 {nutrition.carbs}g
                    </span>
                    <span className="font-mono font-bold text-orange-700 bg-orange-50 px-2 py-0.5 rounded-lg">
                      단 {nutrition.protein}g
                    </span>
                    <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg">
                      지 {nutrition.fat}g
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-indigo-600 whitespace-nowrap">
                    하단 8종 스케줄 배분표와 실시간 자동 연동
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
