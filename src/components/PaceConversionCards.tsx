import React, { useState } from 'react';
import { Gauge, Repeat, ArrowLeftRight, Footprints } from 'lucide-react';

const TREADMILL_INT_SPEEDS = Array.from({ length: 25 }, (_, i) => i + 1);
const TREADMILL_HALF_SPEEDS = Array.from({ length: 49 }, (_, i) => 1 + i * 0.5);

const QUICK_TRACK_PACES = [
  { min: 3, sec: 30 },
  { min: 3, sec: 45 },
  { min: 4, sec: 0 },
  { min: 4, sec: 15 },
  { min: 4, sec: 30 },
  { min: 4, sec: 45 },
  { min: 5, sec: 0 },
  { min: 5, sec: 15 },
  { min: 5, sec: 30 },
  { min: 6, sec: 0 },
];

function formatSpeedToPace(speedKmh: number): string {
  const totalSeconds = Math.round(3600 / speedKmh);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}'${String(secs).padStart(2, '0')}"`;
}

function formatSecondsClean(sec: number): string {
  const rounded = Math.round(sec * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function formatSecToMinSec(totalSec: number): string {
  const rounded = Math.round(totalSec);
  const m = Math.floor(rounded / 60);
  const s = rounded % 60;
  return `${m}분 ${String(s).padStart(2, '0')}초`;
}

export const PaceConversionCards: React.FC = () => {
  // Treadmill table range & step toggles (default: practical 8~20 km/h integer steps)
  const [showFullRange, setShowFullRange] = useState(false);
  const [showHalfSteps, setShowHalfSteps] = useState(false);

  // 400m Track <-> 1km Pace bidirectional converter state (default: 108s <-> 4'30"/km)
  const [track400Sec, setTrack400Sec] = useState<string>('108');
  const [paceMin, setPaceMin] = useState<string>('4');
  const [paceSec, setPaceSec] = useState<string>('30');

  // 400m seconds changed -> calculate 1km pace (sec * 2.5)
  const handleTrack400Change = (raw: string) => {
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    const normalized =
      parts.length > 1
        ? `${parts[0]}.${parts.slice(1).join('').slice(0, 1)}`
        : cleaned;
    setTrack400Sec(normalized);

    if (normalized === '' || normalized === '.') {
      setPaceMin('');
      setPaceSec('');
      return;
    }

    const sec400 = parseFloat(normalized);
    if (!Number.isFinite(sec400) || sec400 <= 0) {
      setPaceMin('');
      setPaceSec('');
      return;
    }

    const totalSecPerKm = Math.round(sec400 * 2.5);
    const m = Math.floor(totalSecPerKm / 60);
    const s = totalSecPerKm % 60;
    setPaceMin(String(m));
    setPaceSec(String(s).padStart(2, '0'));
  };

  // 1km pace (min/sec) changed -> calculate 400m seconds ((m*60 + s) * 0.4)
  const syncPaceTo400 = (nextMinStr: string, nextSecStr: string) => {
    if (nextMinStr === '' && nextSecStr === '') {
      setTrack400Sec('');
      return;
    }
    const m = parseInt(nextMinStr, 10) || 0;
    const s = parseInt(nextSecStr, 10) || 0;
    const totalSecPerKm = m * 60 + s;
    if (totalSecPerKm <= 0) {
      setTrack400Sec('');
      return;
    }
    const sec400 = totalSecPerKm * 0.4;
    setTrack400Sec(formatSecondsClean(sec400));
  };

  const handlePaceMinChange = (raw: string) => {
    const cleaned = raw.replace(/\D/g, '').slice(0, 2);
    setPaceMin(cleaned);
    syncPaceTo400(cleaned, paceSec);
  };

  const handlePaceSecChange = (raw: string) => {
    const cleaned = raw.replace(/\D/g, '').slice(0, 2);
    const clamped =
      cleaned !== '' && parseInt(cleaned, 10) > 59 ? '59' : cleaned;
    setPaceSec(clamped);
    syncPaceTo400(paceMin, clamped);
  };

  const applyQuickPace = (m: number, s: number) => {
    const minStr = String(m);
    const secStr = String(s).padStart(2, '0');
    setPaceMin(minStr);
    setPaceSec(secStr);
    syncPaceTo400(minStr, secStr);
  };

  const parsed400 = parseFloat(track400Sec);
  const hasValidTrack = Number.isFinite(parsed400) && parsed400 > 0;
  const split200Sec = hasValidTrack ? parsed400 / 2 : 0;
  const split800Sec = hasValidTrack ? parsed400 * 2 : 0;
  const totalKmSec = hasValidTrack ? parsed400 * 2.5 : 0;
  const speedKmh = totalKmSec > 0 ? 3600 / totalKmSec : 0;

  const baseSpeeds = showHalfSteps
    ? TREADMILL_HALF_SPEEDS
    : TREADMILL_INT_SPEEDS;
  const treadmillSpeeds = showFullRange
    ? baseSpeeds
    : baseSpeeds.filter((s) => s >= 8 && s <= 20);

  return (
    <div className="space-y-6">
      {/* 1. 트레드밀 환산표 카드 */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between px-1 gap-2">
          <h2 className="text-sm font-bold flex items-center gap-2 text-slate-800 whitespace-nowrap">
            <Gauge size={16} className="text-indigo-600 shrink-0" />
            트레드밀 환산표
          </h2>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setShowFullRange((prev) => !prev)}
              className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold transition-colors whitespace-nowrap ${
                showFullRange
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
              }`}
            >
              {showFullRange ? '실전 구간만 보기' : '전체(1~25 km/h) 보기'}
            </button>
            <div className="flex bg-white p-0.5 rounded-xl border border-slate-200 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setShowHalfSteps(false)}
                className={`px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap ${
                  !showHalfSteps
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                정수
              </button>
              <button
                type="button"
                onClick={() => setShowHalfSteps(true)}
                className={`px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap ${
                  showHalfSteps
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                0.5 단위
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>트레드밀 속도(km/h) → 1km 페이스 환산</span>
            <span className="font-mono text-indigo-600 font-bold whitespace-nowrap">
              {showFullRange ? '1 ~ 25 km/h' : '8 ~ 20 km/h (실전 구간)'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
            {treadmillSpeeds.map((speed) => {
              const isCommonRunZone = speed >= 10 && speed <= 16;
              return (
                <div
                  key={speed}
                  className={`rounded-xl px-3 py-2 border flex items-center justify-between gap-1 transition-colors ${
                    isCommonRunZone
                      ? 'bg-indigo-50/40 border-indigo-100'
                      : 'bg-slate-50/70 border-slate-100'
                  }`}
                >
                  <span className="text-xs font-bold font-mono text-slate-700 whitespace-nowrap">
                    {Number.isInteger(speed) ? speed : speed.toFixed(1)}
                    <span className="text-[10px] font-sans font-semibold text-slate-400 ml-0.5">
                      km/h
                    </span>
                  </span>
                  <span
                    className={`text-xs sm:text-sm font-black font-mono whitespace-nowrap ${
                      isCommonRunZone ? 'text-indigo-700' : 'text-slate-900'
                    }`}
                  >
                    {formatSpeedToPace(speed)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. 400m 트랙 환산표 카드 */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold px-1 flex items-center gap-2 text-slate-800">
          <Repeat size={16} className="text-emerald-600 shrink-0" />
          400m 트랙 환산표
        </h2>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-5 space-y-5">
          {/* Bidirectional Converter */}
          <div className="space-y-2">
            <p className="text-[11px] text-slate-500">
              400m 랩 타임(초) 또는 1km 페이스 중 하나를 입력하면 반대쪽이 실시간으로 자동 계산됩니다.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-center">
              {/* 400m Seconds Input */}
              <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-3.5 space-y-2">
                <label
                  htmlFor="track-400m-seconds"
                  className="text-xs font-extrabold text-emerald-900 flex items-center justify-between"
                >
                  <span className="flex items-center gap-1.5">
                    <Footprints size={13} className="text-emerald-600" />
                    400m 기준 (1바퀴)
                  </span>
                  {hasValidTrack && parsed400 >= 60 && (
                    <span className="text-[10px] font-mono font-bold text-emerald-700 bg-white px-2 py-0.5 rounded-md border border-emerald-100">
                      {formatSecToMinSec(parsed400)}
                    </span>
                  )}
                </label>
                <div className="flex items-center gap-1.5 bg-white border border-emerald-200 focus-within:border-emerald-500 rounded-xl px-3 py-2 transition-colors">
                  <input
                    id="track-400m-seconds"
                    type="text"
                    inputMode="decimal"
                    value={track400Sec}
                    onChange={(e) => handleTrack400Change(e.target.value)}
                    placeholder="예: 108"
                    className="w-full min-w-0 text-right font-mono font-black text-base text-slate-900 outline-none"
                  />
                  <span className="text-xs font-bold text-slate-500 whitespace-nowrap shrink-0">
                    초 / 400m
                  </span>
                </div>
              </div>

              {/* Bidirectional Arrow Icon */}
              <div className="flex items-center justify-center">
                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center">
                  <ArrowLeftRight size={15} />
                </div>
              </div>

              {/* 1km Pace Input */}
              <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-3.5 space-y-2">
                <label className="text-xs font-extrabold text-indigo-900 flex items-center justify-between">
                  <span>1km 페이스</span>
                  {hasValidTrack && (
                    <span className="text-[10px] font-mono font-bold text-indigo-700 bg-white px-2 py-0.5 rounded-md border border-indigo-100">
                      {speedKmh.toFixed(1)} km/h
                    </span>
                  )}
                </label>
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center bg-white border border-indigo-200 focus-within:border-indigo-500 rounded-xl px-2.5 py-2 flex-1 min-w-0 transition-colors">
                    <input
                      type="text"
                      inputMode="numeric"
                      aria-label="1km 페이스 분"
                      maxLength={2}
                      value={paceMin}
                      onChange={(e) => handlePaceMinChange(e.target.value)}
                      placeholder="0"
                      className="w-full min-w-0 text-right font-mono font-black text-base text-slate-900 outline-none"
                    />
                    <span className="text-xs font-bold text-slate-500 ml-1 shrink-0">
                      분
                    </span>
                  </div>
                  <div className="flex items-center bg-white border border-indigo-200 focus-within:border-indigo-500 rounded-xl px-2.5 py-2 flex-1 min-w-0 transition-colors">
                    <input
                      type="text"
                      inputMode="numeric"
                      aria-label="1km 페이스 초"
                      maxLength={2}
                      value={paceSec}
                      onChange={(e) => handlePaceSecChange(e.target.value)}
                      placeholder="00"
                      className="w-full min-w-0 text-right font-mono font-black text-base text-slate-900 outline-none"
                    />
                    <span className="text-xs font-bold text-slate-500 ml-1 shrink-0">
                      초
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-500 whitespace-nowrap shrink-0">
                    / km
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Live Track Splits Summary */}
          {hasValidTrack && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50/80 rounded-xl p-3 border border-slate-100">
              <div className="bg-white rounded-lg p-2.5 border border-slate-100 text-center">
                <div className="text-[10px] font-bold text-slate-400">
                  200m (반 바퀴)
                </div>
                <div className="text-xs sm:text-sm font-black font-mono text-slate-800 mt-0.5">
                  {formatSecondsClean(split200Sec)}초
                </div>
              </div>
              <div className="bg-white rounded-lg p-2.5 border border-emerald-100 text-center">
                <div className="text-[10px] font-bold text-emerald-600">
                  400m (1바퀴)
                </div>
                <div className="text-xs sm:text-sm font-black font-mono text-emerald-700 mt-0.5">
                  {formatSecondsClean(parsed400)}초
                </div>
              </div>
              <div className="bg-white rounded-lg p-2.5 border border-slate-100 text-center">
                <div className="text-[10px] font-bold text-slate-400">
                  800m (2바퀴)
                </div>
                <div className="text-xs sm:text-sm font-black font-mono text-slate-800 mt-0.5">
                  {formatSecToMinSec(split800Sec)}
                </div>
              </div>
              <div className="bg-white rounded-lg p-2.5 border border-indigo-100 text-center">
                <div className="text-[10px] font-bold text-indigo-600">
                  트레드밀 환산
                </div>
                <div className="text-xs sm:text-sm font-black font-mono text-indigo-700 mt-0.5">
                  {speedKmh.toFixed(1)} km/h
                </div>
              </div>
            </div>
          )}

          {/* Quick Reference Table (Clickable to fill) */}
          <div className="space-y-2 pt-1 border-t border-slate-100">
            <div className="text-[11px] font-bold text-slate-500">
              주요 페이스 빠른 환산 (클릭하여 입력)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {QUICK_TRACK_PACES.map(({ min, sec }) => {
                const sec400 = (min * 60 + sec) * 0.4;
                const isSelected =
                  parseInt(paceMin, 10) === min &&
                  (parseInt(paceSec, 10) || 0) === sec;
                return (
                  <button
                    key={`${min}-${sec}`}
                    type="button"
                    onClick={() => applyQuickPace(min, sec)}
                    className={`rounded-xl px-2.5 py-2 border text-left transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                        : 'bg-slate-50/70 text-slate-700 border-slate-100 hover:border-indigo-300 hover:bg-indigo-50/40'
                    }`}
                  >
                    <span className="text-xs font-black font-mono">
                      {min}&apos;{String(sec).padStart(2, '0')}&quot;
                    </span>
                    <span
                      className={`text-[11px] font-mono font-bold ${
                        isSelected ? 'text-indigo-100' : 'text-emerald-700'
                      }`}
                    >
                      {formatSecondsClean(sec400)}초
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
