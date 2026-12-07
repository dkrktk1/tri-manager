import React, { useState, useEffect, useMemo } from 'react';
import {
  ActivityLevelKey,
  BodyGoalState,
  BodyMetricsState,
  DEFAULT_BODY_GOAL_STATE,
  DEFAULT_PRESET_ID,
  MacroKey,
  MealSlot,
  SCHEDULE_PRESETS,
  SchedulePresetId,
  buildDistributedSlots,
  calculateUnifiedNutrition,
  distributeByPresetSlots,
  getPresetById,
} from '../utils/nutritionCalculator';
import { BodyGoalCalculator } from './BodyGoalCalculator';
import { DailyMealPlanner } from './DailyMealPlanner';

interface PersistedPlannerState {
  presetId: SchedulePresetId;
  eee: number;
  slots: MealSlot[];
  completedSlotIds: string[];
}

interface NutritionPlannerSectionProps {
  isBodyGoalOpen: boolean;
  onToggleBodyGoal: () => void;
  isMealPlannerOpen: boolean;
  onToggleMealPlanner: () => void;
  pendingPresetId?: SchedulePresetId | null;
  onConsumePendingPreset?: () => void;
}

const GOAL_STORAGE_KEY = 'triathlon_body_goal_v2';
const LEGACY_GOAL_STORAGE_KEY = 'triathlon_body_goal_v1';
const PLANNER_STORAGE_KEY = 'triathlon_daily_nutrition_planner_v3';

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

function loadSavedGoalState(): BodyGoalState {
  try {
    const raw =
      localStorage.getItem(GOAL_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_GOAL_STORAGE_KEY);
    if (!raw) return DEFAULT_BODY_GOAL_STATE;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_BODY_GOAL_STATE;

    const current = isValidMetrics(parsed.current)
      ? parsed.current
      : DEFAULT_BODY_GOAL_STATE.current;
    const target = isValidMetrics(parsed.target)
      ? parsed.target
      : DEFAULT_BODY_GOAL_STATE.target;
    const targetWeeks =
      typeof parsed.targetWeeks === 'number' && Number.isFinite(parsed.targetWeeks)
        ? Math.min(52, Math.max(4, Math.round(parsed.targetWeeks)))
        : DEFAULT_BODY_GOAL_STATE.targetWeeks;
    const activityLevel: ActivityLevelKey =
      parsed.activityLevel === 'office' || parsed.activityLevel === 'active'
        ? parsed.activityLevel
        : DEFAULT_BODY_GOAL_STATE.activityLevel;

    return { current, target, targetWeeks, activityLevel };
  } catch {
    return DEFAULT_BODY_GOAL_STATE;
  }
}

function createCalculatedPlannerState(
  goalState: BodyGoalState,
  presetId: SchedulePresetId,
  customEee?: number,
  completedSlotIds: string[] = []
): PersistedPlannerState {
  const preset = getPresetById(presetId);
  const eee =
    typeof customEee === 'number' && Number.isFinite(customEee)
      ? Math.max(0, Math.round(customEee))
      : preset.eee;
  const calc = calculateUnifiedNutrition(goalState, eee);
  const slots = buildDistributedSlots(preset, {
    carbs: calc.carbs,
    protein: calc.protein,
    fat: calc.fat,
  });
  const validSlotIds = new Set(slots.map((s) => s.id));
  return {
    presetId: preset.id,
    eee,
    slots,
    completedSlotIds: completedSlotIds.filter((id) => validSlotIds.has(id)),
  };
}

function loadSavedPlannerState(goalState: BodyGoalState): PersistedPlannerState {
  try {
    const raw = localStorage.getItem(PLANNER_STORAGE_KEY);
    if (!raw) {
      return createCalculatedPlannerState(goalState, DEFAULT_PRESET_ID);
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return createCalculatedPlannerState(goalState, DEFAULT_PRESET_ID);
    }

    const preset = SCHEDULE_PRESETS.find((p) => p.id === parsed.presetId);
    if (!preset) {
      return createCalculatedPlannerState(goalState, DEFAULT_PRESET_ID);
    }

    const eee =
      typeof parsed.eee === 'number' && Number.isFinite(parsed.eee)
        ? Math.max(0, Math.round(parsed.eee))
        : preset.eee;

    const validSlotIds = new Set(preset.slots.map((s) => s.id));
    const savedCompleted: string[] = Array.isArray(parsed.completedSlotIds)
      ? parsed.completedSlotIds.filter(
          (id: unknown): id is string =>
            typeof id === 'string' && validSlotIds.has(id)
        )
      : [];

    if (
      !Array.isArray(parsed.slots) ||
      parsed.slots.length !== preset.slots.length
    ) {
      return createCalculatedPlannerState(
        goalState,
        preset.id,
        eee,
        savedCompleted
      );
    }

    const fallback = createCalculatedPlannerState(
      goalState,
      preset.id,
      eee,
      savedCompleted
    );
    const slots: MealSlot[] = preset.slots.map((defaultSlot, idx) => {
      const saved = parsed.slots[idx];
      if (!saved || typeof saved !== 'object') return fallback.slots[idx];
      return {
        ...defaultSlot,
        carbs:
          typeof saved.carbs === 'number' && Number.isFinite(saved.carbs)
            ? Math.max(0, Math.round(saved.carbs))
            : fallback.slots[idx].carbs,
        protein:
          typeof saved.protein === 'number' && Number.isFinite(saved.protein)
            ? Math.max(0, Math.round(saved.protein))
            : fallback.slots[idx].protein,
        fat:
          typeof saved.fat === 'number' && Number.isFinite(saved.fat)
            ? Math.max(0, Math.round(saved.fat))
            : fallback.slots[idx].fat,
      };
    });

    return {
      presetId: preset.id,
      eee,
      slots,
      completedSlotIds: savedCompleted,
    };
  } catch {
    return createCalculatedPlannerState(goalState, DEFAULT_PRESET_ID);
  }
}

export const NutritionPlannerSection: React.FC<
  NutritionPlannerSectionProps
> = ({
  isBodyGoalOpen,
  onToggleBodyGoal,
  isMealPlannerOpen,
  onToggleMealPlanner,
  pendingPresetId = null,
  onConsumePendingPreset,
}) => {
  const [goalState, setGoalState] = useState<BodyGoalState>(() =>
    loadSavedGoalState()
  );
  const [plannerState, setPlannerState] = useState<PersistedPlannerState>(() =>
    loadSavedPlannerState(loadSavedGoalState())
  );

  // Apply external preset request (from Schedule tab shortcut)
  useEffect(() => {
    if (pendingPresetId) {
      setPlannerState((prev) =>
        prev.presetId === pendingPresetId
          ? prev
          : createCalculatedPlannerState(goalState, pendingPresetId)
      );
      onConsumePendingPreset?.();
    }
  }, [pendingPresetId, goalState, onConsumePendingPreset]);

  // Persist goal settings
  useEffect(() => {
    try {
      localStorage.setItem(GOAL_STORAGE_KEY, JSON.stringify(goalState));
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [goalState]);

  // Persist planner state (presetId, eee, slots, completedSlotIds)
  useEffect(() => {
    try {
      localStorage.setItem(PLANNER_STORAGE_KEY, JSON.stringify(plannerState));
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [plannerState]);

  const currentPreset = getPresetById(plannerState.presetId);

  // Unified real-time nutrition calculation from Body Goal + Active Preset EEE
  const unifiedNutrition = useMemo(
    () => calculateUnifiedNutrition(goalState, plannerState.eee),
    [goalState, plannerState.eee]
  );

  // 1. Upper body goal / target weeks / NEAT activity changed -> auto-sync slots cleanly
  const handleChangeGoalState = (nextGoalState: BodyGoalState) => {
    setGoalState(nextGoalState);
    setPlannerState((prev) =>
      createCalculatedPlannerState(
        nextGoalState,
        prev.presetId,
        prev.eee,
        prev.completedSlotIds
      )
    );
  };

  // 2. Upper reset button -> reset goal state to defaults and auto-sync slots
  const handleResetGoalState = () => {
    setGoalState(DEFAULT_BODY_GOAL_STATE);
    setPlannerState((prev) =>
      createCalculatedPlannerState(
        DEFAULT_BODY_GOAL_STATE,
        prev.presetId,
        prev.eee,
        prev.completedSlotIds
      )
    );
  };

  // 3. Lower 8-preset selection -> switch preset & EEE, auto-distribute goal macros
  const handleSelectPreset = (nextPresetId: SchedulePresetId) => {
    setPlannerState(createCalculatedPlannerState(goalState, nextPresetId));
  };

  // 4. Lower [현재 프리셋 초기화] -> restore default preset EEE & auto-calculated slots
  const handleResetCurrentPreset = () => {
    setPlannerState((prev) =>
      createCalculatedPlannerState(goalState, prev.presetId)
    );
  };

  // 5. Lower EEE manually edited -> live recalc TDEE, recommended macros, slots, and EA
  const handleEeeChange = (nextEee: number) => {
    const safeEee = Math.max(0, Math.round(nextEee));
    setPlannerState((prev) =>
      createCalculatedPlannerState(
        goalState,
        prev.presetId,
        safeEee,
        prev.completedSlotIds
      )
    );
  };

  // 6. Lower daily total C/P/F manually edited -> redistribute across active slots ONLY (no upper override)
  const handleTotalMacroChange = (macro: MacroKey, nextTotal: number) => {
    const safeTotal = Math.max(0, Math.round(nextTotal));
    setPlannerState((prev) => {
      const preset = getPresetById(prev.presetId);
      const distributed = distributeByPresetSlots(safeTotal, preset.slots, macro);
      return {
        ...prev,
        slots: prev.slots.map((slot, idx) => ({
          ...slot,
          [macro]: distributed[idx],
        })),
      };
    });
  };

  // 7. Lower single slot edited -> update ONLY that slot; totals & EA auto-recalculate (no upper override)
  const handleSlotMacroChange = (
    slotId: string,
    macro: MacroKey,
    nextValue: number
  ) => {
    const safeValue = Math.max(0, Math.round(nextValue));
    setPlannerState((prev) => ({
      ...prev,
      slots: prev.slots.map((slot) =>
        slot.id === slotId ? { ...slot, [macro]: safeValue } : slot
      ),
    }));
  };

  const handleSlotStep = (slotId: string, macro: MacroKey, delta: number) => {
    setPlannerState((prev) => ({
      ...prev,
      slots: prev.slots.map((slot) =>
        slot.id === slotId
          ? { ...slot, [macro]: Math.max(0, slot[macro] + delta) }
          : slot
      ),
    }));
  };

  const handleToggleSlotComplete = (slotId: string) => {
    setPlannerState((prev) => {
      const exists = prev.completedSlotIds.includes(slotId);
      return {
        ...prev,
        completedSlotIds: exists
          ? prev.completedSlotIds.filter((id) => id !== slotId)
          : [...prev.completedSlotIds, slotId],
      };
    });
  };

  const handleResetCompletedSlots = () => {
    setPlannerState((prev) => ({
      ...prev,
      completedSlotIds: [],
    }));
  };

  return (
    <>
      <BodyGoalCalculator
        isOpen={isBodyGoalOpen}
        onToggle={onToggleBodyGoal}
        goalState={goalState}
        nutrition={unifiedNutrition}
        activePresetLabel={currentPreset.shortLabel}
        activeEee={plannerState.eee}
        onChangeGoalState={handleChangeGoalState}
        onResetGoalState={handleResetGoalState}
      />

      <DailyMealPlanner
        isOpen={isMealPlannerOpen}
        onToggle={onToggleMealPlanner}
        goalState={goalState}
        presetId={plannerState.presetId}
        eee={plannerState.eee}
        slots={plannerState.slots}
        completedSlotIds={plannerState.completedSlotIds}
        currentFFM={unifiedNutrition.ffm}
        onSelectPreset={handleSelectPreset}
        onResetCurrentPreset={handleResetCurrentPreset}
        onEeeChange={handleEeeChange}
        onTotalMacroChange={handleTotalMacroChange}
        onSlotMacroChange={handleSlotMacroChange}
        onSlotStep={handleSlotStep}
        onToggleSlotComplete={handleToggleSlotComplete}
        onResetCompletedSlots={handleResetCompletedSlots}
      />
    </>
  );
};
