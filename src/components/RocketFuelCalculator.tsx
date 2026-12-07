import React, { useState, useEffect } from 'react';
import { Zap, Droplet, Info, Sparkles, Sun, Thermometer } from 'lucide-react';

interface RocketFuelCalculatorProps {
  pendingWaterVolume?: number | null;
  onConsumePendingWaterVolume?: () => void;
}

export const RocketFuelCalculator: React.FC<RocketFuelCalculatorProps> = ({
  pendingWaterVolume = null,
  onConsumePendingWaterVolume,
}) => {
  const [environment, setEnvironment] = useState<'general' | 'summer'>('general');
  const [waterVolume, setWaterVolume] = useState<number>(750);
  const [carbSource, setCarbSource] = useState<'A' | 'B'>('A');
  const [sodiumSource, setSodiumSource] = useState<'A' | 'B'>('A');

  useEffect(() => {
    if (
      typeof pendingWaterVolume === 'number' &&
      pendingWaterVolume >= 250 &&
      pendingWaterVolume <= 750
    ) {
      setWaterVolume(pendingWaterVolume);
      onConsumePendingWaterVolume?.();
    }
  }, [pendingWaterVolume, onConsumePendingWaterVolume]);

  // Step 1: Total Required Amounts (Proportion based on 750ml bottle)
  const isSummer = environment === 'summer';
  const rawTotalCarbs = (waterVolume / 750) * (isSummer ? 39 : 90);
  const rawTotalSodium = (waterVolume / 750) * (isSummer ? 540 : 800);

  const totalCarbs = Math.round(rawTotalCarbs);
  const totalSodium = Math.round(rawTotalSodium);

  const concentrationStr = isSummer ? '약 5.2%' : '약 12%';
  const intakeGuide = isSummer
    ? '10분마다 200~250ml씩 자주 마셔 탈수를 막으세요. 맹물 병행은 금물입니다!'
    : '15분마다 약 150ml씩 나누어 마시며 위장 장애를 예방하세요.';

  // Step 2: Ingredient Amounts (Glucose:Fructose 2:1 Golden Ratio)
  let carb1Name = '';
  let rawCarb1 = 0;
  let carb2Name = '';
  let rawCarb2 = 0;

  if (carbSource === 'A') {
    // Option A: White Sugar + Maltodextrin (White Sugar has 1:1 glucose:fructose, combined with maltodextrin = 2:1 overall ratio)
    // Sugar(g) = totalCarbs * (2/3), Maltodextrin(g) = totalCarbs * (1/3)
    carb1Name = '백설탕 (정제당)';
    rawCarb1 = rawTotalCarbs * (2 / 3);
    carb2Name = '말토덱스트린';
    rawCarb2 = rawTotalCarbs * (1 / 3);
  } else {
    // Option B: Maltodextrin + Pure Fructose
    // Maltodextrin(g) = totalCarbs * (2/3), Fructose(g) = totalCarbs * (1/3)
    carb1Name = '말토덱스트린';
    rawCarb1 = rawTotalCarbs * (2 / 3);
    carb2Name = '결정 과당 (순수 과당)';
    rawCarb2 = rawTotalCarbs * (1 / 3);
  }

  let sodiumName = '';
  let rawSodiumG = 0;

  if (sodiumSource === 'A') {
    sodiumName = '구연산나트륨';
    rawSodiumG = rawTotalSodium / 270;
  } else {
    sodiumName = '일반 소금 / 정제염';
    rawSodiumG = rawTotalSodium / 400;
  }

  // Round values off at first decimal place to whole integer
  const carb1Amount = Math.round(rawCarb1);
  const carb2Amount = Math.round(rawCarb2);
  const sodiumAmount = Math.round(rawSodiumG);

  return (
    <div className="bg-white text-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl font-bold border border-indigo-100 shrink-0">
            <Zap size={20} className="fill-current" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
              DIY 로켓 퓨얼 비율 계산기
            </h3>
            <p className="text-[11px] text-slate-500 truncate">물통 용량 & 날씨 맞춤형 레시피</p>
          </div>
        </div>
        <span className="text-[10px] bg-indigo-50 text-indigo-600 border border-indigo-100 px-2.5 py-1 rounded-full font-bold whitespace-nowrap shrink-0">
          750ml 비례식
        </span>
      </div>

      {/* Main Form & Result Grid (Stacked on Mobile, 2-Cols on Desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Input Section */}
        <div className="space-y-4 text-xs">
          {/* 1. Environment / Weather */}
          <div className="space-y-2 bg-slate-50/80 p-3.5 rounded-xl border border-slate-100">
            <label className="font-bold text-slate-800 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
              1. 라이딩 환경 / 계절 (Environment)
            </label>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => setEnvironment('general')}
                className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                  environment === 'general'
                    ? 'bg-indigo-50/80 border-indigo-500 text-indigo-900 font-bold shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className={`p-1.5 rounded-lg shrink-0 ${environment === 'general' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  <Thermometer size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-900 break-keep">일반 기후 (General)</div>
                  <div className="text-[11px] text-slate-500 mt-0.5 break-keep leading-tight">750ml당 탄수화물 90g / 나트륨 800mg (고농도)</div>
                  <div className="text-[10px] text-indigo-600 font-semibold mt-1 break-keep">1시간에 750ml 1통 섭취</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setEnvironment('summer')}
                className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                  environment === 'summer'
                    ? 'bg-orange-50/80 border-orange-500 text-orange-950 font-bold shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className={`p-1.5 rounded-lg shrink-0 ${environment === 'summer' ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  <Sun size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-900 break-keep">한여름 폭염 (Summer)</div>
                  <div className="text-[11px] text-slate-500 mt-0.5 break-keep leading-tight">750ml당 탄수화물 39g / 나트륨 540mg (수분 흡수)</div>
                  <div className="text-[10px] text-orange-600 font-semibold mt-1 break-keep">1시간에 750ml 2통 섭취</div>
                </div>
              </button>
            </div>
          </div>

          {/* 2. Water Volume */}
          <div className="space-y-2 bg-slate-50/80 p-3.5 rounded-xl border border-slate-100">
            <div className="flex justify-between items-center gap-2">
              <label className="font-bold text-slate-800 flex items-center gap-1.5 break-keep">
                <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0"></span>
                2. 준비할 물의 총량 (Water Volume)
              </label>
              <span className="text-sm font-black text-indigo-600 bg-white px-2.5 py-0.5 rounded-lg border border-indigo-100 shadow-2xs font-mono whitespace-nowrap shrink-0">
                {waterVolume} ml
              </span>
            </div>
            <input
              type="range"
              min={250}
              max={750}
              step={50}
              value={waterVolume}
              onChange={(e) => setWaterVolume(Number(e.target.value))}
              className="w-full accent-indigo-600 bg-slate-200 h-2 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>250ml</span>
              <span>500ml</span>
              <span>750ml (최대)</span>
            </div>
          </div>

          {/* 3. Carb Source */}
          <div className="space-y-2 bg-slate-50/80 p-3.5 rounded-xl border border-slate-100">
            <label className="font-bold text-slate-800 flex items-center gap-1.5 break-keep">
              <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
              3. 탄수화물 원료 선택 (Carb Source)
            </label>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => setCarbSource('A')}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  carbSource === 'A'
                    ? 'bg-indigo-50/80 border-indigo-500 text-indigo-900 font-bold shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-bold text-slate-900 break-keep">옵션 A: 말토덱스트린 + 백설탕</div>
                <div className="text-[11px] text-slate-500 mt-0.5 break-keep leading-tight">가성비 1순위 (포도당:과당 2:1)</div>
              </button>
              <button
                type="button"
                onClick={() => setCarbSource('B')}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  carbSource === 'B'
                    ? 'bg-indigo-50/80 border-indigo-500 text-indigo-900 font-bold shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-bold text-slate-900 break-keep">옵션 B: 말토덱스트린 + 결정 과당</div>
                <div className="text-[11px] text-slate-500 mt-0.5 break-keep leading-tight">프로 선수용 (장 흡수 최적화)</div>
              </button>
            </div>
          </div>

          {/* 4. Sodium Source */}
          <div className="space-y-2 bg-slate-50/80 p-3.5 rounded-xl border border-slate-100">
            <label className="font-bold text-slate-800 flex items-center gap-1.5 break-keep">
              <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
              4. 나트륨 원료 선택 (Sodium Source)
            </label>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => setSodiumSource('A')}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  sodiumSource === 'A'
                    ? 'bg-indigo-50/80 border-indigo-500 text-indigo-900 font-bold shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-bold text-slate-900 break-keep">옵션 A: 구연산나트륨</div>
                <div className="text-[11px] text-slate-500 mt-0.5 break-keep leading-tight">위장 부담 최소화 (추천)</div>
              </button>
              <button
                type="button"
                onClick={() => setSodiumSource('B')}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  sodiumSource === 'B'
                    ? 'bg-indigo-50/80 border-indigo-500 text-indigo-900 font-bold shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-bold text-slate-900 break-keep">옵션 B: 일반 소금 / 정제염</div>
                <div className="text-[11px] text-slate-500 mt-0.5 break-keep leading-tight">쉽게 구할 수 있음</div>
              </button>
            </div>
          </div>
        </div>

        {/* Result Recipe Card */}
        <div className="bg-gradient-to-br from-indigo-50/70 via-purple-50/40 to-slate-50 rounded-2xl p-5 border border-indigo-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-indigo-100 pb-2.5">
            <span className="text-xs font-black tracking-wider text-indigo-900 uppercase flex items-center gap-1.5">
              <Sparkles size={14} className="text-indigo-600" />
              나의 DIY 로켓 퓨얼 레시피
            </span>
            <span className="text-[10px] text-indigo-700 bg-white px-2.5 py-0.5 rounded-full border border-indigo-100 font-bold shadow-2xs">
              2:1 황금비율
            </span>
          </div>

          {/* Recipe List */}
          <div className="space-y-2.5 text-xs text-slate-800">
            {/* 💧 물 */}
            <div className="flex items-center justify-between gap-2 bg-white p-3 rounded-xl border border-slate-100 shadow-2xs">
              <span className="flex items-center gap-2 font-medium text-slate-700">
                <Droplet size={16} className="text-cyan-600 shrink-0" />
                물
              </span>
              <span className="font-extrabold text-slate-900 text-sm font-mono whitespace-nowrap shrink-0">
                {waterVolume} ml
              </span>
            </div>

            {/* ⚡ Carb 1 */}
            <div className="flex items-center justify-between gap-2 bg-white p-3 rounded-xl border border-slate-100 shadow-2xs">
              <span className="flex items-center gap-2 font-medium text-slate-700">
                <Zap size={16} className="text-indigo-600 shrink-0" />
                {carb1Name}
              </span>
              <span className="font-extrabold text-indigo-600 text-sm font-mono whitespace-nowrap shrink-0">
                {carb1Amount} g
              </span>
            </div>

            {/* ⚡ Carb 2 */}
            <div className="flex items-center justify-between gap-2 bg-white p-3 rounded-xl border border-slate-100 shadow-2xs">
              <span className="flex items-center gap-2 font-medium text-slate-700">
                <Zap size={16} className="text-purple-600 shrink-0" />
                {carb2Name}
              </span>
              <span className="font-extrabold text-purple-600 text-sm font-mono whitespace-nowrap shrink-0">
                {carb2Amount} g
              </span>
            </div>

            {/* Total Carbs & Concentration */}
            <div className="text-[11px] text-slate-500 text-right pr-1 italic">
              (총 탄수화물: <span className="font-bold text-slate-800 whitespace-nowrap">{totalCarbs} g</span> / 농도: <span className="font-bold text-indigo-600 whitespace-nowrap">{concentrationStr}</span>)
            </div>

            {/* 🧂 Sodium */}
            <div className="flex items-center justify-between gap-2 bg-white p-3 rounded-xl border border-slate-100 shadow-2xs">
              <span className="flex items-center gap-2 font-medium text-slate-700">
                <span className="text-sm">🧂</span>
                {sodiumName}
              </span>
              <span className="font-extrabold text-amber-600 text-sm font-mono whitespace-nowrap shrink-0">
                {sodiumAmount} g
              </span>
            </div>

            {/* Total Sodium */}
            <div className="text-[11px] text-slate-500 text-right pr-1 italic">
              (총 나트륨: <span className="font-bold text-slate-800 whitespace-nowrap">{totalSodium} mg</span>)
            </div>
          </div>

          {/* Intake Guide */}
          <div className="bg-white/80 p-3 rounded-xl border border-indigo-100/80 text-[11px] text-slate-600 flex items-start gap-2 pt-2.5">
            <Info size={15} className="text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-800 block mb-0.5 break-keep">💡 섭취 가이드</span>
              <span className="break-keep leading-relaxed">{intakeGuide}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


