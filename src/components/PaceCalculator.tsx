import React, { useState, useEffect } from 'react';
import { Waves, Bike, Footprints, Timer, Calculator } from 'lucide-react';

export const PaceCalculator = () => {
  const [activeTab, setActiveTab] = useState<'swim' | 'cycle' | 'run'>('swim');

  const [distance, setDistance] = useState<string>('');
  const [manualDistance, setManualDistance] = useState<string>('');
  
  const [hours, setHours] = useState<string>('');
  const [minutes, setMinutes] = useState<string>('');
  const [seconds, setSeconds] = useState<string>('');
  
  const [paceMins, setPaceMins] = useState<string>('');
  const [paceSecs, setPaceSecs] = useState<string>('');
  const [speedVal, setSpeedVal] = useState<string>('');
  
  const [resultPace, setResultPace] = useState<string>('');
  const [resultTime, setResultTime] = useState<string>('');
  const [resultSpeed, setResultSpeed] = useState<string>('');

  useEffect(() => {
    setDistance('');
    setManualDistance('');
    setHours('');
    setMinutes('');
    setSeconds('');
    setPaceMins('');
    setPaceSecs('');
    setSpeedVal('');
    setResultPace('');
    setResultTime('');
    setResultSpeed('');
  }, [activeTab]);

  const handleCalculate = () => {
    let distNum = distance === 'manual' ? parseFloat(manualDistance) : parseFloat(distance);
    
    // For Run distances like 'half' and 'full'
    if (activeTab === 'run') {
      if (distance === 'half') distNum = 21.0975;
      if (distance === 'full') distNum = 42.195;
    }

    if (!distNum || isNaN(distNum)) {
      alert('거리를 선택하거나 입력해주세요.');
      return;
    }

    setResultPace('');
    setResultTime('');
    setResultSpeed('');

    const h = parseInt(hours) || 0;
    const m = parseInt(minutes) || 0;
    const s = parseInt(seconds) || 0;
    const totalSecondsTime = h * 3600 + m * 60 + s;

    if (activeTab === 'swim') {
      const pM = parseInt(paceMins) || 0;
      const pS = parseInt(paceSecs) || 0;
      const totalSecondsPace = pM * 60 + pS;
      const distMeters = distNum * 1000;
      
      if (totalSecondsTime > 0) {
        const paceSecsPer100m = totalSecondsTime / (distMeters / 100);
        const rm = Math.floor(paceSecsPer100m / 60);
        const rs = Math.floor(paceSecsPer100m % 60);
        setResultPace(`${rm}분 ${rs < 10 ? '0' : ''}${rs}초 / 100m`);
      } else if (totalSecondsPace > 0) {
        const calculatedTimeSecs = totalSecondsPace * (distMeters / 100);
        const rh = Math.floor(calculatedTimeSecs / 3600);
        const rm = Math.floor((calculatedTimeSecs % 3600) / 60);
        const rs = Math.floor(calculatedTimeSecs % 60);
        setResultTime(`${rh}시간 ${rm}분 ${rs}초`);
      } else {
        alert('목표 시간 또는 페이스를 입력해주세요.');
      }
    } else if (activeTab === 'cycle') {
      const speed = parseFloat(speedVal);
      if (totalSecondsTime > 0) {
        const hoursTime = totalSecondsTime / 3600;
        const calculatedSpeed = distNum / hoursTime;
        setResultSpeed(`${calculatedSpeed.toFixed(2)} km/h`);
      } else if (speed > 0) {
        const hoursTime = distNum / speed;
        const totalSecs = hoursTime * 3600;
        const rh = Math.floor(totalSecs / 3600);
        const rm = Math.floor((totalSecs % 3600) / 60);
        const rs = Math.floor(totalSecs % 60);
        setResultTime(`${rh}시간 ${rm}분 ${rs}초`);
      } else {
        alert('목표 시간 또는 시속을 입력해주세요.');
      }
    } else if (activeTab === 'run') {
      const pM = parseInt(paceMins) || 0;
      const pS = parseInt(paceSecs) || 0;
      const totalSecondsPace = pM * 60 + pS;
      
      if (totalSecondsTime > 0) {
        const paceSecsPerKm = totalSecondsTime / distNum;
        const rm = Math.floor(paceSecsPerKm / 60);
        const rs = Math.floor(paceSecsPerKm % 60);
        setResultPace(`${rm}분 ${rs < 10 ? '0' : ''}${rs}초 / 1km`);
        
        const speed = distNum / (totalSecondsTime / 3600);
        setResultSpeed(`${speed.toFixed(2)} km/h`);
      } else if (totalSecondsPace > 0) {
        const calculatedTimeSecs = totalSecondsPace * distNum;
        const rh = Math.floor(calculatedTimeSecs / 3600);
        const rm = Math.floor((calculatedTimeSecs % 3600) / 60);
        const rs = Math.floor(calculatedTimeSecs % 60);
        setResultTime(`${rh}시간 ${rm}분 ${rs}초`);
        
        const speed = distNum / (calculatedTimeSecs / 3600);
        setResultSpeed(`${speed.toFixed(2)} km/h`);
      } else {
        alert('목표 시간 또는 페이스를 입력해주세요.');
      }
    }
  };

  const activeColor = 
    activeTab === 'swim' ? 'blue' : 
    activeTab === 'cycle' ? 'amber' : 'emerald';

  const format2 = (v: string) => v.replace(/\D/g, '').slice(0, 2);

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-bold px-1 flex items-center gap-2 text-slate-800">
        <Timer size={16} className="text-indigo-500" />
        종목별 페이스 계산기
      </h2>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden p-4 space-y-6 flex flex-col">
        
        {/* Tabs */}
        <div className="flex bg-slate-50 p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab('swim')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${activeTab === 'swim' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Waves size={14} /> 수영
          </button>
          <button 
            onClick={() => setActiveTab('cycle')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${activeTab === 'cycle' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Bike size={14} /> 자전거
          </button>
          <button 
            onClick={() => setActiveTab('run')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${activeTab === 'run' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Footprints size={14} /> 달리기
          </button>
        </div>

        {/* Inputs */}
        <div className="space-y-4">
          
          {/* Distance */}
          <div className="space-y-2 flex flex-col">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1">거리</label>
            <div className="flex flex-wrap gap-2">
              {activeTab === 'swim' && (
                <>
                  <button onClick={() => setDistance('1.5')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border ${distance === '1.5' ? `bg-${activeColor}-50 border-${activeColor}-200 text-${activeColor}-700` : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>1.5km</button>
                  <button onClick={() => setDistance('1.9')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border ${distance === '1.9' ? `bg-${activeColor}-50 border-${activeColor}-200 text-${activeColor}-700` : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>1.9km</button>
                  <button onClick={() => setDistance('3.8')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border ${distance === '3.8' ? `bg-${activeColor}-50 border-${activeColor}-200 text-${activeColor}-700` : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>3.8km</button>
                </>
              )}
              {activeTab === 'cycle' && (
                <>
                  <button onClick={() => setDistance('40')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border ${distance === '40' ? `bg-${activeColor}-50 border-${activeColor}-200 text-${activeColor}-700` : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>40km</button>
                  <button onClick={() => setDistance('90')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border ${distance === '90' ? `bg-${activeColor}-50 border-${activeColor}-200 text-${activeColor}-700` : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>90km</button>
                  <button onClick={() => setDistance('180')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border ${distance === '180' ? `bg-${activeColor}-50 border-${activeColor}-200 text-${activeColor}-700` : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>180km</button>
                </>
              )}
              {activeTab === 'run' && (
                <>
                  <button onClick={() => setDistance('5')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border ${distance === '5' ? `bg-${activeColor}-50 border-${activeColor}-200 text-${activeColor}-700` : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>5km</button>
                  <button onClick={() => setDistance('10')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border ${distance === '10' ? `bg-${activeColor}-50 border-${activeColor}-200 text-${activeColor}-700` : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>10km</button>
                  <button onClick={() => setDistance('half')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border ${distance === 'half' ? `bg-${activeColor}-50 border-${activeColor}-200 text-${activeColor}-700` : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>하프</button>
                  <button onClick={() => setDistance('full')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border ${distance === 'full' ? `bg-${activeColor}-50 border-${activeColor}-200 text-${activeColor}-700` : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>풀코스</button>
                </>
              )}
              <div className={`flex items-center border rounded-lg overflow-hidden ${distance === 'manual' ? `border-${activeColor}-400 ring-1 ring-${activeColor}-400` : 'border-slate-200'}`}>
                <input 
                  type="number"
                  placeholder="수동입력"
                  value={manualDistance}
                  onChange={(e) => {
                    setDistance('manual');
                    setManualDistance(e.target.value);
                  }}
                  onFocus={() => setDistance('manual')}
                  className="w-20 px-3 py-1.5 text-xs outline-none"
                />
                <span className="px-2 text-xs text-slate-500 bg-slate-50 border-l border-slate-200 py-1.5">km</span>
              </div>
            </div>
          </div>

          <p className="text-[10px] text-slate-400 pl-1">- 목표 시간이나 페이스 중 하나를 입력하세요.</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Target Time */}
            <div className={`p-3 rounded-xl border ${resultTime ? `bg-${activeColor}-50 border-${activeColor}-200` : 'bg-slate-50 border-slate-100'} space-y-2 flex flex-col`}>
              <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                목표 시간
                {resultTime && <span className={`text-[10px] text-${activeColor}-600 bg-${activeColor}-100 px-1.5 rounded`}>산출됨</span>}
              </label>
              {resultTime ? (
                <div className={`text-sm font-bold text-${activeColor}-700 py-1`}>{resultTime}</div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center bg-white border border-slate-200 rounded px-1.5 py-1 flex-1 min-w-0">
                    <input type="text" maxLength={2} value={hours} onChange={e => setHours(format2(e.target.value))} className="w-full min-w-0 text-center text-sm outline-none" placeholder="00" />
                    <span className="text-[10px] sm:text-xs text-slate-500 ml-0.5 whitespace-nowrap">시간</span>
                  </div>
                  <div className="flex items-center bg-white border border-slate-200 rounded px-1.5 py-1 flex-1 min-w-0">
                    <input type="text" maxLength={2} value={minutes} onChange={e => setMinutes(format2(e.target.value))} className="w-full min-w-0 text-center text-sm outline-none" placeholder="00" />
                    <span className="text-[10px] sm:text-xs text-slate-500 ml-0.5 whitespace-nowrap">분</span>
                  </div>
                  <div className="flex items-center bg-white border border-slate-200 rounded px-1.5 py-1 flex-1 min-w-0">
                    <input type="text" maxLength={2} value={seconds} onChange={e => setSeconds(format2(e.target.value))} className="w-full min-w-0 text-center text-sm outline-none" placeholder="00" />
                    <span className="text-[10px] sm:text-xs text-slate-500 ml-0.5 whitespace-nowrap">초</span>
                  </div>
                </div>
              )}
            </div>

            {/* Pace */}
            <div className={`p-3 rounded-xl border ${(resultPace || resultSpeed) ? `bg-${activeColor}-50 border-${activeColor}-200` : 'bg-slate-50 border-slate-100'} space-y-2 flex flex-col`}>
              <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                {activeTab === 'cycle' ? '시속 (Pace)' : '페이스'}
                {(resultPace || resultSpeed) && <span className={`text-[10px] text-${activeColor}-600 bg-${activeColor}-100 px-1.5 rounded`}>산출됨</span>}
              </label>
              
              {resultPace || resultSpeed ? (
                <div className="space-y-1">
                  {resultPace && <div className={`text-sm font-bold text-${activeColor}-700 py-0.5`}>{resultPace}</div>}
                  {resultSpeed && <div className={`text-sm font-bold text-${activeColor}-700 py-0.5`}>{resultSpeed}</div>}
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {activeTab !== 'cycle' && (
                    <div className="flex items-center gap-1.5">
                      <div className="flex items-center bg-white border border-slate-200 rounded px-1.5 py-1 flex-1 min-w-0">
                        <input type="text" maxLength={2} value={paceMins} onChange={e => setPaceMins(format2(e.target.value))} className="w-full min-w-0 text-center text-sm outline-none" placeholder="00" />
                        <span className="text-[10px] sm:text-xs text-slate-500 ml-0.5 whitespace-nowrap">분</span>
                      </div>
                      <div className="flex items-center bg-white border border-slate-200 rounded px-1.5 py-1 flex-1 min-w-0">
                        <input type="text" maxLength={2} value={paceSecs} onChange={e => setPaceSecs(format2(e.target.value))} className="w-full min-w-0 text-center text-sm outline-none" placeholder="00" />
                        <span className="text-[10px] sm:text-xs text-slate-500 ml-0.5 whitespace-nowrap">초</span>
                      </div>
                      <span className="text-[10px] sm:text-xs font-bold text-slate-500 whitespace-nowrap shrink-0">/ {activeTab === 'swim' ? '100m' : '1km'}</span>
                    </div>
                  )}

                  {activeTab === 'cycle' && (
                    <div className="flex items-center gap-1.5">
                      <div className="flex items-center bg-white border border-slate-200 rounded px-1.5 py-1 w-1/2 min-w-0">
                        <input type="number" value={speedVal} onChange={e => setSpeedVal(e.target.value)} className="w-full min-w-0 text-center text-sm outline-none" placeholder="0.0" />
                        <span className="text-[10px] sm:text-xs text-slate-500 ml-0.5 whitespace-nowrap">km/h</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <button 
            onClick={handleCalculate}
            className={`w-full py-3 rounded-xl bg-slate-800 text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-900 transition-colors mt-2`}
          >
            <Calculator size={16} /> 계산하기
          </button>
          
          {(resultPace || resultTime || resultSpeed) && (
             <button 
                onClick={() => {
                   setResultPace(''); setResultTime(''); setResultSpeed('');
                   setHours(''); setMinutes(''); setSeconds('');
                   setPaceMins(''); setPaceSecs(''); setSpeedVal('');
                }}
                className="w-full text-xs text-slate-500 text-center hover:text-slate-800 mt-2 font-bold"
             >
                다시 입력하기
             </button>
          )}
        </div>
      </div>
    </section>
  );
};
