import React, { useState, useEffect, useRef } from 'react';
import {
  Utensils,
  Plus,
  Minus,
  Flame,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Clock,
  Activity,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type MacroKey = 'carbs' | 'protein' | 'fat';

interface MealItem {
  id: 'breakfast' | 'lunch' | 'snack' | 'dinner';
  name: string;
  timing: string;
  guide: string;
  carbs: number;
  protein: number;
  fat: number;
}

const STORAGE_KEY = 'triathlon_daily_meal_planner_v1';

// Default proportional distribution ratios (sum = 1.0 for each macro)
const DISTRIBUTION_RATIOS: Record<MacroKey, [number, number, number, number]> = {
  carbs: [0.22, 0.33, 0.20, 0.25],
  protein: [0.21, 0.27, 0.24, 0.28],
  fat: [0.25, 0.33, 0.17, 0.25],
};

const DEFAULT_MEALS: MealItem[] = [
  {
    id: 'breakfast',
    name: '아침',
    timing: '기상 후',
    guide: '고구마·오트밀 + 삶은 계란 2~3개 + 그릭요거트',
    carbs: 70,
    protein: 30,
    fat: 15,
  },
  {
    id: 'lunch',
    name: '점심',
    timing: '직장 점심',
    guide: '육회비빔밥·한식뷔페·백반 (밥 1공기+단백질 반찬)',
    carbs: 105,
    protein: 40,
    fat: 20,
  },
  {
    id: 'snack',
    name: '오후 간식',
    timing: '운동 1~1.5시간 전',
    guide: '바나나·베이글/식빵 + 프로틴 쉐이크 (저지방·빠른 흡수)',
    carbs: 65,
    protein: 35,
    fat: 10,
  },
  {
    id: 'dinner',
    name: '저녁',
    timing: '운동 직후',
    guide: '현미밥/흰쌀밥 + 닭가슴살·소고기·연어 + 샐러드',
    carbs: 80,
    protein: 40,
    fat: 15,
  },
];

const calcKcal = (carbs: number, protein: number, fat: number) =>
  carbs * 4 + protein * 4 + fat * 9;

/**
 * Proportionally distributes a daily total across 4 meals with integer rounding.
 * Any rounding remainder is absorbed into Lunch (index 1), or Dinner (index 3) if needed,
 * guaranteeing that the 4-meal sum matches `total` exactly.
 */
function distributeMacro(
  total: number,
  ratios: [number, number, number, number],
  adjustIndex: number = 1
): [number, number, number, number] {
  const safeTotal = Math.max(0, Math.round(total));
  const values = ratios.map((r) => Math.round(safeTotal * r)) as [
    number,
    number,
    number,
    number
  ];
  const currentSum = values[0] + values[1] + values[2] + values[3];
  let diff = safeTotal - currentSum;

  if (diff !== 0) {
    const candidate = values[adjustIndex] + diff;
    if (candidate >= 0) {
      values[adjustIndex] = candidate;
    } else {
      // Fallback: distribute negative remainder across meals with room
      for (let i = 0; i < 4 && diff !== 0; i++) {
        const idx = (adjustIndex + i) % 4;
        const delta = Math.max(-values[idx], diff);
        values[idx] += delta;
        diff -= delta;
      }
    }
  }
  return values;
}

function loadSavedMeals(): MealItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_MEALS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length !== 4) return DEFAULT_MEALS;

    return DEFAULT_MEALS.map((defaultMeal, idx) => {
      const saved = parsed[idx];
      if (!saved || typeof saved !== 'object') return defaultMeal;
      const carbs =
        typeof saved.carbs === 'number' && Number.isFinite(saved.carbs)
          ? Math.max(0, Math.round(saved.carbs))
          : defaultMeal.carbs;
      const protein =
        typeof saved.protein === 'number' && Number.isFinite(saved.protein)
          ? Math.max(0, Math.round(saved.protein))
          : defaultMeal.protein;
      const fat =
        typeof saved.fat === 'number' && Number.isFinite(saved.fat)
          ? Math.max(0, Math.round(saved.fat))
          : defaultMeal.fat;
      return {
        ...defaultMeal,
        carbs,
        protein,
        fat,
      };
    });
  } catch {
    return DEFAULT_MEALS;
  }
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
  max = 1500,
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

export interface ExternalMacroSync {
  carbs: number;
  protein: number;
  fat: number;
  version: number;
}

interface DailyMealPlannerProps {
  isOpen?: boolean;
  onToggle?: () => void;
  externalMacroSync?: ExternalMacroSync | null;
  activeIntensityLabel?: string;
}

export const DailyMealPlanner: React.FC<DailyMealPlannerProps> = ({
  isOpen = true,
  onToggle,
  externalMacroSync = null,
  activeIntensityLabel,
}) => {
  const [meals, setMeals] = useState<MealItem[]>(() => loadSavedMeals());
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const lastHandledSyncVersionRef = useRef<number>(
    externalMacroSync?.version ?? 0
  );

  useEffect(() => {
    if (
      externalMacroSync &&
      externalMacroSync.version > lastHandledSyncVersionRef.current
    ) {
      lastHandledSyncVersionRef.current = externalMacroSync.version;
      const cDist = distributeMacro(
        externalMacroSync.carbs,
        DISTRIBUTION_RATIOS.carbs,
        1
      );
      const pDist = distributeMacro(
        externalMacroSync.protein,
        DISTRIBUTION_RATIOS.protein,
        1
      );
      const fDist = distributeMacro(
        externalMacroSync.fat,
        DISTRIBUTION_RATIOS.fat,
        1
      );

      setMeals((prev) =>
        prev.map((meal, idx) => ({
          ...meal,
          carbs: cDist[idx],
          protein: pDist[idx],
          fat: fDist[idx],
        }))
      );
    }
  }, [externalMacroSync]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(meals));
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [meals]);

  // Derived daily totals (Single source of truth = meals -> guarantees zero sync loops)
  const totalCarbs = meals.reduce((sum, m) => sum + m.carbs, 0);
  const totalProtein = meals.reduce((sum, m) => sum + m.protein, 0);
  const totalFat = meals.reduce((sum, m) => sum + m.fat, 0);
  const totalKcal = calcKcal(totalCarbs, totalProtein, totalFat);

  const carbKcal = totalCarbs * 4;
  const proteinKcal = totalProtein * 4;
  const fatKcal = totalFat * 9;

  const carbPct = totalKcal > 0 ? Math.round((carbKcal / totalKcal) * 100) : 0;
  const proteinPct = totalKcal > 0 ? Math.round((proteinKcal / totalKcal) * 100) : 0;
  const fatPct = totalKcal > 0 ? Math.max(0, 100 - carbPct - proteinPct) : 0;

  // Top-Down update: changing a daily total proportionally redistributes across the 4 meals
  const handleTotalMacroChange = (macro: MacroKey, nextTotal: number) => {
    const safeTotal = Math.max(0, Math.round(nextTotal));
    const distributed = distributeMacro(safeTotal, DISTRIBUTION_RATIOS[macro], 1);
    setMeals((prev) =>
      prev.map((meal, idx) => ({
        ...meal,
        [macro]: distributed[idx],
      }))
    );
  };

  // Bottom-Up update: changing an individual meal updates ONLY that meal; totals auto-recalculate
  const handleMealMacroChange = (
    mealId: MealItem['id'],
    macro: MacroKey,
    nextValue: number
  ) => {
    const safeValue = Math.max(0, Math.round(nextValue));
    setMeals((prev) =>
      prev.map((meal) =>
        meal.id === mealId ? { ...meal, [macro]: safeValue } : meal
      )
    );
  };

  const handleMealStep = (
    mealId: MealItem['id'],
    macro: MacroKey,
    delta: number
  ) => {
    setMeals((prev) =>
      prev.map((meal) =>
        meal.id === mealId
          ? { ...meal, [macro]: Math.max(0, meal[macro] + delta) }
          : meal
      )
    );
  };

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
            1일 4끼 영양소 배분표
          </h2>
          <span className="text-[11px] font-mono font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-lg whitespace-nowrap">
            {totalKcal.toLocaleString()} kcal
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
            {/* TOP PANEL: Daily Totals & Real-Time Macro Summary (Top-Down) */}
            <div className="p-4 sm:p-5 bg-gradient-to-br from-slate-50/90 via-indigo-50/30 to-orange-50/20 border-b border-slate-100 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                  <Sparkles size={13} className="text-indigo-600" />
                  하루 목표 총량 설정 (자동 4끼 분배)
                </span>
                {activeIntensityLabel && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700 bg-white border border-indigo-100 px-2 py-0.5 rounded-lg shadow-2xs">
                    <Activity size={10} className="text-indigo-500" />
                    {activeIntensityLabel} 연동
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 break-keep">
                상단 총량을 수정하면 4끼 비율대로 자동 분배되며, 아래 개별 끼니를 수정하면 총합이 즉시 반영됩니다.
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
                  <span className="text-xs font-bold text-orange-600">kcal</span>
                </div>
              </div>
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
                  onChange={(v) => handleTotalMacroChange('carbs', v)}
                  ariaLabel="하루 총 탄수화물(g)"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white focus:outline-none rounded-lg px-2 py-1.5 text-sm sm:text-base font-black font-mono text-slate-900 text-right transition-colors"
                />
                <span className="text-xs font-bold text-slate-400 shrink-0">g</span>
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
                  onChange={(v) => handleTotalMacroChange('protein', v)}
                  ariaLabel="하루 총 단백질(g)"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white focus:outline-none rounded-lg px-2 py-1.5 text-sm sm:text-base font-black font-mono text-slate-900 text-right transition-colors"
                />
                <span className="text-xs font-bold text-slate-400 shrink-0">g</span>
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
                  onChange={(v) => handleTotalMacroChange('fat', v)}
                  ariaLabel="하루 총 지방(g)"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white focus:outline-none rounded-lg px-2 py-1.5 text-sm sm:text-base font-black font-mono text-slate-900 text-right transition-colors"
                />
                <span className="text-xs font-bold text-slate-400 shrink-0">g</span>
              </div>
              <div className="text-[10px] text-slate-400 font-mono text-right">
                {fatKcal.toLocaleString()} kcal
              </div>
            </div>
          </div>

          {/* Macro Calorie Ratio Segmented Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-600">탄·단·지 칼로리 비율</span>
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
        </div>

        {/* BOTTOM PANEL: 4 Meals Breakdown (Bottom-Up Bidirectional Sync) */}
        <div className="p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Clock size={14} className="text-orange-500" />
              끼니별 세부 배분 (개별 수정 시 상단 자동 합산)
            </span>
          </div>

          {/* Desktop Table View (md and up) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-500 bg-slate-50/70">
                  <th className="py-2.5 px-3 rounded-tl-xl">끼니 / 타이밍</th>
                  <th className="py-2.5 px-2 text-center text-indigo-700">
                    탄수화물 (g)
                  </th>
                  <th className="py-2.5 px-2 text-center text-orange-700">
                    단백질 (g)
                  </th>
                  <th className="py-2.5 px-2 text-center text-emerald-700">
                    지방 (g)
                  </th>
                  <th className="py-2.5 px-3 text-right rounded-tr-xl">
                    끼니 열량
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {meals.map((meal, idx) => {
                  const mealKcal = calcKcal(meal.carbs, meal.protein, meal.fat);
                  const sharePct =
                    totalKcal > 0 ? Math.round((mealKcal / totalKcal) * 100) : 0;

                  return (
                    <tr
                      key={meal.id}
                      className="hover:bg-slate-50/60 transition-colors"
                    >
                      <td className="py-3 px-3 align-middle">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-lg bg-indigo-50 text-indigo-600 font-mono text-[11px] font-black flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900">
                              {meal.name}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md">
                              {meal.timing}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Carbs Control */}
                      <td className="py-3 px-2 align-middle">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMealStep(meal.id, 'carbs', -5)}
                            aria-label={`${meal.name} 탄수화물 5g 감소`}
                            className="w-6 h-7 rounded-lg bg-slate-100 hover:bg-indigo-100 hover:text-indigo-700 text-slate-500 flex items-center justify-center transition-colors shrink-0"
                          >
                            <Minus size={12} />
                          </button>
                          <NumericInput
                            value={meal.carbs}
                            onChange={(v) =>
                              handleMealMacroChange(meal.id, 'carbs', v)
                            }
                            ariaLabel={`${meal.name} 탄수화물(g)`}
                            className="w-14 h-7 bg-white border border-slate-200 focus:border-indigo-500 focus:outline-none rounded-lg px-1.5 text-center font-mono font-bold text-slate-900 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleMealStep(meal.id, 'carbs', 5)}
                            aria-label={`${meal.name} 탄수화물 5g 증가`}
                            className="w-6 h-7 rounded-lg bg-slate-100 hover:bg-indigo-100 hover:text-indigo-700 text-slate-500 flex items-center justify-center transition-colors shrink-0"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </td>

                      {/* Protein Control */}
                      <td className="py-3 px-2 align-middle">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMealStep(meal.id, 'protein', -5)}
                            aria-label={`${meal.name} 단백질 5g 감소`}
                            className="w-6 h-7 rounded-lg bg-slate-100 hover:bg-orange-100 hover:text-orange-700 text-slate-500 flex items-center justify-center transition-colors shrink-0"
                          >
                            <Minus size={12} />
                          </button>
                          <NumericInput
                            value={meal.protein}
                            onChange={(v) =>
                              handleMealMacroChange(meal.id, 'protein', v)
                            }
                            ariaLabel={`${meal.name} 단백질(g)`}
                            className="w-14 h-7 bg-white border border-slate-200 focus:border-orange-500 focus:outline-none rounded-lg px-1.5 text-center font-mono font-bold text-slate-900 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleMealStep(meal.id, 'protein', 5)}
                            aria-label={`${meal.name} 단백질 5g 증가`}
                            className="w-6 h-7 rounded-lg bg-slate-100 hover:bg-orange-100 hover:text-orange-700 text-slate-500 flex items-center justify-center transition-colors shrink-0"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </td>

                      {/* Fat Control */}
                      <td className="py-3 px-2 align-middle">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMealStep(meal.id, 'fat', -2)}
                            aria-label={`${meal.name} 지방 2g 감소`}
                            className="w-6 h-7 rounded-lg bg-slate-100 hover:bg-emerald-100 hover:text-emerald-700 text-slate-500 flex items-center justify-center transition-colors shrink-0"
                          >
                            <Minus size={12} />
                          </button>
                          <NumericInput
                            value={meal.fat}
                            onChange={(v) =>
                              handleMealMacroChange(meal.id, 'fat', v)
                            }
                            ariaLabel={`${meal.name} 지방(g)`}
                            className="w-14 h-7 bg-white border border-slate-200 focus:border-emerald-500 focus:outline-none rounded-lg px-1.5 text-center font-mono font-bold text-slate-900 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleMealStep(meal.id, 'fat', 2)}
                            aria-label={`${meal.name} 지방 2g 증가`}
                            className="w-6 h-7 rounded-lg bg-slate-100 hover:bg-emerald-100 hover:text-emerald-700 text-slate-500 flex items-center justify-center transition-colors shrink-0"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </td>

                      {/* Meal Calories */}
                      <td className="py-3 px-3 align-middle text-right whitespace-nowrap">
                        <div className="font-mono font-black text-slate-900 text-sm">
                          {mealKcal.toLocaleString()}{' '}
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
                  <td className="py-2.5 px-3 rounded-bl-xl">하루 합계</td>
                  <td className="py-2.5 px-2 text-center font-mono text-indigo-700">
                    {totalCarbs}g
                  </td>
                  <td className="py-2.5 px-2 text-center font-mono text-orange-700">
                    {totalProtein}g
                  </td>
                  <td className="py-2.5 px-2 text-center font-mono text-emerald-700">
                    {totalFat}g
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-900 rounded-br-xl">
                    {totalKcal.toLocaleString()} kcal
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Mobile Card View (below md) */}
          <div className="md:hidden space-y-2.5">
            {meals.map((meal, idx) => {
              const mealKcal = calcKcal(meal.carbs, meal.protein, meal.fat);
              const sharePct =
                totalKcal > 0 ? Math.round((mealKcal / totalKcal) * 100) : 0;

              return (
                <div
                  key={meal.id}
                  className="bg-slate-50/70 rounded-xl p-3 border border-slate-100 space-y-2.5"
                >
                  {/* Meal Card Header */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-lg bg-indigo-100 text-indigo-700 font-mono text-[11px] font-black flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-extrabold text-slate-900">
                        {meal.name}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500 bg-white px-1.5 py-0.5 rounded-md border border-slate-200/70 truncate">
                        {meal.timing}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-black font-mono text-slate-900">
                        {mealKcal.toLocaleString()}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 ml-0.5">
                        kcal ({sharePct}%)
                      </span>
                    </div>
                  </div>

                  {/* 3 Macro Stepper Inputs */}
                  <div className="grid grid-cols-3 gap-2">
                    {/* Carbs */}
                    <div className="bg-white rounded-lg p-1.5 border border-indigo-100/80 space-y-1">
                      <div className="text-[10px] font-bold text-indigo-700 text-center">
                        탄수화물(g)
                      </div>
                      <div className="flex items-center justify-between gap-0.5">
                        <button
                          type="button"
                          onClick={() => handleMealStep(meal.id, 'carbs', -5)}
                          aria-label={`${meal.name} 탄수화물 5g 감소`}
                          className="w-5 h-6 rounded bg-slate-100 active:bg-indigo-100 text-slate-600 flex items-center justify-center shrink-0"
                        >
                          <Minus size={11} />
                        </button>
                        <NumericInput
                          value={meal.carbs}
                          onChange={(v) =>
                            handleMealMacroChange(meal.id, 'carbs', v)
                          }
                          ariaLabel={`${meal.name} 탄수화물(g)`}
                          className="w-full min-w-0 h-6 text-center font-mono font-bold text-xs text-slate-900 focus:outline-none focus:text-indigo-700"
                        />
                        <button
                          type="button"
                          onClick={() => handleMealStep(meal.id, 'carbs', 5)}
                          aria-label={`${meal.name} 탄수화물 5g 증가`}
                          className="w-5 h-6 rounded bg-slate-100 active:bg-indigo-100 text-slate-600 flex items-center justify-center shrink-0"
                        >
                          <Plus size={11} />
                        </button>
                      </div>
                    </div>

                    {/* Protein */}
                    <div className="bg-white rounded-lg p-1.5 border border-orange-100/80 space-y-1">
                      <div className="text-[10px] font-bold text-orange-700 text-center">
                        단백질(g)
                      </div>
                      <div className="flex items-center justify-between gap-0.5">
                        <button
                          type="button"
                          onClick={() => handleMealStep(meal.id, 'protein', -5)}
                          aria-label={`${meal.name} 단백질 5g 감소`}
                          className="w-5 h-6 rounded bg-slate-100 active:bg-orange-100 text-slate-600 flex items-center justify-center shrink-0"
                        >
                          <Minus size={11} />
                        </button>
                        <NumericInput
                          value={meal.protein}
                          onChange={(v) =>
                            handleMealMacroChange(meal.id, 'protein', v)
                          }
                          ariaLabel={`${meal.name} 단백질(g)`}
                          className="w-full min-w-0 h-6 text-center font-mono font-bold text-xs text-slate-900 focus:outline-none focus:text-orange-700"
                        />
                        <button
                          type="button"
                          onClick={() => handleMealStep(meal.id, 'protein', 5)}
                          aria-label={`${meal.name} 단백질 5g 증가`}
                          className="w-5 h-6 rounded bg-slate-100 active:bg-orange-100 text-slate-600 flex items-center justify-center shrink-0"
                        >
                          <Plus size={11} />
                        </button>
                      </div>
                    </div>

                    {/* Fat */}
                    <div className="bg-white rounded-lg p-1.5 border border-emerald-100/80 space-y-1">
                      <div className="text-[10px] font-bold text-emerald-700 text-center">
                        지방(g)
                      </div>
                      <div className="flex items-center justify-between gap-0.5">
                        <button
                          type="button"
                          onClick={() => handleMealStep(meal.id, 'fat', -2)}
                          aria-label={`${meal.name} 지방 2g 감소`}
                          className="w-5 h-6 rounded bg-slate-100 active:bg-emerald-100 text-slate-600 flex items-center justify-center shrink-0"
                        >
                          <Minus size={11} />
                        </button>
                        <NumericInput
                          value={meal.fat}
                          onChange={(v) =>
                            handleMealMacroChange(meal.id, 'fat', v)
                          }
                          ariaLabel={`${meal.name} 지방(g)`}
                          className="w-full min-w-0 h-6 text-center font-mono font-bold text-xs text-slate-900 focus:outline-none focus:text-emerald-700"
                        />
                        <button
                          type="button"
                          onClick={() => handleMealStep(meal.id, 'fat', 2)}
                          aria-label={`${meal.name} 지방 2g 증가`}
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
              <span>하루 합계</span>
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <span className="text-indigo-700">탄 {totalCarbs}g</span>
                <span className="text-orange-700">단 {totalProtein}g</span>
                <span className="text-emerald-700">지 {totalFat}g</span>
                <span className="text-slate-900 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                  {totalKcal.toLocaleString()} kcal
                </span>
              </div>
            </div>
          </div>

          {/* Dedicated Meal Examples Section below Daily Totals */}
          <div className="pt-2">
            <div className="bg-slate-50/80 rounded-xl border border-slate-100 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowGuides((prev) => !prev)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-slate-100/60 transition-colors"
              >
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Utensils size={13} className="text-indigo-600" />
                  식단 예시
                </span>
                <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                  {showGuides ? '접기' : '보기'}
                  {showGuides ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </span>
              </button>

              {showGuides && (
                <div className="px-3.5 pb-3.5 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-2 border-t border-slate-100">
                  {meals.map((meal, idx) => (
                    <div
                      key={meal.id}
                      className="bg-white rounded-lg p-2.5 border border-slate-100 shadow-2xs space-y-1"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded bg-indigo-50 text-indigo-600 font-mono text-[10px] font-black flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-xs font-bold text-slate-800">
                          {meal.name}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-400">
                          {meal.timing}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed break-keep pl-5">
                        {meal.guide}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
