export type MacroKey = 'carbs' | 'protein' | 'fat';

export type ActivityLevelKey = 'office' | 'active';

export type SchedulePresetId =
  | 'weekday-swim-run'
  | 'weekday-swim-weight'
  | 'weekday-run-weight'
  | 'weekday-swim-only'
  | 'weekday-run-only'
  | 'sat-swim-2h'
  | 'sun-lsd-20k'
  | 'full-rest';

export interface BodyMetricsState {
  weight: number;
  muscleMass: number;
  fatMass: number;
  bodyFatPct: number;
}

export interface BodyGoalState {
  current: BodyMetricsState;
  target: BodyMetricsState;
  targetWeeks: number;
  activityLevel: ActivityLevelKey;
}

export interface MealSlot {
  id: string;
  time: string;
  name: string;
  guide: string;
  carbs: number;
  protein: number;
  fat: number;
}

export interface SchedulePreset {
  id: SchedulePresetId;
  shortLabel: string;
  fullLabel: string;
  eee: number;
  strategy: string;
  slots: MealSlot[];
}

export interface UnifiedNutritionResult {
  ffm: number;
  bmr: number;
  neat: number;
  tdee: number;
  rawDelta: number;
  clampedDelta: number;
  isClamped: boolean;
  carbs: number;
  protein: number;
  fat: number;
  finalKcal: number;
}

export const ACTIVITY_LEVEL_OPTIONS: {
  key: ActivityLevelKey;
  label: string;
  multiplier: number;
  badge: string;
}[] = [
  { key: 'office', label: '사무직', multiplier: 1.3, badge: '×1.3' },
  { key: 'active', label: '활동적', multiplier: 1.4, badge: '×1.4' },
];

export const DEFAULT_BODY_GOAL_STATE: BodyGoalState = {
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
  activityLevel: 'office',
};

export const DEFAULT_PRESET_ID: SchedulePresetId = 'weekday-swim-weight';

export const SCHEDULE_PRESETS: SchedulePreset[] = [
  {
    id: 'weekday-swim-run',
    shortLabel: '평일 수영+러닝',
    fullLabel: '평일 새벽 수영 + 퇴근 후 러닝 60~90분',
    eee: 1250,
    strategy:
      '17시 간식은 저지방(5g 이하)으로 위장 부담을 줄이고, 70분 초과 러닝 시 중반 탄수화물을 보충하세요.',
    slots: [
      {
        id: 'pre-am',
        time: '06:20',
        name: '새벽 운동 전',
        guide: '바나나 1개 또는 꿀물·스포츠음료',
        carbs: 25,
        protein: 0,
        fat: 0,
      },
      {
        id: 'breakfast',
        time: '08:15',
        name: '아침 (수영 직후)',
        guide: '고구마 250g + 달걀 3개 + 유청 0.7스쿱',
        carbs: 90,
        protein: 35,
        fat: 15,
      },
      {
        id: 'lunch',
        time: '13:00',
        name: '점심 (구내식당)',
        guide: '육회 비빔밥 또는 한식 뷔페',
        carbs: 115,
        protein: 40,
        fat: 20,
      },
      {
        id: 'snack',
        time: '17:00',
        name: '오후 간식 (러닝 1.5h 전)',
        guide: '식빵 2장+잼 또는 떡 + 유청 1.3스쿱, 저지방 필수',
        carbs: 85,
        protein: 30,
        fat: 5,
      },
      {
        id: 'intra-run',
        time: '19:00',
        name: '러닝 중 (70분 초과 시)',
        guide: '에너지 젤 1개 또는 스포츠음료 500ml',
        carbs: 30,
        protein: 0,
        fat: 0,
      },
      {
        id: 'dinner',
        time: '20:15',
        name: '저녁 (러닝 직후)',
        guide: '밥 1공기 + 참치·닭가슴살·우둔살 180g',
        carbs: 115,
        protein: 40,
        fat: 20,
      },
    ],
  },
  {
    id: 'weekday-swim-weight',
    shortLabel: '평일 수영+웨이트',
    fullLabel: '평일 새벽 수영 + 퇴근 후 하체 웨이트',
    eee: 750,
    strategy:
      '수영과 웨이트 간격이 충분해 복합 훈련 간섭이 적습니다. 운동 전후로 탄수화물을 고르게 배치하세요.',
    slots: [
      {
        id: 'pre-am',
        time: '06:20',
        name: '새벽 운동 전',
        guide: '바나나 1개 또는 에너지 젤 1개',
        carbs: 25,
        protein: 0,
        fat: 0,
      },
      {
        id: 'breakfast',
        time: '08:15',
        name: '아침 (수영 직후)',
        guide: '고구마 200g + 달걀 3개 + 유청 0.7스쿱',
        carbs: 75,
        protein: 35,
        fat: 15,
      },
      {
        id: 'lunch',
        time: '13:00',
        name: '점심 (구내식당)',
        guide: '육회 비빔밥 또는 국밥 건더기 위주',
        carbs: 100,
        protein: 40,
        fat: 20,
      },
      {
        id: 'snack',
        time: '17:15',
        name: '오후 간식 (웨이트 1h 전)',
        guide: '고구마 150g + 바나나 1개 + 유청 1.2스쿱',
        carbs: 65,
        protein: 30,
        fat: 10,
      },
      {
        id: 'dinner',
        time: '20:00',
        name: '저녁 (웨이트 직후)',
        guide: '밥 2/3공기 + 저지방 단백질 180g + 채소',
        carbs: 80,
        protein: 40,
        fat: 15,
      },
    ],
  },
  {
    id: 'weekday-run-weight',
    shortLabel: '평일 러닝+웨이트',
    fullLabel: '평일 새벽 러닝 + 퇴근 후 하체 웨이트',
    eee: 1100,
    strategy:
      '새벽 러닝으로 소모된 하체 글리코겐을 아침(과일 병용)과 오후 간식으로 충분히 채워야 저녁 중량이 유지됩니다.',
    slots: [
      {
        id: 'pre-am',
        time: '06:00',
        name: '새벽 운동 전',
        guide: '바나나 1개 + 꿀 1스푼 또는 스포츠음료',
        carbs: 30,
        protein: 0,
        fat: 0,
      },
      {
        id: 'breakfast',
        time: '08:15',
        name: '아침 (러닝 직후)',
        guide: '고구마 250g + 과일 + 달걀 3개 + 유청 0.7스쿱',
        carbs: 100,
        protein: 35,
        fat: 15,
      },
      {
        id: 'lunch',
        time: '13:00',
        name: '점심 (구내식당)',
        guide: '육회 비빔밥 밥 추가 또는 한식 뷔페',
        carbs: 115,
        protein: 40,
        fat: 20,
      },
      {
        id: 'snack',
        time: '17:15',
        name: '오후 간식 (웨이트 전)',
        guide: '고구마 200g + 바나나 1개 + 유청 1.2스쿱',
        carbs: 85,
        protein: 30,
        fat: 10,
      },
      {
        id: 'dinner',
        time: '20:00',
        name: '저녁 (웨이트 직후)',
        guide: '밥 200g + 저지방 단백질 180g + 채소',
        carbs: 90,
        protein: 40,
        fat: 15,
      },
    ],
  },
  {
    id: 'weekday-swim-only',
    shortLabel: '평일 수영만',
    fullLabel: '평일 새벽 수영만',
    eee: 450,
    strategy:
      '저녁 운동이 없으므로 오후 간식 탄수화물은 줄이되 단백질 30g을 유지해 6시간 공복과 저녁 폭식을 막습니다.',
    slots: [
      {
        id: 'pre-am',
        time: '06:20',
        name: '새벽 운동 전',
        guide: '바나나 1개',
        carbs: 20,
        protein: 0,
        fat: 0,
      },
      {
        id: 'breakfast',
        time: '08:15',
        name: '아침 (수영 직후)',
        guide: '고구마 200g + 달걀 3개 + 유청 0.7스쿱',
        carbs: 75,
        protein: 35,
        fat: 15,
      },
      {
        id: 'lunch',
        time: '13:00',
        name: '점심 (구내식당)',
        guide: '육회 비빔밥 또는 한식 뷔페, 80% 포만감',
        carbs: 100,
        protein: 40,
        fat: 20,
      },
      {
        id: 'snack',
        time: '16:30',
        name: '오후 간식',
        guide: '바나나 1개 또는 그릭요거트 + 유청 1.2스쿱',
        carbs: 35,
        protein: 30,
        fat: 10,
      },
      {
        id: 'dinner',
        time: '19:00',
        name: '저녁',
        guide: '밥 반 공기~2/3공기 + 저지방 단백질 180g + 채소',
        carbs: 65,
        protein: 40,
        fat: 15,
      },
    ],
  },
  {
    id: 'weekday-run-only',
    shortLabel: '평일 러닝만',
    fullLabel: '평일 새벽 러닝만',
    eee: 800,
    strategy:
      '새벽 러닝 직후 아침 탄수화물을 넉넉히 채우고, 저녁은 가볍게 마무리해 수면의 질을 높입니다.',
    slots: [
      {
        id: 'pre-am',
        time: '06:00',
        name: '새벽 운동 전',
        guide: '바나나 1개 + 꿀 또는 스포츠음료',
        carbs: 30,
        protein: 0,
        fat: 0,
      },
      {
        id: 'breakfast',
        time: '08:15',
        name: '아침 (러닝 직후)',
        guide: '고구마 250g + 과일 + 달걀 3개 + 유청 0.7스쿱',
        carbs: 95,
        protein: 35,
        fat: 15,
      },
      {
        id: 'lunch',
        time: '13:00',
        name: '점심 (구내식당)',
        guide: '육회 비빔밥 또는 한식 뷔페',
        carbs: 110,
        protein: 40,
        fat: 20,
      },
      {
        id: 'snack',
        time: '16:30',
        name: '오후 간식',
        guide: '고구마 100g 또는 바나나 1개 + 유청 1.2스쿱',
        carbs: 45,
        protein: 30,
        fat: 10,
      },
      {
        id: 'dinner',
        time: '19:00',
        name: '저녁',
        guide: '밥 2/3공기 + 저지방 단백질 180g + 채소',
        carbs: 80,
        protein: 40,
        fat: 15,
      },
    ],
  },
  {
    id: 'sat-swim-2h',
    shortLabel: '토요 수영(2h)',
    fullLabel: '토요일 새벽 수영 2시간',
    eee: 950,
    strategy:
      '1시간 경과 시 풀사이드 스포츠음료를 보충하고, 아침에 집중 회복해 일요일 LSD 글리코겐을 비축하세요.',
    slots: [
      {
        id: 'pre-swim',
        time: '05:30',
        name: '수영 전',
        guide: '바나나 1개 + 꿀 또는 식빵 1장',
        carbs: 35,
        protein: 0,
        fat: 0,
      },
      {
        id: 'intra-swim',
        time: '07:00',
        name: '수영 중 (1시간 경과)',
        guide: '말토덱스트린·스포츠음료 500ml',
        carbs: 30,
        protein: 0,
        fat: 0,
      },
      {
        id: 'breakfast',
        time: '08:30',
        name: '아침 (수영 직후)',
        guide: '밥 1공기 또는 고구마+과일 + 단백질 40g',
        carbs: 105,
        protein: 40,
        fat: 15,
      },
      {
        id: 'lunch',
        time: '13:00',
        name: '점심',
        guide: '맑은 국물·담백한 한식, 내일 LSD 대비',
        carbs: 105,
        protein: 40,
        fat: 20,
      },
      {
        id: 'snack',
        time: '16:30',
        name: '오후 간식',
        guide: '고구마 100g 또는 통밀빵 1장 + 유청 1.2스쿱',
        carbs: 45,
        protein: 30,
        fat: 10,
      },
      {
        id: 'dinner',
        time: '19:00',
        name: '저녁',
        guide: '밥 2/3공기 + 저지방 단백질 150g + 채소',
        carbs: 75,
        protein: 35,
        fat: 15,
      },
    ],
  },
  {
    id: 'sun-lsd-20k',
    shortLabel: '일요 LSD(20km)',
    fullLabel: '일요일 새벽 러닝 LSD 20km',
    eee: 1430,
    strategy:
      '운동 전·중·직후 아점에 하루 탄수화물의 절반 이상을 배치해 뼈 흡수·면역 저하와 월요일 피로를 차단하세요.',
    slots: [
      {
        id: 'pre-run',
        time: '06:00',
        name: '러닝 전 (출발 1h 전)',
        guide: '식빵 2장+꿀 또는 떡 + 유청 0.6스쿱',
        carbs: 60,
        protein: 15,
        fat: 5,
      },
      {
        id: 'intra-run',
        time: '07:00~10:00',
        name: '러닝 중 (3시간)',
        guide: '에너지 젤 3개 또는 DIY 음료, 45~60분마다 30g',
        carbs: 90,
        protein: 0,
        fat: 0,
      },
      {
        id: 'brunch',
        time: '10:30',
        name: '아점 (즉시 회복)',
        guide: '밥 1공기+과일·주스 + 살코기·두부·달걀 40g',
        carbs: 125,
        protein: 40,
        fat: 15,
      },
      {
        id: 'afternoon',
        time: '14:30',
        name: '오후 식사/간식',
        guide: '맑은 면류·고구마·빵 + 단백질 45g',
        carbs: 115,
        protein: 45,
        fat: 20,
      },
      {
        id: 'dinner',
        time: '18:30',
        name: '저녁',
        guide: '밥 1공기 + 저지방 단백질 180~200g + 채소',
        carbs: 110,
        protein: 45,
        fat: 20,
      },
    ],
  },
  {
    id: 'full-rest',
    shortLabel: '완전 휴식일',
    fullLabel: '운동 없음',
    eee: 0,
    strategy:
      '단백질(145g)은 그대로 유지해 근손실을 막고, 탄수화물만 낮춰 안정적인 체지방 감량을 유도합니다.',
    slots: [
      {
        id: 'breakfast',
        time: '08:00',
        name: '아침',
        guide: '고구마 180g + 달걀 3개 + 유청 0.5스쿱',
        carbs: 60,
        protein: 30,
        fat: 15,
      },
      {
        id: 'lunch',
        time: '13:00',
        name: '점심',
        guide: '육회 비빔밥 또는 한식 뷔페',
        carbs: 95,
        protein: 40,
        fat: 20,
      },
      {
        id: 'snack',
        time: '16:30',
        name: '오후 간식',
        guide: '바나나 1개 + 유청 1.5스쿱',
        carbs: 40,
        protein: 35,
        fat: 10,
      },
      {
        id: 'dinner',
        time: '19:00',
        name: '저녁',
        guide: '밥 2/3공기 + 저지방 단백질 180g + 채소',
        carbs: 75,
        protein: 40,
        fat: 15,
      },
    ],
  },
];

export const round1 = (val: number) => Math.round(val * 10) / 10;

export const calcKcal = (carbs: number, protein: number, fat: number) =>
  carbs * 4 + protein * 4 + fat * 9;

export const getPresetById = (id: SchedulePresetId): SchedulePreset =>
  SCHEDULE_PRESETS.find((p) => p.id === id) || SCHEDULE_PRESETS[1];

/**
 * Single Source of Truth Nutrition Calculator:
 * Combines Body Composition Goal + Daily NEAT Activity Factor + Active Schedule Preset EEE.
 */
export function calculateUnifiedNutrition(
  goalState: BodyGoalState,
  eee: number
): UnifiedNutritionResult {
  const { current, target, targetWeeks, activityLevel } = goalState;
  const activityOption =
    ACTIVITY_LEVEL_OPTIONS.find((opt) => opt.key === activityLevel) ||
    ACTIVITY_LEVEL_OPTIONS[0];
  const safeEee = Math.max(0, Math.round(eee));

  // 1. Current Fat-Free Mass (FFM)
  const ffm = Math.max(0, current.weight - current.fatMass);

  // 2. Katch-McArdle BMR
  const bmrRaw = 370 + 21.6 * ffm;

  // 3. Non-exercise daily expenditure (NEAT)
  const neatRaw = bmrRaw * activityOption.multiplier;

  // 4. TDEE = NEAT + active preset EEE
  const tdee = Math.round(neatRaw + safeEee);

  // 5. Raw daily calorie delta
  const safeWeeks = Math.max(1, targetWeeks);
  const rawDelta =
    ((target.fatMass - current.fatMass) * 7700 +
      (target.muscleMass - current.muscleMass) * 2500) /
    (safeWeeks * 7);

  // 6. Safety guardrail clamp (-600 to +400 kcal/day)
  const clampedDelta = Math.max(-600, Math.min(400, rawDelta));
  const isClamped = rawDelta < -600 || rawDelta > 400;

  // 7. Recommended intake (floor at BMR)
  const recKcal = Math.round(Math.max(bmrRaw, tdee + clampedDelta));

  // 8. Recommended macros (extra training load flows into carbs; fat fixed to weight*0.85)
  const protein = Math.round(
    current.weight * (clampedDelta < -300 ? 2.1 : 2.0)
  );
  const fat = Math.round(current.weight * 0.85);
  const carbs = Math.max(0, Math.round((recKcal - protein * 4 - fat * 9) / 4));

  // Reconcile final displayed kcal cleanly to exact macro sum
  const finalKcal = calcKcal(carbs, protein, fat);

  return {
    ffm: round1(ffm),
    bmr: Math.round(bmrRaw),
    neat: Math.round(neatRaw),
    tdee,
    rawDelta: Math.round(rawDelta),
    clampedDelta: Math.round(clampedDelta),
    isClamped,
    carbs,
    protein,
    fat,
    finalKcal,
  };
}

/**
 * Proportionally distributes a daily macro total across a preset's slots.
 * Any slot whose base preset value is 0g (e.g., protein/fat in pre- or intra-workout slots)
 * remains strictly at 0g; rounding remainder is absorbed into the largest active slot.
 */
export function distributeByPresetSlots(
  total: number,
  baseSlots: MealSlot[],
  macro: MacroKey
): number[] {
  const safeTotal = Math.max(0, Math.round(total));
  const weights = baseSlots.map((slot) => Math.max(0, slot[macro]));
  const weightSum = weights.reduce((s, w) => s + w, 0);

  if (weightSum <= 0) {
    const count = baseSlots.length;
    if (count === 0) return [];
    const base = Math.floor(safeTotal / count);
    const result = Array(count).fill(base);
    result[0] += safeTotal - base * count;
    return result;
  }

  const values = weights.map((w) =>
    w === 0 ? 0 : Math.round((safeTotal * w) / weightSum)
  );
  const currentSum = values.reduce((s, v) => s + v, 0);
  let diff = safeTotal - currentSum;

  if (diff !== 0) {
    let adjustIdx = 0;
    let maxWeight = -1;
    weights.forEach((w, idx) => {
      if (w > maxWeight) {
        maxWeight = w;
        adjustIdx = idx;
      }
    });

    if (values[adjustIdx] + diff >= 0) {
      values[adjustIdx] += diff;
    } else {
      for (let i = 0; i < values.length && diff !== 0; i++) {
        if (weights[i] === 0) continue;
        const delta = Math.max(-values[i], diff);
        values[i] += delta;
        diff -= delta;
      }
    }
  }

  return values;
}

export function buildDistributedSlots(
  preset: SchedulePreset,
  macros: { carbs: number; protein: number; fat: number }
): MealSlot[] {
  const cDist = distributeByPresetSlots(macros.carbs, preset.slots, 'carbs');
  const pDist = distributeByPresetSlots(
    macros.protein,
    preset.slots,
    'protein'
  );
  const fDist = distributeByPresetSlots(macros.fat, preset.slots, 'fat');

  return preset.slots.map((slot, idx) => ({
    ...slot,
    carbs: cDist[idx],
    protein: pDist[idx],
    fat: fDist[idx],
  }));
}
