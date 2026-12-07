import React, { useState, useEffect } from 'react';
import {
  Utensils,
  RotateCcw,
  Plus,
  Minus,
  Flame,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Clock,
  Activity,
  ShieldCheck,
  AlertTriangle,
  Info,
  Calendar,
  Check,
  CheckCircle2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BodyGoalState,
  MacroKey,
  MealSlot,
  SCHEDULE_PRESETS,
  SchedulePresetId,
  calcKcal,
  calculateUnifiedNutrition,
  getPresetById,
} from '../utils/nutritionCalculator';

interface DailyMealPlannerProps {
  isOpen?: boolean;
  onToggle?: () => void;
  goalState: BodyGoalState;
  presetId: SchedulePresetId;
  eee: number;
  slots: MealSlot[];
  completedSlotIds: string[];
  currentFFM: number;
  onSelectPreset: (presetId: SchedulePresetId) => void;
  onResetCurrentPreset: () => void;
  onEeeChange: (nextEee: number) => void;
  onTotalMacroChange: (macro: MacroKey, nextTotal: number) => void;
  onSlotMacroChange: (slotId: string, macro: MacroKey, nextValue: number) => void;
  onSlotStep: (slotId: string, macro: MacroKey, delta: number) => void;
  onToggleSlotComplete: (slotId: string) => void;
  onResetCompletedSlots: () => void;
}

interface NumericInputProps {
  value: number;
  onChange: (nextValue: number) => void;
  max?: number;
  className?: string;
  ariaLabel: string;
}

const NumericInput: React.FC<NumericInputProps> = ({
  value,
  onChange,
  max = 5000,
  className = '',
  ariaLabel,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    if (!isFocused) {
      setDraft(String(value));
    }
  }, [value, isFocused]);

  return (
    <input
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      aria-label={ariaLabel}
      value={isFocused ? draft : String(value)}
      onFocus={(e) => {
        setIsFocused(true);
        setDraft(String(value));
        e.currentTarget.select();
      }}
      onChange={(e) => {
        const cleaned = e.target.value.replace(/[^0-9]/g, '');
        setDraft(cleaned);
        if (cleaned !== '') {
          const parsed = Math.min(max, Math.max(0, parseInt(cleaned, 10)));
          onChange(parsed);
        }
      }}
      onBlur={() => {
        setIsFocused(false);
        if (draft === '') {
          onChange(0);
          setDraft('0');
        } else {
          const parsed = Math.min(max, Math.max(0, parseInt(draft, 10)));
          onChange(parsed);
          setDraft(String(parsed));
        }
      }}
      className={className}
    />
  );
};

export const DailyMealPlanner: React.FC<DailyMealPlannerProps> = ({
  isOpen = true,
  onToggle,
  goalState,
  presetId,
  eee,
  slots,
  completedSlotIds,
  currentFFM,
  onSelectPreset,
  onResetCurrentPreset,
  onEeeChange,
  onTotalMacroChange,
  onSlotMacroChange,
  onSlotStep,
  onToggleSlotComplete,
  onResetCompletedSlots,
}) => {
  const currentPreset = getPresetById(presetId);

  // Derived daily totals directly from slots
  const totalCarbs = slots.reduce((sum, s) => sum + s.carbs, 0);
  const totalProtein = slots.reduce((sum, s) => sum + s.protein, 0);
  const totalFat = slots.reduce((sum, s) => sum + s.fat, 0);
  const totalKcal = calcKcal(totalCarbs, totalProtein, totalFat);

  // Completed & Remaining targets calculation
  const completedSet = new Set(completedSlotIds);
  const completedCount = slots.filter((s) => completedSet.has(s.id)).length;
  const completedCarbs = slots.reduce(
    (sum, s) => (completedSet.has(s.id) ? sum + s.carbs : sum),
    0
  );
  const completedProtein = slots.reduce(
    (sum, s) => (completedSet.has(s.id) ? sum + s.protein : sum),
    0
  );
  const completedFat = slots.reduce(
    (sum, s) => (completedSet.has(s.id) ? sum + s.fat : sum),
    0
  );
  const remainingCarbs = Math.max(0, totalCarbs - completedCarbs);
  const remainingProtein = Math.max(0, totalProtein - completedProtein);
  const remainingFat = Math.max(0, totalFat - completedFat);
  const remainingKcal = Math.max(
    0,
    totalKcal - calcKcal(completedCarbs, completedProtein, completedFat)
  );
  const isAllCompleted = slots.length > 0 && completedCount === slots.length;

  const carbKcal = totalCarbs * 4;
  const proteinKcal = totalProtein * 4;
  const fatKcal = totalFat * 9;

  const carbPct = totalKcal > 0 ? Math.round((carbKcal / totalKcal) * 100) : 0;
  const proteinPct = totalKcal > 0 ? Math.round((proteinKcal / totalKcal) * 100) : 0;
  const fatPct = totalKcal > 0 ? Math.max(0, 100 - carbPct - proteinPct) : 0;

  // Real-Time Energy Availability (EA)
  const safeFFM = currentFFM > 0 ? currentFFM : 59.5;
  const eaValue = (totalKcal - eee) / safeFFM;
  const eaFormatted = eaValue.toFixed(1);

  const eaStatus: 'safe' | 'borderline' | 'low' =
    eaValue >= 30 ? 'safe' : eaValue >= 27 ? 'borderline' : 'low';

  const eaStatusConfig = {
    safe: {
      label: '안전 (회복·퍼포먼스 양호)',
      shortLabel: '안전',
      badgeClass: 'bg-emerald-50 border-emerald-200 text-emerald-700',
      valueClass: 'text-emerald-700',
      icon: ShieldCheck,
    },
    borderline: {
      label: '감량 경계선 - 공복 주의',
      shortLabel: '감량 경계선',
      badgeClass: 'bg-orange-50 border-orange-200 text-orange-700',
      valueClass: 'text-orange-600',
      icon: AlertTriangle,
    },
    low: {
      label: '저에너지 결핍 주의 - 탄수화물 추가 권장',
      shortLabel: '결핍 주의',
      badgeClass: 'bg-rose-50 border-rose-200 text-rose-700',
      valueClass: 'text-rose-600',
      icon: AlertTriangle,
    },
  }[eaStatus];

  const EaIcon = eaStatusConfig.icon;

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
          <Utensils size={16} className="text-indigo-600 shrink-0" />
          <h2 className="text-sm font-bold text-slate-800">
            데일리 영양 타이밍 & 배분 플래너
          </h2>
          <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-lg whitespace-nowrap">
            {currentPreset.shortLabel}
          </span>
          <span className="text-[11px] font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-lg whitespace-nowrap">
            {totalKcal.toLocaleString()} kcal
          </span>
          <span
            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg border whitespace-nowrap ${eaStatusConfig.badgeClass}`}
          >
            EA {eaFormatted} ({eaStatusConfig.shortLabel})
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
            {/* 1. Weekly Training Schedule Presets (8 Dynamic Buttons) */}
            <div className="p-4 sm:p-5 bg-slate-50/60 border-b border-slate-100 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Calendar size={14} className="text-indigo-600 shrink-0" />
                  <span className="text-xs font-extrabold text-slate-800">
                    주간 훈련 스케줄 프리셋 (8종)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onResetCurrentPreset}
                  className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-white text-slate-600 border border-slate-200 hover:border-orange-300 hover:text-orange-600 hover:bg-orange-50/40 transition-all flex items-center gap-1 whitespace-nowrap"
                >
                  <RotateCcw size={12} />
                  현재 프리셋 초기화
                </button>
              </div>

              {/* Compact 2-row Grid on Desktop / 2-col on Mobile with Live Dynamic Kcal */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SCHEDULE_PRESETS.map((preset) => {
                  const isActive = preset.id === presetId;
                  const dynamicPresetKcal = calculateUnifiedNutrition(
                    goalState,
                    preset.eee
                  ).finalKcal;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onSelectPreset(preset.id)}
                      className={`px-2.5 py-2 rounded-xl border text-left transition-all flex flex-col justify-between ${
                        isActive
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40'
                      }`}
                    >
                      <span className="text-[11px] font-extrabold leading-tight break-keep">
                        {preset.shortLabel}
                      </span>
                      <div className="flex items-center justify-between gap-1 mt-1">
                        <span
                          className={`text-[10px] font-mono font-bold ${
                            isActive ? 'text-indigo-100' : 'text-indigo-600'
                          }`}
                        >
                          {dynamicPresetKcal.toLocaleString()} kcal
                        </span>
                        <span
                          className={`text-[9px] font-mono ${
                            isActive ? 'text-indigo-200' : 'text-slate-400'
                          }`}
                        >
                          {preset.slots.length}슬롯
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 1-Line Core Strategy Banner */}
              <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl px-3.5 py-2.5 flex items-start gap-2">
                <Info size={14} className="text-indigo-600 shrink-0 mt-0.5" />
                <div className="text-[11px] leading-relaxed break-keep">
                  <span className="font-extrabold text-indigo-900">
                    [{currentPreset.fullLabel}]
                  </span>{' '}
                  <span className="text-slate-700 font-medium">
                    {currentPreset.strategy}
                  </span>
                </div>
              </div>
            </div>

            {/* 2. TOP PANEL: Daily Totals, EEE & Real-Time Energy Availability (EA) */}
            <div className="p-4 sm:p-5 bg-gradient-to-br from-slate-50/90 via-indigo-50/30 to-orange-50/20 border-b border-slate-100 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                      <Sparkles size={13} className="text-indigo-600" />
                      하루 목표 총량 설정 (자동 슬롯 분배)
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700 bg-white border border-indigo-100 px-2 py-0.5 rounded-lg shadow-2xs">
                      <Activity size={10} className="text-indigo-500" />
                      통합 연동: {currentPreset.shortLabel} (운동 소모{' '}
                      {eee.toLocaleString()} kcal)
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5 break-keep">
                    상단 총량 수정 시 단백질·지방 0g 슬롯은 유지한 채 식사 슬롯에만 비례 분배됩니다.
                  </p>
                </div>

                {/* Total Calories Badge */}
                <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-orange-100 shadow-2xs self-start sm:self-auto shrink-0">
                  <div className="p-1.5 bg-orange-50 text-orange-500 rounded-lg">
                    <Flame size={16} className="fill-current" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 leading-none">
                      하루 총 섭취 열량
                    </div>
                    <div className="text-base sm:text-lg font-black text-slate-900 font-mono leading-tight mt-0.5">
                      {totalKcal.toLocaleString()}{' '}
                      <span className="text-xs font-bold text-orange-600">
                        kcal
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Real-Time Energy Availability (EA) & Editable EEE Panel */}
              <div
                className={`rounded-xl p-3 border flex flex-col md:flex-row md:items-center justify-between gap-3 ${eaStatusConfig.badgeClass}`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <EaIcon size={18} className="shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-extrabold">
                        에너지 가용성 (EA)
                      </span>
                      <span
                        className={`text-sm font-black font-mono ${eaStatusConfig.valueClass}`}
                      >
                        {eaFormatted} kcal/kg FFM
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold mt-0.5 break-keep opacity-90">
                      {eaStatusConfig.label} · (섭취 {totalKcal.toLocaleString()} - 운동{' '}
                      {eee.toLocaleString()}) ÷ 제지방 {safeFFM.toFixed(1)}kg
                    </p>
                  </div>
                </div>

                {/* Editable EEE Input (Live Syncs with Upper TDEE & Lower Slots) */}
                <div className="flex items-center gap-2 bg-white/90 rounded-lg px-2.5 py-1.5 border border-black/10 shrink-0 self-start md:self-auto">
                  <span className="text-[11px] font-bold text-slate-600 whitespace-nowrap">
                    운동 소모(EEE)
                  </span>
                  <NumericInput
                    value={eee}
                    onChange={onEeeChange}
                    max={5000}
                    ariaLabel="추정 운동 소모량 EEE (kcal)"
                    className="w-16 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white focus:outline-none rounded-md px-1.5 py-0.5 text-xs font-black font-mono text-slate-900 text-right"
                  />
                  <span className="text-[10px] font-bold text-slate-400">
                    kcal
                  </span>
                </div>
              </div>

              {/* Editable Daily Macro Inputs */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {/* Carbs Total */}
                <div className="bg-white rounded-xl p-3 border border-indigo-100 shadow-2xs space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-bold text-indigo-700 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
                      탄수화물
                    </span>
                    <span className="text-[10px] font-mono font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-md">
                      {carbPct}%
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <NumericInput
                      value={totalCarbs}
                      onChange={(v) => onTotalMacroChange('carbs', v)}
                      max={1500}
                      ariaLabel="하루 총 탄수화물(g)"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white focus:outline-none rounded-lg px-2 py-1.5 text-sm sm:text-base font-black font-mono text-slate-900 text-right transition-colors"
                    />
                    <span className="text-xs font-bold text-slate-400 shrink-0">
                      g
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono text-right">
                    {carbKcal.toLocaleString()} kcal
                  </div>
                </div>

                {/* Protein Total */}
                <div className="bg-white rounded-xl p-3 border border-orange-100 shadow-2xs space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-bold text-orange-700 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" />
                      단백질
                    </span>
                    <span className="text-[10px] font-mono font-bold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded-md">
                      {proteinPct}%
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <NumericInput
                      value={totalProtein}
                      onChange={(v) => onTotalMacroChange('protein', v)}
                      max={1500}
                      ariaLabel="하루 총 단백질(g)"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white focus:outline-none rounded-lg px-2 py-1.5 text-sm sm:text-base font-black font-mono text-slate-900 text-right transition-colors"
                    />
                    <span className="text-xs font-bold text-slate-400 shrink-0">
                      g
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono text-right">
                    {proteinKcal.toLocaleString()} kcal
                  </div>
                </div>

                {/* Fat Total */}
                <div className="bg-white rounded-xl p-3 border border-emerald-100 shadow-2xs space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                      지방
                    </span>
                    <span className="text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                      {fatPct}%
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <NumericInput
                      value={totalFat}
                      onChange={(v) => onTotalMacroChange('fat', v)}
                      max={1500}
                      ariaLabel="하루 총 지방(g)"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:outline-none rounded-lg px-2 py-1.5 text-sm sm:text-base font-black font-mono text-slate-900 text-right transition-colors"
                    />
                    <span className="text-xs font-bold text-slate-400 shrink-0">
                      g
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono text-right">
                    {fatKcal.toLocaleString()} kcal
                  </div>
                </div>
              </div>

              {/* Macro Calorie Ratio Segmented SVG Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-slate-600">
                    탄·단·지 칼로리 비율
                  </span>
                  <div className="flex items-center gap-3 font-mono text-[11px] font-bold">
                    <span className="text-indigo-600">탄 {carbPct}%</span>
                    <span className="text-orange-600">단 {proteinPct}%</span>
                    <span className="text-emerald-600">지 {fatPct}%</span>
                  </div>
                </div>
                <svg
                  viewBox="0 0 100 10"
                  preserveAspectRatio="none"
                  role="img"
                  aria-label={`탄수화물 ${carbPct}%, 단백질 ${proteinPct}%, 지방 ${fatPct}%`}
                  className="w-full h-2.5 rounded-full overflow-hidden bg-slate-200/70 block"
                >
                  <rect
                    x={0}
                    y={0}
                    width={carbPct}
                    height={10}
                    className="fill-indigo-500 transition-all duration-300"
                  />
                  <rect
                    x={carbPct}
                    y={0}
                    width={proteinPct}
                    height={10}
                    className="fill-orange-500 transition-all duration-300"
                  />
                  <rect
                    x={carbPct + proteinPct}
                    y={0}
                    width={fatPct}
                    height={10}
                    className="fill-emerald-500 transition-all duration-300"
                  />
                </svg>
              </div>
              {/* Today Remaining Goal Bar (Live Syncs with Meal Checkboxes) */}
              <div
                className={`rounded-xl p-3 border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-colors ${
                  isAllCompleted
                    ? 'bg-emerald-50/80 border-emerald-200'
                    : 'bg-white border-indigo-100 shadow-2xs'
                }`}
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <CheckCircle2
                    size={15}
                    className={
                      isAllCompleted
                        ? 'text-emerald-600 shrink-0'
                        : 'text-indigo-600 shrink-0'
                    }
                  />
                  <span className="text-xs font-extrabold text-slate-800 whitespace-nowrap">
                    오늘 남은 목표
                  </span>
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md whitespace-nowrap ${
                      isAllCompleted
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    완료 {completedCount}/{slots.length}
                  </span>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2 flex-wrap">
                  {isAllCompleted ? (
                    <span className="text-xs font-extrabold text-emerald-700 whitespace-nowrap">
                      오늘 식단 목표 달성 완료!
                    </span>
                  ) : (
                    <div className="flex items-center gap-2 font-mono text-[11px] font-bold flex-wrap">
                      <span className="text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md whitespace-nowrap">
                        {remainingKcal.toLocaleString()} kcal
                      </span>
                      <span className="text-indigo-700 whitespace-nowrap">
                        탄 {remainingCarbs}g
                      </span>
                      <span className="text-orange-700 whitespace-nowrap">
                        단 {remainingProtein}g
                      </span>
                      <span className="text-emerald-700 whitespace-nowrap">
                        지 {remainingFat}g
                      </span>
                    </div>
                  )}

                  {completedCount > 0 && (
                    <button
                      type="button"
                      onClick={onResetCompletedSlots}
                      className="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-100 hover:bg-orange-50 text-slate-600 hover:text-orange-700 border border-slate-200 hover:border-orange-200 transition-colors whitespace-nowrap flex items-center gap-1"
                    >
                      <RotateCcw size={10} />
                      체크 초기화
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* 3. BOTTOM PANEL: Dynamic 4~6 Timing Slots (Bottom-Up Sync + Inline 1-Line Guides) */}
            <div className="p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Clock size={14} className="text-orange-500 shrink-0" />
                  타이밍별 세부 배분 ({slots.length}슬롯 · 섭취 완료 체크 & 개별 수정 가능)
                </span>
              </div>

              {/* Desktop Table View (md and up) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-500 bg-slate-50/70">
                      <th className="py-2.5 px-3 rounded-tl-xl">시간 / 타이밍 · 추천 구성</th>
                      <th className="py-2.5 px-2 text-center text-indigo-700 whitespace-nowrap">
                        탄수화물 (g)
                      </th>
                      <th className="py-2.5 px-2 text-center text-orange-700 whitespace-nowrap">
                        단백질 (g)
                      </th>
                      <th className="py-2.5 px-2 text-center text-emerald-700 whitespace-nowrap">
                        지방 (g)
                      </th>
                      <th className="py-2.5 px-3 text-right rounded-tr-xl whitespace-nowrap">
                        슬롯 열량
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {slots.map((slot) => {
                      const slotKcal = calcKcal(
                        slot.carbs,
                        slot.protein,
                        slot.fat
                      );
                      const sharePct =
                        totalKcal > 0
                          ? Math.round((slotKcal / totalKcal) * 100)
                          : 0;
                      const isDone = completedSet.has(slot.id);

                      return (
                        <tr
                          key={slot.id}
                          className={`transition-colors ${
                            isDone
                              ? 'bg-emerald-50/40 text-slate-400'
                              : 'hover:bg-slate-50/60'
                          }`}
                        >
                          <td className="py-3 px-3 align-middle">
                            <div className="flex items-start gap-2.5">
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={isDone}
                                aria-label={`${slot.name} 섭취 완료 체크`}
                                onClick={() => onToggleSlotComplete(slot.id)}
                                className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                  isDone
                                    ? 'bg-emerald-500 border-emerald-500 text-white shadow-2xs'
                                    : 'bg-white border-slate-300 hover:border-indigo-400 text-transparent'
                                }`}
                              >
                                <Check size={12} strokeWidth={3} />
                              </button>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span
                                    className={`px-1.5 py-0.5 rounded-md font-mono text-[11px] font-bold shrink-0 whitespace-nowrap ${
                                      isDone
                                        ? 'bg-emerald-100/80 text-emerald-700 line-through'
                                        : 'bg-indigo-50 text-indigo-700'
                                    }`}
                                  >
                                    {slot.time}
                                  </span>
                                  <span
                                    className={`font-bold ${
                                      isDone
                                        ? 'text-slate-400 line-through'
                                        : 'text-slate-900'
                                    }`}
                                  >
                                    {slot.name}
                                  </span>
                                </div>
                                <p
                                  className={`text-[11px] mt-1 leading-snug ${
                                    isDone ? 'text-slate-400' : 'text-slate-500'
                                  }`}
                                >
                                  {slot.guide}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Carbs Control */}
                          <td className="py-3 px-2 align-middle">
                            <div
                              className={`flex items-center justify-center gap-1 ${
                                isDone ? 'opacity-60' : ''
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  onSlotStep(slot.id, 'carbs', -5)
                                }
                                aria-label={`${slot.name} 탄수화물 5g 감소`}
                                className="w-6 h-7 rounded-lg bg-slate-100 hover:bg-indigo-100 hover:text-indigo-700 text-slate-500 flex items-center justify-center transition-colors shrink-0"
                              >
                                <Minus size={12} />
                              </button>
                              <NumericInput
                                value={slot.carbs}
                                onChange={(v) =>
                                  onSlotMacroChange(slot.id, 'carbs', v)
                                }
                                max={1000}
                                ariaLabel={`${slot.name} 탄수화물(g)`}
                                className="w-14 h-7 bg-white border border-slate-200 focus:border-indigo-500 focus:outline-none rounded-lg px-1.5 text-center font-mono font-bold text-slate-900 text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => onSlotStep(slot.id, 'carbs', 5)}
                                aria-label={`${slot.name} 탄수화물 5g 증가`}
                                className="w-6 h-7 rounded-lg bg-slate-100 hover:bg-indigo-100 hover:text-indigo-700 text-slate-500 flex items-center justify-center transition-colors shrink-0"
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                          </td>

                          {/* Protein Control */}
                          <td className="py-3 px-2 align-middle">
                            <div
                              className={`flex items-center justify-center gap-1 ${
                                isDone ? 'opacity-60' : ''
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  onSlotStep(slot.id, 'protein', -5)
                                }
                                aria-label={`${slot.name} 단백질 5g 감소`}
                                className="w-6 h-7 rounded-lg bg-slate-100 hover:bg-orange-100 hover:text-orange-700 text-slate-500 flex items-center justify-center transition-colors shrink-0"
                              >
                                <Minus size={12} />
                              </button>
                              <NumericInput
                                value={slot.protein}
                                onChange={(v) =>
                                  onSlotMacroChange(slot.id, 'protein', v)
                                }
                                max={500}
                                ariaLabel={`${slot.name} 단백질(g)`}
                                className="w-14 h-7 bg-white border border-slate-200 focus:border-orange-500 focus:outline-none rounded-lg px-1.5 text-center font-mono font-bold text-slate-900 text-xs"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  onSlotStep(slot.id, 'protein', 5)
                                }
                                aria-label={`${slot.name} 단백질 5g 증가`}
                                className="w-6 h-7 rounded-lg bg-slate-100 hover:bg-orange-100 hover:text-orange-700 text-slate-500 flex items-center justify-center transition-colors shrink-0"
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                          </td>

                          {/* Fat Control */}
                          <td className="py-3 px-2 align-middle">
                            <div
                              className={`flex items-center justify-center gap-1 ${
                                isDone ? 'opacity-60' : ''
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => onSlotStep(slot.id, 'fat', -2)}
                                aria-label={`${slot.name} 지방 2g 감소`}
                                className="w-6 h-7 rounded-lg bg-slate-100 hover:bg-emerald-100 hover:text-emerald-700 text-slate-500 flex items-center justify-center transition-colors shrink-0"
                              >
                                <Minus size={12} />
                              </button>
                              <NumericInput
                                value={slot.fat}
                                onChange={(v) =>
                                  onSlotMacroChange(slot.id, 'fat', v)
                                }
                                max={300}
                                ariaLabel={`${slot.name} 지방(g)`}
                                className="w-14 h-7 bg-white border border-slate-200 focus:border-emerald-500 focus:outline-none rounded-lg px-1.5 text-center font-mono font-bold text-slate-900 text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => onSlotStep(slot.id, 'fat', 2)}
                                aria-label={`${slot.name} 지방 2g 증가`}
                                className="w-6 h-7 rounded-lg bg-slate-100 hover:bg-emerald-100 hover:text-emerald-700 text-slate-500 flex items-center justify-center transition-colors shrink-0"
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                          </td>

                          {/* Slot Calories */}
                          <td className="py-3 px-3 align-middle text-right whitespace-nowrap">
                            <div
                              className={`font-mono font-black text-sm ${
                                isDone
                                  ? 'text-slate-400 line-through'
                                  : 'text-slate-900'
                              }`}
                            >
                              {slotKcal.toLocaleString()}{' '}
                              <span className="text-[10px] font-bold text-slate-400">
                                kcal
                              </span>
                            </div>
                            <div className="text-[10px] font-mono text-slate-400">
                              전체의 {sharePct}%
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-slate-100 bg-slate-50/80 text-xs font-extrabold text-slate-800">
                      <td className="py-2.5 px-3 rounded-bl-xl whitespace-nowrap">
                        하루 합계
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-indigo-700 whitespace-nowrap">
                        {totalCarbs}g
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-orange-700 whitespace-nowrap">
                        {totalProtein}g
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-emerald-700 whitespace-nowrap">
                        {totalFat}g
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-900 rounded-br-xl whitespace-nowrap">
                        {totalKcal.toLocaleString()} kcal
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Mobile Card View (below md) */}
              <div className="md:hidden space-y-2.5">
                {slots.map((slot) => {
                  const slotKcal = calcKcal(slot.carbs, slot.protein, slot.fat);
                  const sharePct =
                    totalKcal > 0
                      ? Math.round((slotKcal / totalKcal) * 100)
                      : 0;
                  const isDone = completedSet.has(slot.id);

                  return (
                    <div
                      key={slot.id}
                      className={`rounded-xl p-3 border space-y-2 transition-colors ${
                        isDone
                          ? 'bg-emerald-50/50 border-emerald-200/80'
                          : 'bg-slate-50/70 border-slate-100'
                      }`}
                    >
                      {/* Slot Card Header with Checkbox */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0 flex-1">
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={isDone}
                            aria-label={`${slot.name} 섭취 완료 체크`}
                            onClick={() => onToggleSlotComplete(slot.id)}
                            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                              isDone
                                ? 'bg-emerald-500 border-emerald-500 text-white shadow-2xs'
                                : 'bg-white border-slate-300 active:border-indigo-500 text-transparent'
                            }`}
                          >
                            <Check size={12} strokeWidth={3} />
                          </button>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`px-1.5 py-0.5 rounded-md font-mono text-[10px] font-bold shrink-0 whitespace-nowrap ${
                                  isDone
                                    ? 'bg-emerald-100 text-emerald-700 line-through'
                                    : 'bg-indigo-100 text-indigo-700'
                                }`}
                              >
                                {slot.time}
                              </span>
                              <span
                                className={`text-xs font-extrabold ${
                                  isDone
                                    ? 'text-slate-400 line-through'
                                    : 'text-slate-900'
                                }`}
                              >
                                {slot.name}
                              </span>
                            </div>
                            <p
                              className={`text-[11px] mt-1 leading-snug ${
                                isDone ? 'text-slate-400' : 'text-slate-500'
                              }`}
                            >
                              {slot.guide}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0 whitespace-nowrap">
                          <span
                            className={`text-xs font-black font-mono ${
                              isDone
                                ? 'text-slate-400 line-through'
                                : 'text-slate-900'
                            }`}
                          >
                            {slotKcal.toLocaleString()}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400 ml-0.5">
                            kcal ({sharePct}%)
                          </span>
                        </div>
                      </div>

                      {/* 3 Macro Stepper Inputs */}
                      <div
                        className={`grid grid-cols-3 gap-2 ${
                          isDone ? 'opacity-65' : ''
                        }`}
                      >
                        {/* Carbs */}
                        <div className="bg-white rounded-lg p-1.5 border border-indigo-100/80 space-y-1">
                          <div className="text-[10px] font-bold text-indigo-700 text-center whitespace-nowrap">
                            탄수화물(g)
                          </div>
                          <div className="flex items-center justify-between gap-0.5">
                            <button
                              type="button"
                              onClick={() => onSlotStep(slot.id, 'carbs', -5)}
                              aria-label={`${slot.name} 탄수화물 5g 감소`}
                              className="w-5 h-6 rounded bg-slate-100 active:bg-indigo-100 text-slate-600 flex items-center justify-center shrink-0"
                            >
                              <Minus size={11} />
                            </button>
                            <NumericInput
                              value={slot.carbs}
                              onChange={(v) =>
                                onSlotMacroChange(slot.id, 'carbs', v)
                              }
                              max={1000}
                              ariaLabel={`${slot.name} 탄수화물(g)`}
                              className="w-full min-w-0 h-6 text-center font-mono font-bold text-xs text-slate-900 focus:outline-none focus:text-indigo-700"
                            />
                            <button
                              type="button"
                              onClick={() => onSlotStep(slot.id, 'carbs', 5)}
                              aria-label={`${slot.name} 탄수화물 5g 증가`}
                              className="w-5 h-6 rounded bg-slate-100 active:bg-indigo-100 text-slate-600 flex items-center justify-center shrink-0"
                            >
                              <Plus size={11} />
                            </button>
                          </div>
                        </div>

                        {/* Protein */}
                        <div className="bg-white rounded-lg p-1.5 border border-orange-100/80 space-y-1">
                          <div className="text-[10px] font-bold text-orange-700 text-center whitespace-nowrap">
                            단백질(g)
                          </div>
                          <div className="flex items-center justify-between gap-0.5">
                            <button
                              type="button"
                              onClick={() => onSlotStep(slot.id, 'protein', -5)}
                              aria-label={`${slot.name} 단백질 5g 감소`}
                              className="w-5 h-6 rounded bg-slate-100 active:bg-orange-100 text-slate-600 flex items-center justify-center shrink-0"
                            >
                              <Minus size={11} />
                            </button>
                            <NumericInput
                              value={slot.protein}
                              onChange={(v) =>
                                onSlotMacroChange(slot.id, 'protein', v)
                              }
                              max={500}
                              ariaLabel={`${slot.name} 단백질(g)`}
                              className="w-full min-w-0 h-6 text-center font-mono font-bold text-xs text-slate-900 focus:outline-none focus:text-orange-700"
                            />
                            <button
                              type="button"
                              onClick={() => onSlotStep(slot.id, 'protein', 5)}
                              aria-label={`${slot.name} 단백질 5g 증가`}
                              className="w-5 h-6 rounded bg-slate-100 active:bg-orange-100 text-slate-600 flex items-center justify-center shrink-0"
                            >
                              <Plus size={11} />
                            </button>
                          </div>
                        </div>

                        {/* Fat */}
                        <div className="bg-white rounded-lg p-1.5 border border-emerald-100/80 space-y-1">
                          <div className="text-[10px] font-bold text-emerald-700 text-center whitespace-nowrap">
                            지방(g)
                          </div>
                          <div className="flex items-center justify-between gap-0.5">
                            <button
                              type="button"
                              onClick={() => onSlotStep(slot.id, 'fat', -2)}
                              aria-label={`${slot.name} 지방 2g 감소`}
                              className="w-5 h-6 rounded bg-slate-100 active:bg-emerald-100 text-slate-600 flex items-center justify-center shrink-0"
                            >
                              <Minus size={11} />
                            </button>
                            <NumericInput
                              value={slot.fat}
                              onChange={(v) =>
                                onSlotMacroChange(slot.id, 'fat', v)
                              }
                              max={300}
                              ariaLabel={`${slot.name} 지방(g)`}
                              className="w-full min-w-0 h-6 text-center font-mono font-bold text-xs text-slate-900 focus:outline-none focus:text-emerald-700"
                            />
                            <button
                              type="button"
                              onClick={() => onSlotStep(slot.id, 'fat', 2)}
                              aria-label={`${slot.name} 지방 2g 증가`}
                              className="w-5 h-6 rounded bg-slate-100 active:bg-emerald-100 text-slate-600 flex items-center justify-center shrink-0"
                            >
                              <Plus size={11} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Mobile Daily Totals Bar */}
                <div className="bg-slate-100/80 rounded-xl p-3 border border-slate-200/70 flex items-center justify-between gap-2 text-xs font-extrabold text-slate-800">
                  <span className="whitespace-nowrap">하루 합계</span>
                  <div className="flex items-center gap-2 font-mono text-[11px] flex-wrap justify-end">
                    <span className="text-indigo-700 whitespace-nowrap">
                      탄 {totalCarbs}g
                    </span>
                    <span className="text-orange-700 whitespace-nowrap">
                      단 {totalProtein}g
                    </span>
                    <span className="text-emerald-700 whitespace-nowrap">
                      지 {totalFat}g
                    </span>
                    <span className="text-slate-900 bg-white px-2 py-0.5 rounded-md border border-slate-200 whitespace-nowrap">
                      {totalKcal.toLocaleString()} kcal
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
