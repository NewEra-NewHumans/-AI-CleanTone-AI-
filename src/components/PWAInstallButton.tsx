import { useState } from 'react';
import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import type { LangCode } from '../i18n';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PwaCopy {
  installBtn: string;
  iosBtn: string;
  iosModalTitle: string;
  iosStep1: string;
  iosStep2: string;
  iosStep3: string;
  closeBtn: string;
  offlineNote: string;
}

const PWA_COPY: Record<LangCode, PwaCopy> = {
  zh: {
    installBtn: '安装 App',
    iosBtn: '安装到桌面',
    iosModalTitle: '安装清音 AI 到 iPhone / iPad',
    iosStep1: '点击 Safari 底部或顶部的「分享」按钮',
    iosStep2: '向下滑动并选择「添加到主屏幕」',
    iosStep3: '点击右上角「添加」，即可像原生 App 一样离线使用',
    closeBtn: '知道了',
    offlineNote: '当前处于离线状态 — 本地神经网络降噪仍可正常使用',
  },
  en: {
    installBtn: 'Install App',
    iosBtn: 'Add to Home',
    iosModalTitle: 'Install CleanTone AI on iPhone / iPad',
    iosStep1: 'Tap the Share button in the Safari toolbar',
    iosStep2: 'Scroll down and tap "Add to Home Screen"',
    iosStep3: 'Tap "Add" to use it full-screen and offline',
    closeBtn: 'Got it',
    offlineNote: 'Offline mode — On-device neural denoising still works',
  },
  fil: {
    installBtn: 'I-install',
    iosBtn: 'Idagdag sa Home',
    iosModalTitle: 'I-install ang CleanTone AI sa iPhone / iPad',
    iosStep1: 'Pindutin ang Share button sa Safari',
    iosStep2: 'Mag-scroll pababa at pindutin ang "Add to Home Screen"',
    iosStep3: 'Pindutin ang "Add" para magamit nang offline',
    closeBtn: 'Nakuha ko',
    offlineNote: 'Offline mode — Gumagana pa rin ang lokal na AI denoise',
  },
  vi: {
    installBtn: 'Cài đặt App',
    iosBtn: 'Thêm vào MH chính',
    iosModalTitle: 'Cài đặt CleanTone AI trên iPhone / iPad',
    iosStep1: 'Nhấn nút Chia sẻ trên thanh công cụ Safari',
    iosStep2: 'Cuộn xuống và chọn "Thêm vào Màn hình chính"',
    iosStep3: 'Nhấn "Thêm" để dùng toàn màn hình và ngoại tuyến',
    closeBtn: 'Đã hiểu',
    offlineNote: 'Đang ngoại tuyến — Khử ồn AI cục bộ vẫn hoạt động',
  },
  my: {
    installBtn: 'App ထည့်သွင်း',
    iosBtn: 'Home တွင်ထည့်',
    iosModalTitle: 'iPhone / iPad တွင် CleanTone AI ထည့်သွင်းရန်',
    iosStep1: 'Safari ရှိ Share ခလုတ်ကို နှိပ်ပါ',
    iosStep2: 'အောက်သို့ဆွဲပြီး "Add to Home Screen" ကို ရွေးပါ',
    iosStep3: '"Add" ကို နှိပ်ပြီး အော့ဖ်လိုင်းဖြင့် အသုံးပြုနိုင်ပါသည်',
    closeBtn: 'နားလည်ပါပြီ',
    offlineNote: 'အော့ဖ်လိုင်းမုဒ် — စက်တွင်း AI အသံသန့်စင်မှု အလုပ်လုပ်နေပါသည်',
  },
  ne: {
    installBtn: 'App राख्नुहोस्',
    iosBtn: 'होममा थप्नुहोस्',
    iosModalTitle: 'iPhone / iPad मा CleanTone AI राख्नुहोस्',
    iosStep1: 'Safari मा Share बटन थिच्नुहोस्',
    iosStep2: 'तल स्क्रोल गरी "Add to Home Screen" छान्नुहोस्',
    iosStep3: '"Add" थिचेर अफलाइन र फुल-स्क्रिनमा चलाउनुहोस्',
    closeBtn: 'बुझें',
    offlineNote: 'अफलाइन मोड — उपकरणभित्रकै AI सफाइ चलिरहेको छ',
  },
  hi: {
    installBtn: 'App इंस्टॉल करें',
    iosBtn: 'होम पर जोड़ें',
    iosModalTitle: 'iPhone / iPad पर CleanTone AI इंस्टॉल करें',
    iosStep1: 'Safari टूलबार में Share बटन पर टैप करें',
    iosStep2: 'नीचे स्क्रॉल करें और "Add to Home Screen" चुनें',
    iosStep3: 'ऑफ़लाइन और फुल-स्क्रीन उपयोग के लिए "Add" दबाएं',
    closeBtn: 'समझ गया',
    offlineNote: 'ऑफ़लाइन मोड — डिवाइस पर लोकल AI नॉइज़ रिमूवल काम कर रहा है',
  },
};

export function PWAInstallButton({ lang }: { lang: LangCode }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const copy = PWA_COPY[lang];

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-800 transition-colors hover:bg-indigo-100 cursor-pointer whitespace-nowrap shrink-0 sm:px-3"
      >
        <Download className="h-3.5 w-3.5 shrink-0" />
        <span>{copy.installBtn}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-800 transition-colors hover:bg-indigo-100 cursor-pointer whitespace-nowrap shrink-0 sm:px-3"
        >
          <Smartphone className="h-3.5 w-3.5 shrink-0" />
          <span>{copy.iosBtn}</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-xs p-4 sm:items-center"
          >
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-bold text-slate-900">
                  {copy.iosModalTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={copy.closeBtn}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <ol className="mt-4 space-y-3 text-sm text-slate-600">
                <li className="flex items-start gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                    1
                  </span>
                  <span className="flex items-center gap-1.5 pt-0.5">
                    <Share className="h-4 w-4 shrink-0 text-indigo-700" />
                    <span>{copy.iosStep1}</span>
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                    2
                  </span>
                  <span className="pt-0.5">{copy.iosStep2}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                    3
                  </span>
                  <span className="pt-0.5">{copy.iosStep3}</span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 min-h-[44px] w-full rounded-2xl bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#4338CA] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
              >
                {copy.closeBtn}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator({ lang }: { lang: LangCode }) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 right-4 z-40 mx-auto flex max-w-md items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg sm:left-auto sm:right-6"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-amber-400" />
      <span>{PWA_COPY[lang].offlineNote}</span>
    </div>
  );
}
