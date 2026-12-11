import React, { useRef, useState, useEffect } from 'react';
import {
  X,
  Download,
  Upload,
  Database,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Smartphone,
  Share,
} from 'lucide-react';
import type { PWAInstallState } from '../hooks/usePWAInstall';

interface BackupRestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  pwaInstall?: PWAInstallState;
}

export const BackupRestoreModal: React.FC<BackupRestoreModalProps> = ({
  isOpen,
  onClose,
  pwaInstall,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setStatus(null);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleExport = () => {
    try {
      const storageDump: Record<string, string> = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key !== null) {
          const val = localStorage.getItem(key);
          if (val !== null) {
            storageDump[key] = val;
          }
        }
      }

      const payload = {
        app: 'triathlon-manager',
        version: 1,
        exportedAt: new Date().toISOString(),
        data: storageDump,
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const dateStr = new Date().toISOString().slice(0, 10);
      const a = document.createElement('a');
      a.href = url;
      a.download = `triathlon-manager-backup-${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setStatus({
        type: 'success',
        message: `총 ${Object.keys(storageDump).length}개 항목을 JSON 파일로 백업했습니다.`,
      });
    } catch {
      setStatus({
        type: 'error',
        message: '백업 파일 생성 중 오류가 발생했습니다.',
      });
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const rawText = typeof reader.result === 'string' ? reader.result : '';
        const parsed = JSON.parse(rawText);

        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error('Invalid JSON structure');
        }

        // Support both wrapped { data: { ... } } format and flat key-value JSON
        const entriesObj: Record<string, unknown> =
          parsed.data &&
          typeof parsed.data === 'object' &&
          !Array.isArray(parsed.data)
            ? (parsed.data as Record<string, unknown>)
            : (parsed as Record<string, unknown>);

        const keys = Object.keys(entriesObj);
        if (keys.length === 0) {
          throw new Error('Empty backup');
        }

        let restoredCount = 0;
        for (const key of keys) {
          const val = entriesObj[key];
          if (typeof val === 'string') {
            localStorage.setItem(key, val);
            restoredCount++;
          } else if (val !== undefined && val !== null) {
            localStorage.setItem(key, JSON.stringify(val));
            restoredCount++;
          }
        }

        if (restoredCount === 0) {
          throw new Error('No valid items');
        }

        setStatus({
          type: 'success',
          message: `${restoredCount}개 데이터를 복원했습니다. 잠시 후 화면을 새로고침합니다...`,
        });

        window.setTimeout(() => {
          window.location.reload();
        }, 900);
      } catch {
        setStatus({
          type: 'error',
          message: '유효한 백업 JSON 파일이 아닙니다. 파일 형식을 확인해 주세요.',
        });
      } finally {
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    };

    reader.onerror = () => {
      setStatus({
        type: 'error',
        message: '파일을 읽는 중 오류가 발생했습니다.',
      });
    };

    reader.readAsText(file);
  };

  const savedKeysCount = (() => {
    try {
      return localStorage.length;
    } catch {
      return 0;
    }
  })();

  const showInstallAction = !!pwaInstall && pwaInstall.isInstallable;
  const showIOSGuide =
    !!pwaInstall && !pwaInstall.isInstalled && !pwaInstall.isInstallable && pwaInstall.isIOS;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
              <Database size={18} />
            </div>
            <div>
              <h2
                id="backup-modal-title"
                className="text-sm font-extrabold text-slate-900"
              >
                데이터 백업 & 복원
              </h2>
              <p className="text-[11px] text-slate-500">
                현재 저장된 항목 {savedKeysCount}개 (스케줄 · 신체지표 · 영양설정)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="설정 창 닫기"
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100 flex items-start gap-2.5 text-[11px] text-slate-600 leading-relaxed">
            <ShieldCheck size={16} className="text-indigo-600 shrink-0 mt-0.5" />
            <p>
              브라우저 기기 변경이나 캐시 초기화에 대비해 모든 훈련·영양 설정을{' '}
              <span className="font-bold text-slate-800">JSON 파일</span>로 내보내거나
              불러올 수 있습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Export */}
            <button
              type="button"
              onClick={handleExport}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-100/70 text-indigo-900 transition-all text-center"
            >
              <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                <Download size={17} />
              </div>
              <div>
                <div className="text-xs font-extrabold whitespace-nowrap">
                  JSON 백업 (내보내기)
                </div>
                <div className="text-[10px] text-indigo-700/80 mt-0.5">
                  현재 데이터 파일 다운로드
                </div>
              </div>
            </button>

            {/* Import */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-slate-200 bg-white hover:border-orange-300 hover:bg-orange-50/40 text-slate-800 transition-all text-center"
            >
              <div className="w-9 h-9 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-xs">
                <Upload size={17} />
              </div>
              <div>
                <div className="text-xs font-extrabold whitespace-nowrap">
                  JSON 복원 (불러오기)
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  백업 파일 선택 후 적용
                </div>
              </div>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          {/* Conditional PWA Install Section */}
          {showInstallAction && (
            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={async () => {
                  const accepted = await pwaInstall.install();
                  if (accepted) {
                    setStatus({
                      type: 'success',
                      message: '앱 설치가 시작되었습니다.',
                    });
                  }
                }}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-xs"
              >
                <div className="flex items-center gap-2.5 text-left">
                  <Smartphone size={18} className="shrink-0" />
                  <div>
                    <div className="text-xs font-extrabold whitespace-nowrap">
                      앱 설치하기
                    </div>
                    <div className="text-[10px] text-indigo-100">
                      주소창 없이 독립된 앱으로 빠르게 실행
                    </div>
                  </div>
                </div>
                <Download size={16} className="shrink-0" />
              </button>
            </div>
          )}

          {showIOSGuide && (
            <div className="pt-2 border-t border-slate-100">
              <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-3.5 text-[11px] text-slate-700 space-y-1">
                <div className="font-extrabold text-indigo-900 flex items-center gap-1.5">
                  <Share size={13} className="text-indigo-600 shrink-0" />
                  iPhone / iPad 홈 화면에 앱 설치하기
                </div>
                <p className="leading-relaxed">
                  Safari 하단의 <strong>공유</strong> 버튼을 누른 뒤{' '}
                  <strong>홈 화면에 추가</strong>를 선택하면 독립 앱으로 실행됩니다.
                </p>
              </div>
            </div>
          )}

          {/* Status Banner */}
          {status && (
            <div
              className={`rounded-xl p-3 border text-xs font-semibold flex items-start gap-2 ${
                status.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {status.type === 'success' ? (
                <CheckCircle2 size={15} className="shrink-0 mt-0.5 text-emerald-600" />
              ) : (
                <AlertCircle size={15} className="shrink-0 mt-0.5 text-rose-600" />
              )}
              <span>{status.message}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
