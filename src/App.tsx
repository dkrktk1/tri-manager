/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Waves, 
  Bike, 
  Footprints, 
  Coffee, 
  Dumbbell, 
  ChevronDown, 
  ChevronUp, 
  Activity, 
  Zap, 
  Heart, 
  Target, 
  Utensils,
  Clock,
  Info,
  Save,
  Edit2,
  Battery,
  Droplet,
  Pill,
  Wind,
  Medal,
  Calendar,
  ListChecks,
  Timer,
  Flame,
  Sun,
  Moon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DailyTraining, BodyMetrics, SportType } from './types';
import { PaceCalculator } from './components/PaceCalculator';
import { RocketFuelCalculator } from './components/RocketFuelCalculator';
import { DailyMealPlanner, ExternalMacroSync } from './components/DailyMealPlanner';
import {
  BodyGoalCalculator,
  MacroTargets,
  getSavedIntensityLabel,
} from './components/BodyGoalCalculator';

type TimeRecord = { h: number; m: number; s: number };

interface WorkoutBlock {
  id: string;
  title: string;
  type: SportType;
  sessions: {
    period: string;
    activity: string;
    details?: string;
    fullDetails?: string[];
  }[];
}

const PACE_DATA = [
  { pace: '4분 00초', speed: '15.0 km/h' },
  { pace: '3분 55초', speed: '15.3 km/h' },
  { pace: '3분 50초', speed: '15.7 km/h' },
  { pace: '3분 45초', speed: '16.0 km/h' },
  { pace: '3분 40초', speed: '16.4 km/h' },
  { pace: '3분 35초', speed: '16.7 km/h' },
  { pace: '3분 30초', speed: '17.1 km/h' },
  { pace: '3분 25초', speed: '17.6 km/h' },
  { pace: '3분 20초', speed: '18.0 km/h' },
  { pace: '3분 15초', speed: '18.5 km/h' },
  { pace: '3분 10초', speed: '18.9 km/h' },
  { pace: '3분 05초', speed: '19.5 km/h' },
  { pace: '3분 00초', speed: '20.0 km/h' }
];

const TreadmillPaceTable = () => (
  <div className="mt-3 bg-[#111] rounded-xl overflow-hidden border border-slate-800 shadow-sm">
    <div className="grid grid-cols-2 bg-black/40 text-slate-400 text-[10px] font-bold items-center">
      <div className="px-4 py-2">1km 페이스</div>
      <div className="px-4 py-2">트레드밀 속도 (km/h)</div>
    </div>
    <div className="divide-y divide-white/10 max-h-[160px] overflow-y-auto no-scrollbar">
      {PACE_DATA.map((row, idx) => (
        <div key={idx} className="grid grid-cols-2 text-slate-100 text-[11px] items-center hover:bg-white/5 transition-colors">
          <div className="px-4 py-2 font-bold">{row.pace}</div>
          <div className="px-4 py-2 font-bold text-white">{row.speed}</div>
        </div>
      ))}
    </div>
  </div>
);

const TreadmillDetailContent = () => {
  const [isIntervalOpen, setIsIntervalOpen] = useState(false);

  return (
    <div className="space-y-3.5">
      {/* 1. 1km 인터벌 달리기_약 50분 소요 (기본 접힌 상태) */}
      <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50/70 shadow-2xs">
        <button
          type="button"
          onClick={() => setIsIntervalOpen(!isIntervalOpen)}
          className="w-full p-3 flex items-center justify-between text-left hover:bg-slate-100/80 transition-colors"
        >
          <div className="flex items-center gap-2">
            <span className="bg-red-100 text-red-700 text-[9px] font-bold px-1.5 py-0.5 rounded">자유</span>
            <span className="text-xs font-bold text-slate-800">1km 인터벌 달리기_약 50분 소요</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium">
            <span>{isIntervalOpen ? '접기' : '펼치기'}</span>
            {isIntervalOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </div>
        </button>

        <AnimatePresence>
          {isIntervalOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="px-3.5 pb-3.5 pt-1 border-t border-slate-100 bg-white"
            >
              <ul className="space-y-1.5 pl-2 border-l-2 border-red-200 my-2.5">
                {[
                  '경사도 : 1도',
                  '웜업 : 2km 조깅',
                  '본운동 : 목표 페이스 1km',
                  '회복 : 250m 조깅',
                  '횟수 : 5회 반복'
                ].map((detail, dIdx) => (
                  <li key={dIdx} className="text-xs text-slate-600 flex items-start gap-2">
                    <span className="mt-1.5 w-1 h-1 rounded-full bg-red-400 shrink-0"></span>
                    {detail}
                  </li>
                ))}
              </ul>
              <TreadmillPaceTable />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. 10km 기록향상 워크아웃 (대제목 및 하위 프로그램 3종) */}
      <div className="rounded-xl border border-rose-200/90 bg-gradient-to-br from-rose-50/60 via-white to-red-50/30 p-3.5 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between border-b border-rose-100 pb-2">
          <div className="flex items-center gap-1.5">
            <Flame size={16} className="text-red-600" />
            <h4 className="text-xs font-black text-slate-900">10km 기록향상 워크아웃</h4>
          </div>
          <span className="text-[9px] bg-red-50 text-red-700 border border-red-200 font-bold px-2 py-0.5 rounded-full">
            빌드업 3단계
          </span>
        </div>

        {/* 3가지 프로그램 */}
        <div className="space-y-2 text-xs">
          <div className="bg-white p-2.5 rounded-xl border border-rose-100/90 shadow-2xs flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-red-100 text-red-700 font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">
              1
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-slate-900 break-keep">1km 달리기 8회, 60초 휴식_총 6km</div>
            </div>
          </div>

          <div className="bg-white p-2.5 rounded-xl border border-rose-100/90 shadow-2xs flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">
              2
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-slate-900 break-keep">
                <span className="text-amber-700 font-extrabold mr-1">(1번 성공 시) :</span>
                1.6km 달리기 5회, 60초 휴식_총 8km
              </div>
            </div>
          </div>

          <div className="bg-white p-2.5 rounded-xl border border-rose-100/90 shadow-2xs flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">
              3
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-slate-900 break-keep">
                <span className="text-emerald-700 font-extrabold mr-1">(2번 성공 시) :</span>
                2km 달리기 4회, 60초 휴식_총 8km
              </div>
            </div>
          </div>
        </div>

        {/* 기준 페이스 및 예상 페이스 */}
        <div className="bg-rose-50/80 p-3 rounded-xl border border-rose-100/90 text-[11px] text-slate-700 space-y-1.5">
          <div className="flex items-start gap-1.5">
            <span className="text-red-500 font-bold shrink-0 leading-tight">*</span>
            <span className="leading-relaxed text-slate-800 break-keep">
              <span className="font-bold text-red-900">2km 달리기 3회, 60초 휴식</span> 세션을 성공하고 1개 더 할 수 있는 페이스가 <span className="font-bold text-indigo-700">기준 페이스</span>
            </span>
          </div>
          <div className="flex items-start gap-1.5">
            <span className="text-red-500 font-bold shrink-0 leading-tight">*</span>
            <span className="leading-relaxed font-bold text-red-800 break-keep">
              3번 성공 시 해당 페이스가 10km 예상 페이스
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const CycleIndoorWorkout = ({ defaultFtp }: { defaultFtp: string }) => {
  const [ftpInput, setFtpInput] = useState(defaultFtp || '200');
  const [savedFtp, setSavedFtp] = useState(Number(defaultFtp) || 200);

  const handleSave = () => {
    const val = Number(ftpInput);
    if (!isNaN(val) && val > 0) {
      setSavedFtp(val);
    }
  };

  const getTargetW = (percent: number) => Math.round((savedFtp * percent) / 100);

  return (
    <div className="mt-4 space-y-4">
      <div className="bg-amber-50 p-3 rounded-xl border border-amber-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Zap size={14} className="text-amber-600" />
          <span className="text-xs font-bold text-amber-900">현재 FTP:</span>
        </div>
        <div className="flex items-center gap-2">
          <input 
            type="number" 
            value={ftpInput}
            onChange={(e) => setFtpInput(e.target.value)}
            className="w-14 text-sm font-bold bg-white border border-amber-200 rounded px-2 py-1 focus:outline-none text-center"
          />
          <span className="text-xs text-amber-700 font-bold">W</span>
          <button 
            onClick={handleSave}
            className="text-[10px] bg-amber-600 text-white px-2.5 py-1.5 rounded font-bold hover:bg-amber-700 transition-colors"
          >
            적용
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-1 mb-2">
             웜업 (Warm-up) : 15분
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5">
             <li className="flex justify-between"><span>- 5분:</span> <span className="font-bold text-slate-700">{getTargetW(50)}W (50% FTP)</span></li>
             <li className="flex justify-between"><span>- 5분:</span> <span className="font-bold text-slate-700">{getTargetW(70)}W (70% FTP)</span></li>
             <li className="flex justify-between"><span>- 3분:</span> <span className="font-bold text-slate-700">{getTargetW(100)}W (100% FTP)</span></li>
             <li className="flex justify-between"><span>- 2분:</span> <span className="font-bold text-slate-700">{getTargetW(55)}W (55% FTP)</span></li>
          </ul>
        </div>
        
        <div>
          <div className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-1 mb-2">
             본운동 : 35분 (15분 x 2회, 5분 휴식)
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5">
             <li className="flex justify-between items-center text-amber-700 bg-amber-50/50 p-1.5 rounded">
               <span>인터벌:</span> 
               <span className="font-bold">{getTargetW(90)}W (90% FTP) - 15분</span>
             </li>
             <li className="flex justify-between text-slate-500 pl-1.5"><span>케이던스(RPM):</span> <span>85~95 유지</span></li>
             <li className="flex justify-between items-center text-amber-700 bg-amber-50/50 p-1.5 rounded">
               <span>휴식 (55% FTP):</span> 
               <span className="font-bold">{getTargetW(55)}W - 5분</span>
             </li>
             <li className="font-bold text-indigo-600 text-[10px] mt-2 pt-1 border-t border-slate-50">*총 2회 반복</li>
          </ul>
        </div>

        <div>
           <div className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-1 mb-2">
             쿨다운 (Cool-down) : 10분
          </div>
           <p className="text-xs text-slate-500">가벼운 페달링으로 회복</p>
        </div>
      </div>
    </div>
  );
};

const WORKOUT_BLOCKS: WorkoutBlock[] = [
  {
    id: 'swim-pool',
    title: 'SWIM',
    type: 'swim',
    sessions: [
      { period: '자유', activity: '수영', details: '수영장 훈련 (영법 교정, 인터벌 등)' }
    ]
  },
  {
    id: 'run-treadmill',
    title: 'RUN-트레드밀',
    type: 'run',
    sessions: [
      { 
        period: '자유', 
        activity: '1km 인터벌 달리기_약 50분 소요', 
        fullDetails: [
          '경사도 : 1도',
          '웜업 : 2km 조깅',
          '본운동 : 목표 페이스 1km',
          '회복 : 250m 조깅',
          '횟수 : 5회 반복'
        ]
      }
    ]
  },
  {
    id: 'run-hill',
    title: 'RUN-언덕 훈련',
    type: 'run',
    sessions: [
      { 
        period: '자유', 
        activity: '언덕 반복 달리기 (Hill Repeats)', 
        fullDetails: [
          '웜업 : 평지 조깅 15분',
          '본운동 : 짧고 경사도 높은 언덕 질주 30~60초 x 6~10회',
          '회복 : 내려올 때는 가볍게 조깅 혹은 걷기',
          '쿨다운 : 평지 조깅 10분'
        ]
      }
    ]
  },
  {
    id: 'run-lsd',
    title: 'RUN-LSD',
    type: 'run',
    sessions: [
      { 
        period: '주말/자유', 
        activity: '지구력 러닝 (LSD)', 
        fullDetails: [
          '심박 135~150bpm (존2) 유지',
          '일정한 페이스 유지에 집중하며 90분 이상 달리기'
        ]
      }
    ]
  },
  {
    id: 'swim-ow',
    title: 'OPEN WATER',
    type: 'swim',
    sessions: [
      { period: '주말', activity: '오픈워터 훈련', details: '슈트 적응 및 방향 찾기(Sight-ing) 연습' }
    ]
  },
  {
    id: 'cycle-indoor',
    title: 'CYCLE-실내',
    type: 'cycle',
    sessions: [
      { 
        period: '', 
        activity: '실내 사이클 로라 (스윗스팟)_총 60분'
      }
    ]
  },
  {
    id: 'cycle-lsd',
    title: 'CYCLE-LSD',
    type: 'cycle',
    sessions: [
      { 
        period: '주말/자유', 
        activity: '지구력 장거리 라이딩 (LSD)', 
        fullDetails: [
          '심박 135~150bpm (존2) 유지',
          '일정한 페이스 유지에 집중하며 장거리, 장시간 주행'
        ]
      }
    ]
  },
  {
    id: 'cycle-outdoor',
    title: 'CYCLE-야외',
    type: 'cycle',
    sessions: [
      { period: '주말', activity: '야외 코스 라이딩', details: '실전 에어로 자세 적응 및 뉴트리션 테스트' }
    ]
  },
  {
    id: 'functional',
    title: 'FUNCTIONAL TRAINING',
    type: 'strength',
    sessions: [
      { period: '오전/저녁', activity: '코어 및 보강 운동', details: '맨몸 근력 운동 (플랭크, 스쿼트, 런지 등)' }
    ]
  },
  {
    id: 'brick',
    title: 'BRICK',
    type: 'brick',
    sessions: [
      { 
        period: '오전', 
        activity: '자전거 + 달리기 전환 훈련', 
        fullDetails: [
          '실전 페이스 야외/실내 사이클',
          '종료 직후 3분 이내 달리기 전환',
          '초반 근육 뭉침 적응하며 달리기'
        ]
      }
    ]
  },
  {
    id: 'rest-day',
    title: 'REST',
    type: 'rest',
    sessions: [
      { period: '종일', activity: '완전 휴식', details: '근육 회복 및 리프레시' }
    ]
  }
];

const DEFAULT_SCHEDULE: Record<string, {am: string[], pm: string[]}> = {
  '월요일': { am: ['swim-pool'], pm: [] },
  '화요일': { am: [], pm: ['run-treadmill'] },
  '수요일': { am: ['functional'], pm: [] },
  '목요일': { am: [], pm: ['cycle-indoor'] },
  '금요일': { am: ['swim-pool'], pm: [] },
  '토요일': { am: ['run-lsd'], pm: ['cycle-outdoor'] },
  '일요일': { am: ['brick'], pm: [] }
};

const DAYS_OF_WEEK = ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일'];

const NUTRITION_GUIDE = {
  olympic: {
    title: "올림픽 코스 (약 2시간 35분)",
    goal: "시간당 40~50g 탄수화물 공급",
    steps: [
      { time: "경기 2~3시간 전", desc: "소화 잘되는 탄수화물 (바나나, 식빵)" },
      { time: "수영 출발 15분 전", desc: "에너지 젤 1개 + 물 한 모금" },
      { time: "T1 (수영 → 사이클)", desc: "물 한 모금으로 입안 헹구기" },
      { time: "사이클 (약 1시간 15분)", desc: "15분/45분 후 에너지 젤 각 1개, 500ml 스포츠 음료 수시 섭취" },
      { time: "T2 (사이클 → 달리기)", desc: "남은 음료 마저 마시고 출발" },
      { time: "달리기 (45분)", desc: "20분 경과 시 에너지 젤 1개(카페인 포함 추천), 급수대 물 한 모금" }
    ],
    prep: [
      { title: "에너지 젤 (탄수화물 20~25g)", desc: "• 총 5개 (사용 4개, 예비 1개)\n• 타이밍: 수영 출발 전 1개, 사이클 2개, 달리기 1개\n• Tip: 달리기용 1개는 카페인 포함 제품 추천." },
      { title: "스포츠 음료 분말", desc: "• 1회분: 500ml 자전거 물통 1개 분량\n• Tip: 탄수화물 30g+, 나트륨 200mg+, 칼륨, 마그네슘, BCAA, 구연산 포함 제품 추천." },
      { title: "전해질 캡슐", desc: "• 필수 아님\n• Tip: 스포츠 음료로 나트륨 보충 충분." }
    ]
  },
  half: {
    title: "하프 코스 70.3 (약 5시간 55분)",
    goal: "시간당 60~80g 탄수화물 + 충분한 나트륨",
    steps: [
      { time: "경기 3시간 전", desc: "탄수화물 중심 든든한 아침 (80~100g 탄수화물)" },
      { time: "수영 출발 15분 전", desc: "에너지 젤 1개 + 물" },
      { time: "T1", desc: "에너지 젤 1개 + 전해질 캡슐 1알" },
      { time: "사이클 (약 2시간 45분)", desc: "40분 간격 에너지 젤(총 3~4개), 1시간 간격 전해질 캡슐 1알" },
      { time: "T2", desc: "에너지 젤 1개 + 전해질 캡슐 1알" },
      { time: "달리기 (1시간 50분)", desc: "30~40분 간격 에너지 젤(총 2~3개), 1시간 지점 전해질 1알, 후반 콜라 활용" }
    ],
    prep: [
      { title: "에너지 젤 (탄수화물 20~25g)", desc: "• 총 12개 (사용 10개, 예비 2개)\n• 타이밍: 수영 전 1개, T1 1개, 사이클 4개, T2 1개, 달리기 3개\n• Tip: 후반 달리기용 1~2개는 카페인 포함 추천." },
      { title: "전해질 캡슐 (나트륨 200~250mg)", desc: "• 총 7개 (사용 5개, 예비 2개)\n• 타이밍: T1 1개, 사이클 2개, T2 1개, 달리기 1개\n• Tip: 근육 경련 예방 필수." },
      { title: "스포츠 음료 분말", desc: "• 1회분: 750ml 자전거 물통 1개 분량(진하게)\n• Tip: 탄수화물 30g+, 나트륨 200mg+, 칼륨, 마그네슘, BCAA, 구연산 포함 제품 추천." }
    ]
  }
};

const SportIcon = ({ type, className, size }: { type: SportType; className?: string; size?: number }) => {
  switch (type) {
    case 'swim': return <Waves className={className} size={size} />;
    case 'cycle': return <Bike className={className} size={size} />;
    case 'run': return <Footprints className={className} size={size} />;
    case 'rest': return <Coffee className={className} size={size} />;
    case 'strength': return <Dumbbell className={className} size={size} />;
    case 'brick': return <Zap className={className} size={size} />;
    default: return <Activity className={className} size={size} />;
  }
};

const getThemeColor = (type: SportType) => {
  switch (type) {
    case 'swim': return 'blue';
    case 'cycle': return 'green';
    case 'run': return 'red';
    case 'brick': return 'orange';
    default: return 'gray';
  }
};

export default function App() {
  const [metrics, setMetrics] = useState<BodyMetrics>(() => {
    try {
      const saved = localStorage.getItem('tri-metrics');
      return saved ? JSON.parse(saved) : { vo2Max: 52, ftp: 210, maxHr: 194 };
    } catch {
      return { vo2Max: 52, ftp: 210, maxHr: 194 };
    }
  });
  const [isEditingMetrics, setIsEditingMetrics] = useState(false);
  const [expandedDays, setExpandedDays] = useState<string[]>(() => {
    const days = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
    return [days[new Date().getDay()]];
  });
  const [expandedSupplements, setExpandedSupplements] = useState<string[]>(['perf', 'strength', 'recovery', 'form', 'stack']);
  const [nutritionSubCategory, setNutritionSubCategory] = useState<'diy' | 'guide'>('diy');
  const [expandedTrainingCategories, setExpandedTrainingCategories] = useState<SportType[]>([]);
  const [activeMainTab, setActiveMainTab] = useState<'schedule' | 'training' | 'nutrition' | 'supplements' | 'pace'>('schedule');
  const [nutritionTab, setNutritionTab] = useState<'olympic' | 'half'>('olympic');
  const [expandedNutritionSections, setExpandedNutritionSections] = useState<string[]>(['bodyGoal', 'planner']);
  const [mealMacroSync, setMealMacroSync] = useState<ExternalMacroSync | null>(null);
  const [activeIntensityLabel, setActiveIntensityLabel] = useState<string>(() =>
    getSavedIntensityLabel()
  );

  const toggleNutritionSection = (sectionId: 'bodyGoal' | 'planner' | 'guide') => {
    setExpandedNutritionSections((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const handleApplyBodyGoalMacros = (macros: MacroTargets) => {
    setActiveIntensityLabel(macros.intensityLabel);
    setMealMacroSync((prev) => ({
      carbs: macros.carbs,
      protein: macros.protein,
      fat: macros.fat,
      version: (prev?.version ?? 0) + 1,
    }));
  };

  const [courseType, setCourseType] = useState<'olympic' | 'half'>(() => {
    try {
      return (localStorage.getItem('tri-course-type') as 'olympic' | 'half') || 'olympic';
    } catch {
      return 'olympic';
    }
  });

  const [targetTimes, setTargetTimes] = useState<Record<'olympic'|'half', Record<'swim'|'t1'|'cycle'|'t2'|'run', TimeRecord>>>(() => {
    const defaultTimes = {
      olympic: {
        swim: { h: 0, m: 33, s: 0 },
        t1: { h: 0, m: 2, s: 30 },
        cycle: { h: 1, m: 10, s: 0 },
        t2: { h: 0, m: 1, s: 30 },
        run: { h: 0, m: 43, s: 0 }
      },
      half: {
        swim: { h: 0, m: 45, s: 0 },
        t1: { h: 0, m: 4, s: 0 },
        cycle: { h: 2, m: 45, s: 0 },
        t2: { h: 0, m: 3, s: 0 },
        run: { h: 1, m: 50, s: 0 }
      }
    };
    try {
      const saved = localStorage.getItem('tri-target-times-v2');
      if (saved) return JSON.parse(saved);

      const oldSaved = localStorage.getItem('tri-target-times');
      const oldParsed = oldSaved ? JSON.parse(oldSaved) : null;

      return {
        olympic: oldParsed || defaultTimes.olympic,
        half: defaultTimes.half
      };
    } catch {
      return defaultTimes;
    }
  });
  const [isEditingTargets, setIsEditingTargets] = useState(false);

  const [weeklySchedule, setWeeklySchedule] = useState<Record<string, {am: string[], pm: string[]}>>(() => {
    try {
      const saved = localStorage.getItem('tri-weekly-schedule-v4');
      if (saved) return JSON.parse(saved);

      // Migration from old version if needed
      const oldV3Saved = localStorage.getItem('tri-weekly-schedule-v3');
      if (oldV3Saved) {
        const parsed = JSON.parse(oldV3Saved);
        const migrated: Record<string, {am: string[], pm: string[]}> = {};
        for (const [key, val] of Object.entries(parsed)) {
          migrated[key] = {
            am: (val as string[]).filter(id => id.includes('swim') || id === 'functional'),
            pm: (val as string[]).filter(id => !id.includes('swim') && id !== 'functional')
          };
        }
        return migrated;
      }
      const oldSaved = localStorage.getItem('tri-weekly-schedule');
      if (oldSaved) {
        const parsed = JSON.parse(oldSaved);
        const migrated: Record<string, {am: string[], pm: string[]}> = {};
        for (const [key, val] of Object.entries(parsed)) {
          let newVal = val as string;
          if (newVal === 'swim-recovery' || newVal === 'swim-rest' || newVal === 'swim-strength') newVal = 'swim-pool';
          if (newVal === 'run-interval') newVal = 'run-treadmill';
          if (newVal === 'run-zone2') newVal = 'run-lsd';
          if (newVal === 'cycle-sweetspot') newVal = 'cycle-indoor';
          if (newVal === 'brick-transition') newVal = 'brick';
          migrated[key] = {
            am: (newVal === 'swim-pool' || newVal === 'functional') ? [newVal] : [],
            pm: (newVal !== 'swim-pool' && newVal !== 'functional' && newVal !== 'rest-day') ? [newVal] : []
          };
        }
        return migrated;
      }
    } catch {
      return DEFAULT_SCHEDULE;
    }
    return DEFAULT_SCHEDULE;
  });
  const [isEditingSchedule, setIsEditingSchedule] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('tri-weekly-schedule-v4', JSON.stringify(weeklySchedule));
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [weeklySchedule]);

  useEffect(() => {
    try {
      localStorage.setItem('tri-metrics', JSON.stringify(metrics));
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [metrics]);

  useEffect(() => {
    try {
      localStorage.setItem('tri-course-type', courseType);
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [courseType]);

  useEffect(() => {
    try {
      localStorage.setItem('tri-target-times-v2', JSON.stringify(targetTimes));
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [targetTimes]);

  const handleTimeChange = (segment: 'swim'|'t1'|'cycle'|'t2'|'run', field: 'h'|'m'|'s', value: string) => {
    const num = parseInt(value) || 0;
    setTargetTimes(prev => ({
      ...prev,
      [courseType]: {
        ...prev[courseType],
        [segment]: { ...prev[courseType][segment], [field]: num }
      }
    }));
  };

  const getTotalSeconds = () => {
    return (Object.values(targetTimes[courseType]) as TimeRecord[]).reduce((acc: number, curr: TimeRecord) => acc + (curr.h * 3600) + (curr.m * 60) + curr.s, 0);
  };

  const calculatePace = (segment: 'swim' | 'cycle' | 'run', time: TimeRecord, course: 'olympic' | 'half') => {
    const totalSeconds = (time.h * 3600) + (time.m * 60) + time.s;
    if (totalSeconds === 0) return '-';

    const distances = {
      olympic: { swim: 1.5, cycle: 40, run: 10 },
      half: { swim: 1.9, cycle: 90, run: 21.1 }
    };

    const distance = distances[course][segment];

    if (segment === 'swim') {
      const secondsPer100m = totalSeconds / (distance * 10);
      const m = Math.floor(secondsPer100m / 60);
      const s = Math.floor(secondsPer100m % 60);
      return `${m}:${s.toString().padStart(2, '0')}/100m`;
    } else if (segment === 'cycle') {
      const hours = totalSeconds / 3600;
      const kmh = distance / hours;
      return `${kmh.toFixed(1)}km/h`;
    } else if (segment === 'run') {
      const secondsPerKm = totalSeconds / distance;
      const m = Math.floor(secondsPerKm / 60);
      const s = Math.floor(secondsPerKm % 60);
      return `${m}:${s.toString().padStart(2, '0')}/km`;
    }
    return '-';
  };

  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleMetricChange = (key: keyof BodyMetrics, value: string) => {
    const num = parseFloat(value) || 0;
    setMetrics(prev => ({ ...prev, [key]: num }));
  };

  const toggleDay = (day: string) => {
    setExpandedDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  };

  const toggleSupplement = (section: string) => {
    setExpandedSupplements(prev => prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]);
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 font-sans pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white rounded-xl shadow-md shadow-indigo-100">
                <Medal size={24} />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
                  철인3종 매니저
                  <span className="hidden sm:inline-block text-[10px] bg-indigo-50 text-indigo-600 border border-indigo-200 px-2.5 py-0.5 rounded-full font-bold">
                    Triathlon Performance Dashboard
                  </span>
                </h1>
                <p className="text-xs text-slate-500 hidden sm:block">체계적인 훈련 스케줄 · 맞춤 뉴트리션 · 페이스 및 음료 계산기</p>
              </div>
            </div>

            {/* Quick Summary Bar on Desktop */}
            <div className="hidden md:flex items-center gap-4 text-xs">
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
                <Target size={15} className="text-indigo-600" />
                <span className="text-slate-500 font-medium">목표:</span>
                <span className="font-extrabold text-indigo-700 font-mono text-sm">{formatTime(getTotalSeconds())}</span>
                <span className="text-[10px] bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded font-bold">{courseType === 'olympic' ? '올림픽 코스' : '하프 코스'}</span>
              </div>
              <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl font-mono text-xs">
                <div className="flex items-center gap-1.5"><Wind size={13} className="text-cyan-600"/> <span className="font-bold">{metrics.vo2Max}</span><span className="text-[10px] text-slate-400">ml/kg</span></div>
                <div className="w-px h-3 bg-slate-200"></div>
                <div className="flex items-center gap-1.5"><Zap size={13} className="text-amber-600"/> <span className="font-bold">{metrics.ftp}</span><span className="text-[10px] text-slate-400">W</span></div>
                <div className="w-px h-3 bg-slate-200"></div>
                <div className="flex items-center gap-1.5"><Heart size={13} className="text-rose-600"/> <span className="font-bold">{metrics.maxHr}</span><span className="text-[10px] text-slate-400">bpm</span></div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* Left Column / Sidebar on Desktop (4 cols) */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
            {/* Target Record Section */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <Target size={16} className="text-indigo-500" />
                  목표 기록 (Target Finish)
                </h2>
                <div className="flex items-center gap-3">
                  <span className="text-xl font-black text-indigo-600 tracking-tight font-mono">
                    {formatTime(getTotalSeconds())}
                  </span>
                  <button onClick={() => setIsEditingTargets(!isEditingTargets)} className="text-slate-400 hover:text-indigo-600 transition-colors p-1 rounded-lg hover:bg-slate-100">
                    {isEditingTargets ? <Save size={18} /> : <Edit2 size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setCourseType('olympic')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${courseType === 'olympic' ? 'bg-indigo-600 text-white shadow-2xs' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                >
                  올림픽 코스
                </button>
                <button
                  onClick={() => setCourseType('half')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${courseType === 'half' ? 'bg-indigo-600 text-white shadow-2xs' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                >
                  하프 코스 (70.3)
                </button>
              </div>

              <div className="space-y-1 text-xs">
                {[
                  { id: 'swim', label: '수영', Icon: Waves, color: 'text-blue-600' },
                  { id: 't1', label: 'T1', Icon: Zap, color: 'text-slate-500' },
                  { id: 'cycle', label: '사이클', Icon: Bike, color: 'text-green-600' },
                  { id: 't2', label: 'T2', Icon: Zap, color: 'text-slate-500' },
                  { id: 'run', label: '달리기', Icon: Footprints, color: 'text-red-600' }
                ].map(({ id, label, Icon, color }) => {
                  const time = targetTimes[courseType][id as keyof typeof targetTimes['olympic']];
                  return (
                    <div key={id} className="flex items-center justify-between text-sm py-2 border-b border-slate-100 last:border-0">
                      <div className={`flex items-center gap-2 font-medium w-24 text-xs ${color}`}>
                        <Icon size={14} /> {label}
                      </div>
                      {isEditingTargets ? (
                        <div className="flex items-center gap-1 text-xs">
                          <input type="number" min="0" value={time.h} onChange={e => handleTimeChange(id as any, 'h', e.target.value)} className="w-10 text-center bg-white border border-slate-200 rounded p-1 focus:outline-none focus:border-indigo-500 font-mono" />h
                          <input type="number" min="0" max="59" value={time.m} onChange={e => handleTimeChange(id as any, 'm', e.target.value)} className="w-10 text-center bg-white border border-slate-200 rounded p-1 focus:outline-none focus:border-indigo-500 font-mono" />m
                          <input type="number" min="0" max="59" value={time.s} onChange={e => handleTimeChange(id as any, 's', e.target.value)} className="w-10 text-center bg-white border border-slate-200 rounded p-1 focus:outline-none focus:border-indigo-500 font-mono" />s
                        </div>
                      ) : (
                        <div className="flex flex-col items-end">
                          <span className="font-bold text-slate-700 font-mono text-xs">
                            {time.h > 0 ? `${time.h}h ` : ''}{time.m}m {time.s > 0 ? `${time.s}s` : ''}
                          </span>
                          {(id === 'swim' || id === 'cycle' || id === 'run') && (
                            <span className="text-[10px] text-slate-500 font-medium">
                              {calculatePace(id as any, time, courseType)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Metrics Widget */}
            <section className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-sm font-bold flex items-center gap-2 text-slate-800">
                  <Activity size={16} className="text-indigo-500" />
                  핵심 신체 지표
                </h2>
                <button 
                  onClick={() => setIsEditingMetrics(!isEditingMetrics)}
                  className="text-slate-400 hover:text-indigo-600 transition-colors p-1 rounded-lg hover:bg-slate-100"
                >
                  {isEditingMetrics ? <Save size={18} /> : <Edit2 size={16} />}
                </button>
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1 bg-cyan-50/50 p-3 rounded-xl border border-cyan-100">
                  <span className="text-[10px] text-cyan-700 font-bold uppercase tracking-wider flex items-center gap-1"><Wind size={12}/> V̇O₂ Max</span>
                  {isEditingMetrics ? (
                    <input 
                      type="number" 
                      value={metrics.vo2Max}
                      onChange={(e) => handleMetricChange('vo2Max', e.target.value)}
                      className="w-full text-base font-bold border-b border-cyan-200 bg-transparent focus:outline-none focus:border-cyan-600 text-cyan-900"
                    />
                  ) : (
                    <div className="flex items-baseline gap-1 text-cyan-900">
                      <span className="text-lg font-extrabold">{metrics.vo2Max}</span>
                      <span className="text-[9px] text-cyan-600 font-medium">ml/kg</span>
                    </div>
                  )}
                </div>
                <div className="space-y-1 bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                  <span className="text-[10px] text-amber-700 font-bold uppercase tracking-wider flex items-center gap-1"><Zap size={12}/> FTP</span>
                  {isEditingMetrics ? (
                    <input 
                      type="number" 
                      value={metrics.ftp}
                      onChange={(e) => handleMetricChange('ftp', e.target.value)}
                      className="w-full text-base font-bold border-b border-amber-200 bg-transparent focus:outline-none focus:border-amber-600 text-amber-900"
                    />
                  ) : (
                    <div className="flex items-baseline gap-1 text-amber-900">
                      <span className="text-lg font-extrabold">{metrics.ftp}</span>
                      <span className="text-[9px] text-amber-600 font-medium">W</span>
                    </div>
                  )}
                </div>
                <div className="space-y-1 bg-rose-50/50 p-3 rounded-xl border border-rose-100">
                  <span className="text-[10px] text-rose-700 font-bold uppercase tracking-wider flex items-center gap-1"><Heart size={12}/> Max HR</span>
                  {isEditingMetrics ? (
                    <input 
                      type="number" 
                      value={metrics.maxHr}
                      onChange={(e) => handleMetricChange('maxHr', e.target.value)}
                      className="w-full text-base font-bold border-b border-rose-200 bg-transparent focus:outline-none focus:border-rose-600 text-rose-900"
                    />
                  ) : (
                    <div className="flex items-baseline gap-1 text-rose-900">
                      <span className="text-lg font-extrabold">{metrics.maxHr}</span>
                      <span className="text-[9px] text-rose-600 font-medium">bpm</span>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Mileage Summary */}
            <section className="space-y-3">
              <h2 className="text-sm font-bold px-1 flex items-center gap-2 text-slate-800">
                <Target size={16} className="text-indigo-500" />
                훈련 마일리지 타겟
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-2xl border border-blue-100 shadow-2xs">
                  <h3 className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mb-3 flex items-center gap-1"><Calendar size={12}/> 주간 목표 (7~9h)</h3>
                  <ul className="space-y-2">
                    <li className="flex justify-between items-center text-xs">
                      <span className="flex items-center gap-2 text-blue-600 font-medium"><Waves size={14}/> 수영</span>
                      <span className="font-bold text-slate-800">4~6km</span>
                    </li>
                    <li className="flex justify-between items-center text-xs">
                      <span className="flex items-center gap-2 text-green-600 font-medium"><Bike size={14}/> 사이클</span>
                      <span className="font-bold text-slate-800">80~120km</span>
                    </li>
                    <li className="flex justify-between items-center text-xs">
                      <span className="flex items-center gap-2 text-red-600 font-medium"><Footprints size={14}/> 달리기</span>
                      <span className="font-bold text-slate-800">30~45km</span>
                    </li>
                  </ul>
                </div>
                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-4 rounded-2xl border border-emerald-100 shadow-2xs">
                  <h3 className="text-[10px] font-bold text-teal-600 uppercase tracking-widest mb-3 flex items-center gap-1"><ListChecks size={12}/> 월간 목표</h3>
                  <ul className="space-y-2">
                    <li className="flex justify-between items-center text-xs">
                      <span className="flex items-center gap-2 text-blue-600 font-medium"><Waves size={14}/> 수영</span>
                      <span className="font-bold text-slate-800">16~24km</span>
                    </li>
                    <li className="flex justify-between items-center text-xs">
                      <span className="flex items-center gap-2 text-green-600 font-medium"><Bike size={14}/> 사이클</span>
                      <span className="font-bold text-slate-800">320~480km</span>
                    </li>
                    <li className="flex justify-between items-center text-xs">
                      <span className="flex items-center gap-2 text-red-600 font-medium"><Footprints size={14}/> 달리기</span>
                      <span className="font-bold text-slate-800">120~180km</span>
                    </li>
                  </ul>
                </div>
              </div>
            </section>
          </aside>

          {/* Right Column / Main Workspace Area on Desktop (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Main Navigation Tabs */}
            <div className="w-full flex bg-white rounded-2xl p-1.5 shadow-xs border border-slate-200/80 gap-1 overflow-x-auto no-scrollbar">
              <button 
                onClick={() => setActiveMainTab('schedule')}
                className={`flex-1 min-w-[70px] py-2.5 px-2 text-xs font-bold rounded-xl transition-all duration-200 ${
                  activeMainTab === 'schedule' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <Calendar size={16} className="shrink-0" />
                  <span>스케줄</span>
                </div>
              </button>
              <button 
                onClick={() => setActiveMainTab('training')}
                className={`flex-1 min-w-[70px] py-2.5 px-2 text-xs font-bold rounded-xl transition-all duration-200 ${
                  activeMainTab === 'training' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <Activity size={16} className="shrink-0" />
                  <span>훈련가이드</span>
                </div>
              </button>
              <button 
                onClick={() => setActiveMainTab('nutrition')}
                className={`flex-1 min-w-[70px] py-2.5 px-2 text-xs font-bold rounded-xl transition-all duration-200 ${
                  activeMainTab === 'nutrition' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <Utensils size={16} className="shrink-0" />
                  <span>영양 정보</span>
                </div>
              </button>
              <button 
                onClick={() => setActiveMainTab('supplements')}
                className={`flex-1 min-w-[70px] py-2.5 px-2 text-xs font-bold rounded-xl transition-all duration-200 ${
                  activeMainTab === 'supplements' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <Pill size={16} className="shrink-0" />
                  <span>DIY 음료/영양</span>
                </div>
              </button>
              <button 
                onClick={() => setActiveMainTab('pace')}
                className={`flex-1 min-w-[70px] py-2.5 px-2 text-xs font-bold rounded-xl transition-all duration-200 ${
                  activeMainTab === 'pace' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <Timer size={16} className="shrink-0" />
                  <span>페이스계산기</span>
                </div>
              </button>
            </div>

            {activeMainTab === 'schedule' ? (
              /* Training Schedule */
              <section className="space-y-3">
                <div className="flex justify-between items-center px-1">
                  <h2 className="text-sm font-bold flex items-center gap-2 text-slate-800">
                    <Calendar size={16} className="text-indigo-500" />
                    요일별 훈련 스케줄
                  </h2>
                  <button 
                    onClick={() => setIsEditingSchedule(!isEditingSchedule)} 
                    className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg font-bold hover:bg-indigo-100 flex items-center gap-1 transition-colors"
                  >
                    {isEditingSchedule ? <Save size={14} /> : <Edit2 size={14} />} {isEditingSchedule ? '저장' : '스케줄 편집'}
                  </button>
            </div>
            <div className="space-y-2">
              {isEditingSchedule ? (
                DAYS_OF_WEEK.map((day) => {
                  const daySchedule = weeklySchedule[day] || { am: [], pm: [] };
                  return (
                    <div key={day} className="bg-white rounded-2xl border border-indigo-100 shadow-sm p-4 space-y-3">
                      <div className="font-bold text-sm text-slate-800 border-b border-slate-100 pb-2">{day}</div>
                      {(['am', 'pm'] as const).map(period => (
                        <div key={period} className="space-y-2">
                          <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 pt-1">
                            {period === 'am' ? <Sun size={12} className="text-amber-500" /> : <Moon size={12} className="text-indigo-500" />}
                            {period === 'am' ? '오전' : '오후'}
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {WORKOUT_BLOCKS.filter(b => b.id !== 'rest-day').map(block => {
                              const isSelected = daySchedule[period].includes(block.id);
                              const color = getThemeColor(block.type);
                              
                              const toggleBlock = () => {
                                setWeeklySchedule(prev => {
                                  const ds = prev[day] || { am: [], pm: [] };
                                  const blocks = ds[period];
                                  const newDs = { ...ds, [period]: [...blocks] };
                                  if (blocks.includes(block.id)) {
                                    newDs[period] = blocks.filter(id => id !== block.id);
                                  } else {
                                    newDs[period].push(block.id);
                                  }
                                  return { ...prev, [day]: newDs };
                                });
                              };

                              return (
                                <button
                                  key={block.id}
                                  onClick={toggleBlock}
                                  className={`p-2 rounded-xl text-left border text-[10px] transition-all ${
                                    isSelected 
                                      ? `border-${color}-500 bg-${color}-50 scale-[1.02] shadow-sm` 
                                      : 'border-slate-100 bg-white hover:bg-slate-50 hover:border-slate-300'
                                  }`}
                                >
                                  <div className={`flex items-center gap-1 mb-1 ${isSelected ? `text-${color}-600` : 'text-slate-500'}`}>
                                    <SportIcon type={block.type} size={12} />
                                    <span className="font-bold truncate">{block.type.toUpperCase()}</span>
                                  </div>
                                  <div className={`font-semibold ${isSelected ? 'text-slate-900' : 'text-slate-600'} truncate`}>
                                    {block.title}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })
              ) : (
                DAYS_OF_WEEK.map((day) => {
                  const daySchedule = weeklySchedule[day] || { am: [], pm: [] };
                  const amItems = daySchedule.am.map(id => WORKOUT_BLOCKS.find(b => b.id === id)).filter(Boolean) as typeof WORKOUT_BLOCKS;
                  const pmItems = daySchedule.pm.map(id => WORKOUT_BLOCKS.find(b => b.id === id)).filter(Boolean) as typeof WORKOUT_BLOCKS;
                  const hasNone = amItems.length === 0 && pmItems.length === 0;
                  const items = hasNone ? [WORKOUT_BLOCKS.find(b => b.id === 'rest-day')!] : [...amItems, ...pmItems];
                  
                  const primaryColor = getThemeColor(items[0]?.type || 'rest');
                  const isExpanded = expandedDays.includes(day);
                  
                  return (
                    <div 
                      key={day}
                      className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden relative ${
                        isExpanded ? 'border-slate-300 shadow-md' : 'border-slate-100 shadow-sm'
                      }`}
                    >
                      <div className={`absolute left-0 top-0 bottom-0 w-1.5 bg-${primaryColor}-500`}></div>
                      <button 
                        onClick={() => toggleDay(day)}
                        className="w-full p-4 pl-5 flex items-center justify-between text-left"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`flex items-center gap-1`}>
                            {items.map((item, idx) => {
                              const iconColor = getThemeColor(item.type);
                              return (
                                <div key={idx} className={`w-8 h-8 rounded-lg flex items-center justify-center bg-${iconColor}-50 text-${iconColor}-600 shadow-sm`}>
                                  <SportIcon type={item.type} size={16} />
                                </div>
                              );
                            })}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{day}</span>
                            </div>
                            <h3 className="font-bold text-sm leading-tight text-slate-800">
                              {hasNone ? 'REST' : items.map(i => i.title).join(' + ')}
                            </h3>
                          </div>
                        </div>
                        {isExpanded ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
                      </button>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="px-4 pb-4 border-t border-slate-50"
                          >
                           {amItems.length > 0 && (
                            <div className="pt-4">
                              <div className="font-bold text-xs text-slate-700 mb-3 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                                <Sun size={14} className="text-amber-500" /> 오전 훈련
                              </div>
                              {amItems.map((item, itemIdx) => (
                                <div key={item.id} className={`${itemIdx > 0 ? "mt-4 pt-4 border-t border-slate-100 border-dashed" : ""}`}>
                                  <div className="font-bold text-xs text-indigo-900 mb-2 flex items-center gap-1">
                                    <span className={`w-1.5 h-1.5 rounded-full bg-${getThemeColor(item.type)}-400`}></span>
                                    {item.title} 훈련
                                  </div>
                                  {item.id === 'run-treadmill' ? (
                                    <TreadmillDetailContent />
                                  ) : (
                                    <div className="space-y-4">
                                      {item.sessions.map((session, idx) => (
                                        <div key={idx} className="space-y-2">
                                          <div className="flex items-center gap-2">
                                            <span className="bg-slate-100 text-slate-600 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">{session.period}</span>
                                            <span className="text-xs font-bold">{session.activity}</span>
                                          </div>
                                          {session.details && <p className="text-xs text-slate-500 pl-2 border-l-2 border-slate-100">{session.details}</p>}
                                          {session.fullDetails && (
                                            <ul className="space-y-1.5 pl-2 border-l-2 border-slate-100">
                                              {session.fullDetails.map((detail, dIdx) => (
                                                <li key={dIdx} className="text-xs text-slate-500 flex items-start gap-2">
                                                  <span className="mt-1.5 w-1 h-1 rounded-full bg-slate-300 shrink-0"></span>
                                                  {detail}
                                                </li>
                                              ))}
                                            </ul>
                                          )}
                                        </div>
                                      ))}
                                      {item.id === 'cycle-indoor' && <CycleIndoorWorkout defaultFtp={metrics.ftp || '200'} />}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                           )}

                           {pmItems.length > 0 && (
                            <div className={amItems.length > 0 ? "mt-6 pt-4 border-t border-slate-100" : "pt-4"}>
                              <div className="font-bold text-xs text-slate-700 mb-3 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                                <Moon size={14} className="text-indigo-500" /> 오후 훈련
                              </div>
                              {pmItems.map((item, itemIdx) => (
                                <div key={item.id} className={`${itemIdx > 0 ? "mt-4 pt-4 border-t border-slate-100 border-dashed" : ""}`}>
                                  <div className="font-bold text-xs text-indigo-900 mb-2 flex items-center gap-1">
                                    <span className={`w-1.5 h-1.5 rounded-full bg-${getThemeColor(item.type)}-400`}></span>
                                    {item.title} 훈련
                                  </div>
                                  {item.id === 'run-treadmill' ? (
                                    <TreadmillDetailContent />
                                  ) : (
                                    <div className="space-y-4">
                                      {item.sessions.map((session, idx) => (
                                        <div key={idx} className="space-y-2">
                                          <div className="flex items-center gap-2">
                                            <span className="bg-slate-100 text-slate-600 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">{session.period}</span>
                                            <span className="text-xs font-bold">{session.activity}</span>
                                          </div>
                                          {session.details && <p className="text-xs text-slate-500 pl-2 border-l-2 border-slate-100">{session.details}</p>}
                                          {session.fullDetails && (
                                            <ul className="space-y-1.5 pl-2 border-l-2 border-slate-100">
                                              {session.fullDetails.map((detail, dIdx) => (
                                                <li key={dIdx} className="text-xs text-slate-500 flex items-start gap-2">
                                                  <span className="mt-1.5 w-1 h-1 rounded-full bg-slate-300 shrink-0"></span>
                                                  {detail}
                                                </li>
                                              ))}
                                            </ul>
                                          )}
                                        </div>
                                      ))}
                                      {item.id === 'cycle-indoor' && <CycleIndoorWorkout defaultFtp={metrics.ftp || '200'} />}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                           )}

                           {hasNone && (
                             <div className="pt-4 px-2">
                               <div className="text-xs text-slate-500 border-l-2 border-slate-200 pl-3">완전 휴식 및 리프레시</div>
                             </div>
                           )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })

              )}
            </div>
          </section>
        ) : activeMainTab === 'training' ? (
          /* Training Guide */
          <section className="space-y-4">
            <h2 className="text-sm font-bold px-1 flex items-center gap-2 text-slate-800">
              <Activity size={16} className="text-indigo-500" />
              종목별 훈련 가이드
            </h2>
            <div className="space-y-4">
              {[
                { type: 'swim' as SportType, title: '수영 (Swim)' },
                { type: 'cycle' as SportType, title: '자전거 (Cycle)' },
                { type: 'run' as SportType, title: '달리기 (Run)' },
              ].map(category => (
                <div key={category.type} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                  <button
                    onClick={() => {
                      setExpandedTrainingCategories(prev => 
                        prev.includes(category.type) ? prev.filter(t => t !== category.type) : [...prev, category.type]
                      )
                    }}
                    className={`w-full p-4 border-b border-slate-100 flex items-center justify-between gap-2 bg-${getThemeColor(category.type)}-50/30 transition-colors`}
                  >
                    <div className="flex items-center gap-2">
                       <SportIcon type={category.type} size={18} className={`text-${getThemeColor(category.type)}-500`} />
                       <h3 className="font-bold text-slate-800">{category.title}</h3>
                    </div>
                    {expandedTrainingCategories.includes(category.type) ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                  </button>
                  {expandedTrainingCategories.includes(category.type) && (
                    <div className="p-4 space-y-5">
                      {WORKOUT_BLOCKS.filter(b => b.type === category.type).map((item, idx) => (
                      <div key={item.id} className={`${idx > 0 ? "pt-5 border-t border-slate-100 border-dashed" : ""}`}>
                        <div className="font-bold text-sm text-slate-800 mb-3 flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full bg-${getThemeColor(item.type)}-400`}></span>
                          {item.title}
                        </div>
                        {item.id === 'run-treadmill' ? (
                          <TreadmillDetailContent />
                        ) : (
                          <div className="space-y-4">
                            {item.sessions.map((session, sIdx) => (
                              <div key={sIdx} className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold text-slate-700">{session.activity}</span>
                                </div>
                                {session.details && <p className="text-xs text-slate-600 pl-3 border-l-2 border-slate-100">{session.details}</p>}
                                {session.fullDetails && (
                                  <ul className="space-y-1.5 pl-3 border-l-2 border-slate-100">
                                    {session.fullDetails.map((detail, dIdx) => (
                                      <li key={dIdx} className="text-xs text-slate-600 flex items-start gap-2">
                                        <span className="mt-1.5 w-1 h-1 rounded-full bg-slate-300 shrink-0"></span>
                                        {detail}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                                {item.id === 'cycle-indoor' && <CycleIndoorWorkout defaultFtp={metrics.ftp || '200'} />}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        ) : activeMainTab === 'nutrition' ? (
          <div className="space-y-4">
            {/* Body Composition Goal & Auto Calorie Calculator Accordion */}
            <BodyGoalCalculator
              isOpen={expandedNutritionSections.includes('bodyGoal')}
              onToggle={() => toggleNutritionSection('bodyGoal')}
              onApplyMacros={handleApplyBodyGoalMacros}
            />

            {/* Daily 4-Meal Macro Distribution Planner Accordion */}
            <DailyMealPlanner
              isOpen={expandedNutritionSections.includes('planner')}
              onToggle={() => toggleNutritionSection('planner')}
              externalMacroSync={mealMacroSync}
              activeIntensityLabel={activeIntensityLabel}
            />

            {/* Nutrition Guide Accordion */}
            <section className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => toggleNutritionSection('guide')}
                aria-expanded={expandedNutritionSections.includes('guide')}
                className="w-full p-4 sm:p-5 flex items-center justify-between text-left focus:outline-none hover:bg-slate-50 transition-colors gap-3"
              >
                <div className="flex items-center gap-2 min-w-0 flex-wrap">
                  <Utensils size={16} className="text-orange-500 shrink-0" />
                  <h2 className="text-sm font-bold text-slate-800">
                    대회 영양 섭취 가이드
                  </h2>
                  <span className="text-[11px] font-bold text-orange-600 bg-orange-50 border border-orange-100 px-2 py-0.5 rounded-lg whitespace-nowrap">
                    {nutritionTab === 'olympic' ? '올림픽 코스' : '하프 코스 (70.3)'}
                  </span>
                </div>
                {expandedNutritionSections.includes('guide') ? (
                  <ChevronUp size={18} className="text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown size={18} className="text-slate-400 shrink-0" />
                )}
              </button>

              <AnimatePresence initial={false}>
                {expandedNutritionSections.includes('guide') && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="overflow-hidden border-t border-slate-100"
                  >
                    <div className="flex border-b border-slate-100">
                <button 
                  onClick={() => setNutritionTab('olympic')}
                  className={`flex-1 py-3 text-xs font-bold transition-colors ${
                    nutritionTab === 'olympic' ? 'text-orange-600 border-b-2 border-orange-500 bg-orange-50/30' : 'text-slate-400 bg-slate-50/50 hover:text-slate-600'
                  }`}
                >
                  올림픽 코스
                </button>
                <button 
                  onClick={() => setNutritionTab('half')}
                  className={`flex-1 py-3 text-xs font-bold transition-colors ${
                    nutritionTab === 'half' ? 'text-orange-600 border-b-2 border-orange-500 bg-orange-50/30' : 'text-slate-400 bg-slate-50/50 hover:text-slate-600'
                  }`}
                >
                  하프 코스 (70.3)
                </button>
              </div>
              
              <div className="p-5 space-y-4">
                <div className="bg-orange-50/50 rounded-xl p-3 border border-orange-100">
                  <div className="flex items-center gap-2 mb-1">
                    <Target size={14} className="text-orange-600" />
                    <span className="text-[10px] font-bold text-orange-700 uppercase tracking-wider">핵심 목표</span>
                  </div>
                  <p className="text-xs font-bold text-orange-900">{NUTRITION_GUIDE[nutritionTab].goal}</p>
                </div>

                <div className="space-y-3 pt-2">
                  <h3 className="text-sm font-bold flex items-center gap-2 text-slate-800">
                    <ListChecks size={16} className="text-indigo-500" />
                    뉴트리션 준비물 리스트
                  </h3>
                  <div className="space-y-3">
                    {NUTRITION_GUIDE[nutritionTab].prep.map((item, idx) => {
                      let Icon = Info;
                      let iconColor = "text-slate-400";
                      let bgColor = "bg-slate-50";
                      let borderColor = "border-slate-100";
                      
                      if (item.title.includes('에너지 젤')) {
                        Icon = Battery;
                        iconColor = "text-amber-500";
                        bgColor = "bg-amber-50/50";
                        borderColor = "border-amber-100";
                      } else if (item.title.includes('스포츠 음료')) {
                        Icon = Droplet;
                        iconColor = "text-blue-500";
                        bgColor = "bg-blue-50/50";
                        borderColor = "border-blue-100";
                      } else if (item.title.includes('전해질')) {
                        Icon = Pill;
                        iconColor = "text-purple-500";
                        bgColor = "bg-purple-50/50";
                        borderColor = "border-purple-100";
                      }

                      return (
                        <div key={idx} className={`${bgColor} rounded-xl p-3 border ${borderColor} flex gap-3`}>
                          <div className={`mt-0.5 ${iconColor}`}>
                            <Icon size={18} />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-slate-900 mb-1">{item.title}</h4>
                            <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{item.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4 pt-2">
                  <h3 className="text-sm font-bold flex items-center gap-2 text-slate-800">
                    <Timer size={16} className="text-rose-500" />
                    섭취 스케줄
                  </h3>
                  {NUTRITION_GUIDE[nutritionTab].steps.map((step, idx) => (
                    <div key={idx} className="relative pl-6">
                      {idx !== NUTRITION_GUIDE[nutritionTab].steps.length - 1 && (
                        <div className="absolute left-[7px] top-4 bottom-[-16px] w-0.5 bg-orange-100"></div>
                      )}
                      <div className="absolute left-0 top-1.5 w-3.5 h-3.5 rounded-full border-2 border-orange-500 bg-white z-10"></div>
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-orange-600 uppercase">{step.time}</span>
                        <p className="text-xs text-slate-700 leading-relaxed">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          </div>
        ) : activeMainTab === 'supplements' ? (
          /* Supplements & Nutrition Guide */
          <section className="space-y-4">
            <div className="flex bg-white rounded-2xl p-1 shadow-sm border border-slate-100 gap-1 text-xs font-bold">
              <button 
                onClick={() => setNutritionSubCategory('diy')}
                className={`flex-1 py-2.5 px-2 rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5 ${
                  nutritionSubCategory === 'diy' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Zap size={15} className="shrink-0" />
                <span className="truncate">DIY 음료 제조법</span>
              </button>
              <button 
                onClick={() => setNutritionSubCategory('guide')}
                className={`flex-1 py-2.5 px-2 rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5 ${
                  nutritionSubCategory === 'guide' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Pill size={15} className="shrink-0" />
                <span className="truncate">영양 & 보충제 가이드</span>
              </button>
            </div>

            {/* Category 1: DIY 에너지 및 전해질 음료 제조법 */}
            {nutritionSubCategory === 'diy' && (
              <div className="space-y-2">
                <h3 className="text-sm font-extrabold text-slate-800 px-1 flex items-center gap-2">
                  <Zap size={16} className="text-indigo-600" />
                  DIY 에너지 및 전해질 음료 제조법
                </h3>
                <RocketFuelCalculator />
              </div>
            )}
            
            {/* Category 2: 영양 & 보충제 가이드 */}
            {nutritionSubCategory === 'guide' && (
              <div className="space-y-3">
                <h3 className="text-sm font-extrabold text-slate-800 px-1 flex items-center gap-2 pt-2">
                  <Pill size={16} className="text-purple-600" />
                  영양 & 보충제 가이드
                </h3>

                <div className="space-y-3">
                  {/* 1. 퍼포먼스 향상 및 피로 지연 */}
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <button 
                      onClick={() => toggleSupplement('perf')}
                      className="w-full p-5 flex items-center justify-between text-left focus:outline-none hover:bg-slate-50 transition-colors"
                    >
                      <h3 className="text-sm font-bold flex items-center gap-2 text-slate-800">
                        <Zap size={16} className="text-amber-500" />
                        1. 퍼포먼스 향상 및 피로 지연 (운동 전/중)
                      </h3>
                      {expandedSupplements.includes('perf') ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
                    </button>
                    
                    <AnimatePresence>
                      {expandedSupplements.includes('perf') && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5 space-y-4 border-t border-slate-50 pt-4">
                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                              <h4 className="text-sm font-bold text-slate-900 mb-2">① 베타알라닌 (Beta-Alanine)</h4>
                              <ul className="space-y-2 text-xs text-slate-600">
                                <li><span className="font-bold text-slate-700">효과:</span> 근육 내 젖산 생성을 지연시켜 피로를 늦춥니다. 사이클에서 목표 파워(FTP)를 더 오래 유지하게 돕고, 고강도 웨이트 시 반복 횟수를 늘려줍니다.</li>
                                <li><span className="font-bold text-slate-700">적정 용량:</span> 하루 3~5g</li>
                                <li><span className="font-bold text-slate-700">섭취 타이밍:</span> 매일 식후 꾸준히 섭취 (운동 직전에 먹어도 되나, 체내에 누적되어야 효과가 발휘됨)</li>
                                <li><span className="font-bold text-slate-700">섭취 방법:</span> 물이나 음료에 타서 섭취. 한 번에 많이 먹으면 피부가 따끔거리는 '감각 이상'이 올 수 있으므로, 하루 2~3회로 나누어 드시는 것을 추천합니다.</li>
                              </ul>
                            </div>
                            
                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                              <h4 className="text-sm font-bold text-slate-900 mb-2">② L-아르기닌 (L-Arginine) 또는 시트룰린 (Citrulline)</h4>
                              <ul className="space-y-2 text-xs text-slate-600">
                                <li><span className="font-bold text-slate-700">효과:</span> 혈관을 확장해 근육으로 가는 산소와 영양소 공급을 원활하게 합니다. 웨이트 시 강한 펌핑감을 주고, 장거리 러닝이나 라이딩 시 산소 전달력을 높여줍니다.</li>
                                <li><span className="font-bold text-slate-700">적정 용량:</span> 아르기닌 3~5g 또는 시트룰린 3~8g</li>
                                <li><span className="font-bold text-slate-700">섭취 타이밍:</span> 운동 30분~1시간 전</li>
                                <li><span className="font-bold text-slate-700">섭취 방법:</span> 공복에 물과 함께 섭취해야 흡수율이 가장 좋습니다.</li>
                              </ul>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* 2. 근력 증가 및 파워 향상 */}
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <button 
                      onClick={() => toggleSupplement('strength')}
                      className="w-full p-5 flex items-center justify-between text-left focus:outline-none hover:bg-slate-50 transition-colors"
                    >
                      <h3 className="text-sm font-bold flex items-center gap-2 text-slate-800">
                        <Dumbbell size={16} className="text-blue-500" />
                        2. 근력 증가 및 파워 향상 (운동 전/후)
                      </h3>
                      {expandedSupplements.includes('strength') ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
                    </button>
                    
                    <AnimatePresence>
                      {expandedSupplements.includes('strength') && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5 space-y-4 border-t border-slate-50 pt-4">
                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                              <h4 className="text-sm font-bold text-slate-900 mb-2">③ 크레아틴 모노하이드레이트 (Creatine Monohydrate)</h4>
                              <ul className="space-y-2 text-xs text-slate-600">
                                <li><span className="font-bold text-slate-700">효과:</span> 근육 내 에너지(ATP) 생성을 돕습니다. 웨이트 트레이닝 시 폭발적인 힘을 내게 하고, 사이클의 단거리 스프린트나 강한 업힐에서 유용합니다.</li>
                                <li><span className="font-bold text-slate-700">적정 용량:</span> 하루 3~5g</li>
                                <li><span className="font-bold text-slate-700">섭취 타이밍:</span> 매일 같은 시간 (운동 후 섭취가 약간 더 효율적이라는 연구가 많음)</li>
                                <li><span className="font-bold text-slate-700">섭취 방법:</span> 단백질이나 탄수화물 음료와 함께 먹을 때 인슐린 분비로 인해 근육 내 흡수율이 극대화됩니다.</li>
                              </ul>
                              <div className="mt-3 p-3 bg-rose-50 border border-rose-100 rounded-lg text-xs text-rose-700 flex items-start gap-2">
                                <Info size={14} className="shrink-0 mt-0.5" />
                                <p><strong>주의사항:</strong> 수분을 근육에 머금게 하는 성질이 있어 체중이 1~2kg 정도 늘어날 수 있습니다. 장거리 러닝 시 체중 증가가 부담스럽다면, 비시즌 근력 강화 기간에 집중적으로 활용하는 전략도 좋습니다.</p>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* 3. 근손실 방지 및 빠른 회복 */}
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <button 
                      onClick={() => toggleSupplement('recovery')}
                      className="w-full p-5 flex items-center justify-between text-left focus:outline-none hover:bg-slate-50 transition-colors"
                    >
                      <h3 className="text-sm font-bold flex items-center gap-2 text-slate-800">
                        <Heart size={16} className="text-rose-500" />
                        3. 근손실 방지 및 빠른 회복 (운동 중/후)
                      </h3>
                      {expandedSupplements.includes('recovery') ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
                    </button>
                    
                    <AnimatePresence>
                      {expandedSupplements.includes('recovery') && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5 space-y-4 border-t border-slate-50 pt-4">
                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                              <h4 className="text-sm font-bold text-slate-900 mb-2">④ BCAA 또는 EAA (필수 아미노산)</h4>
                              <ul className="space-y-2 text-xs text-slate-600">
                                <li><span className="font-bold text-slate-700">효과:</span> 하프 코스 훈련처럼 장시간 달리고 페달을 밟을 때 근육이 분해되어 에너지로 쓰이는 것(근손실)을 막아줍니다.</li>
                                <li><span className="font-bold text-slate-700">적정 용량:</span> 1회 5~10g</li>
                                <li><span className="font-bold text-slate-700">섭취 타이밍:</span> 운동 중, 또는 운동 직전/직후</li>
                                <li><span className="font-bold text-slate-700">섭취 방법:</span> 사이클 물통에 맹물 대신 타서 주행 중 틈틈이 마시면 갈증 해소와 근육 보호를 동시에 할 수 있습니다.</li>
                              </ul>
                            </div>
                            
                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                              <h4 className="text-sm font-bold text-slate-900 mb-2">⑤ 유청 단백질 (Whey Protein - WPI/WPC)</h4>
                              <ul className="space-y-2 text-xs text-slate-600">
                                <li><span className="font-bold text-slate-700">효과:</span> 웨이트 트레이닝이나 강도 높은 인터벌 훈련 후 찢어진 근섬유를 빠르게 회복시키고 성장시킵니다.</li>
                                <li><span className="font-bold text-slate-700">적정 용량:</span> 1회 20~30g (순수 단백질량 기준)</li>
                                <li><span className="font-bold text-slate-700">섭취 타이밍:</span> 운동 종료 후 30분 이내</li>
                                <li><span className="font-bold text-slate-700">섭취 방법:</span> 물이나 우유에 타서 섭취. 유당불내증(우유 소화 불량)이 없다면 가성비가 좋은 WPC를, 소화가 잘 안 된다면 유당을 제거한 WPI 제품을 선택하시면 됩니다.</li>
                              </ul>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* 보충제 제형 선택 가이드 */}
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <button 
                      onClick={() => toggleSupplement('form')}
                      className="w-full p-5 flex items-center justify-between text-left focus:outline-none hover:bg-slate-50 transition-colors"
                    >
                      <h3 className="text-sm font-bold flex items-center gap-2 text-slate-800">
                        <Info size={16} className="text-indigo-500" />
                        보충제 제형 선택 가이드
                      </h3>
                      {expandedSupplements.includes('form') ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
                    </button>
                    
                    <AnimatePresence>
                      {expandedSupplements.includes('form') && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5 border-t border-slate-50 pt-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="bg-indigo-50/50 rounded-xl p-4 border border-indigo-100">
                                <h4 className="text-xs font-bold text-indigo-900 mb-2 flex items-center gap-1"><Droplet size={14} /> 가루형(Powder) 추천</h4>
                                <p className="text-xs text-indigo-700 mb-2 font-medium">BCAA(또는 EAA), 유청 단백질, 크레아틴, 베타알라닌</p>
                                <p className="text-[11px] text-slate-600 leading-relaxed">체내 흡수가 가장 빠르고, 운동 중 수분 보충을 위해 물통에 타서 마시기 좋습니다. 단백질과 크레아틴은 섭취 용량(10~30g)이 커서 알약으로 먹기에는 무리가 있습니다.</p>
                              </div>
                              
                              <div className="bg-purple-50/50 rounded-xl p-4 border border-purple-100">
                                <h4 className="text-xs font-bold text-purple-900 mb-2 flex items-center gap-1"><Pill size={14} /> 알약/캡슐형(Pill/Capsule) 추천</h4>
                                <p className="text-xs text-purple-700 mb-2 font-medium">아르기닌(시트룰린), 전해질, 오메가3/항염증 영양제</p>
                                <p className="text-[11px] text-slate-600 leading-relaxed">아르기닌은 가루로 먹을 경우 특유의 비린 맛이 강해 알약 형태가 섭취하기 훨씬 편합니다. 전해질이나 보조 영양제는 휴대성과 정확한 용량 조절을 위해 캡슐형이 유리합니다.</p>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* 상황별 보충제 스택 추천 */}
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <button 
                      onClick={() => toggleSupplement('stack')}
                      className="w-full p-5 flex items-center justify-between text-left focus:outline-none hover:bg-slate-50 transition-colors"
                    >
                      <h3 className="text-sm font-bold flex items-center gap-2 text-slate-800">
                        <Flame size={16} className="text-orange-500" />
                        상황별 보충제 스택 추천
                      </h3>
                      {expandedSupplements.includes('stack') ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
                    </button>
                    
                    <AnimatePresence>
                      {expandedSupplements.includes('stack') && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5 space-y-4 border-t border-slate-50 pt-4">
                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                              <h4 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
                                <Bike size={16} className="text-green-600" />
                                스택 1. 복합 지구력 훈련일 (사이클/러닝)
                              </h4>
                              <p className="text-[11px] text-slate-500 mb-3">장시간 에너지를 태우고 관절의 타격을 방어하는 데 집중하는 스택입니다.</p>
                              
                              <div className="space-y-3">
                                <div className="bg-white p-3 rounded-lg border border-slate-100">
                                  <span className="text-[10px] font-bold text-indigo-600 uppercase mb-1 block">운동 30분 전</span>
                                  <p className="text-xs font-bold text-slate-800 mb-1">아르기닌(알약) + 베타알라닌(가루)</p>
                                  <p className="text-[11px] text-slate-600">혈관을 확장해 산소 공급을 늘리고, 젖산 생성을 늦춰 초반부터 쾌적한 페이스를 만들어줍니다. 베타알라닌은 소량의 물에 타서 드시면 됩니다.</p>
                                </div>
                                <div className="bg-white p-3 rounded-lg border border-slate-100">
                                  <span className="text-[10px] font-bold text-indigo-600 uppercase mb-1 block">운동 중</span>
                                  <p className="text-xs font-bold text-slate-800 mb-1">BCAA(가루) + 스포츠 음료 분말</p>
                                  <p className="text-[11px] text-slate-600">사이클 훈련 시 FTP 210W 수준의 파워를 장시간 꾸준히 밀어주거나, 강도 높은 러닝을 이어갈 때 물통에 타서 수시로 마십니다. 근육 분해를 막고 에너지를 지속적으로 공급합니다.</p>
                                </div>
                                <div className="bg-white p-3 rounded-lg border border-slate-100">
                                  <span className="text-[10px] font-bold text-indigo-600 uppercase mb-1 block">운동 직후</span>
                                  <p className="text-xs font-bold text-slate-800 mb-1">유청 단백질(가루) + 오메가3(알약) 또는 타트체리</p>
                                  <p className="text-[11px] text-slate-600">단백질로 근육을 즉각 회복시킵니다. 특히 10km 이상 러닝을 한 뒤 장경인대(IT Band)나 무릎 바깥쪽 주변으로 뻐근함이 올라오기 쉬우므로, 체내 염증 수치를 낮춰주는 고함량 오메가3나 타트체리 농축 캡슐을 단백질과 함께 섭취해 관절과 인대의 빠른 회복을 돕는 것이 좋습니다.</p>
                                </div>
                              </div>
                            </div>

                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                              <h4 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
                                <Dumbbell size={16} className="text-blue-600" />
                                스택 2. 근력 및 고강도 인터벌 훈련일
                              </h4>
                              <p className="text-[11px] text-slate-500 mb-3">폭발적인 힘(파워)을 내고 근육을 합성하는 데 집중하는 스택입니다.</p>
                              
                              <div className="space-y-3">
                                <div className="bg-white p-3 rounded-lg border border-slate-100">
                                  <span className="text-[10px] font-bold text-indigo-600 uppercase mb-1 block">운동 30분 전</span>
                                  <p className="text-xs font-bold text-slate-800 mb-1">아르기닌(알약) + 크레아틴(가루)</p>
                                  <p className="text-[11px] text-slate-600">강한 펌핑감을 끌어내고, 근육 내 ATP(에너지)를 꽉 채워 평소보다 더 무거운 무게를 들거나 더 강한 스프린트를 칠 수 있게 만듭니다. 크레아틴 3~5g을 아르기닌 알약을 삼킬 때 물에 타서 함께 드세요.</p>
                                </div>
                                <div className="bg-white p-3 rounded-lg border border-slate-100">
                                  <span className="text-[10px] font-bold text-indigo-600 uppercase mb-1 block">운동 중</span>
                                  <p className="text-xs font-bold text-slate-800 mb-1">맹물 또는 연하게 타 놓은 BCAA(가루)</p>
                                  <p className="text-[11px] text-slate-600">웨이트 트레이닝 중에는 굳이 스포츠 음료(탄수화물)까지 필요하지 않습니다. 갈증 해소 위주로 수분을 섭취합니다.</p>
                                </div>
                                <div className="bg-white p-3 rounded-lg border border-slate-100">
                                  <span className="text-[10px] font-bold text-indigo-600 uppercase mb-1 block">운동 직후</span>
                                  <p className="text-xs font-bold text-slate-800 mb-1">유청 단백질(가루) + (필요시 크레아틴)</p>
                                  <p className="text-[11px] text-slate-600">찢어진 근섬유에 빠르게 단백질을 꽂아줍니다. 운동 전에 크레아틴을 깜빡했다면 이때 단백질 쉐이크에 같이 섞어 마셔도 흡수율이 아주 좋습니다.</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            )}
          </section>
        ) : activeMainTab === 'pace' ? (
          <PaceCalculator />
        ) : null}
          </div>
        </div>

        {/* Info Footer */}
        <footer className="pt-8 pb-8 text-center space-y-2">
          <div className="inline-flex items-center gap-2 bg-slate-200/60 px-3 py-1.5 rounded-full text-[10px] font-medium text-slate-600">
            <Info size={12} />
            전환 훈련(Brick)이 실전 퍼포먼스의 핵심입니다.
          </div>
          <p className="text-[10px] text-slate-400">© 2026 Triathlon Manager. All rights reserved.</p>
        </footer>
      </main>
    </div>
  );
}
