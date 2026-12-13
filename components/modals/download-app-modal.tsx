'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { 
  X, 
  Download, 
  Smartphone, 
  Apple, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles, 
  QrCode, 
  ExternalLink,
  Info
} from 'lucide-react';
import { useApp } from '@/lib/context/app-context';

export function DownloadAppModal() {
  const { isDownloadModalOpen, setIsDownloadModalOpen, canInstallPWA, triggerPWAInstall } = useApp();
  const [activeTab, setActiveTab] = useState<'android' | 'ios' | 'qr'>('android');
  const [pwaHint, setPwaHint] = useState<string | null>(null);

  // Автоматическое определение платформы (iOS / Android)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const ua = navigator.userAgent || '';
      if (/iPad|iPhone|iPod/.test(ua)) {
        setActiveTab('ios');
      } else {
        setActiveTab('android');
      }
      setPwaHint(null);
    }
  }, [isDownloadModalOpen]);

  if (!isDownloadModalOpen) return null;

  const handlePWAInstall = async () => {
    if (canInstallPWA) {
      await triggerPWAInstall();
    } else {
      setPwaHint('Откройте меню браузера (⋮) и выберите «Добавить на главный экран» или скачайте APK-файл ниже.');
    }
  };

  return (
    <>
      {/* ========================================================================= */}
      {/* 1. МОБИЛЬНАЯ ВЕРСИЯ (block md:hidden): ВЫЕЗЖАЮЩАЯ СНИЗУ ШТОРКА (Bottom Sheet) */}
      {/* ========================================================================= */}
      <div 
        className="block md:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] animate-in fade-in duration-200"
        onClick={() => setIsDownloadModalOpen(false)}
      >
        <div 
          className="fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-[32px] max-h-[85vh] flex flex-col shadow-2xl max-w-md mx-auto text-[#283D38] overflow-hidden animate-in slide-in-from-bottom duration-300"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Декоративный язычок свайпа сверху */}
          <div className="w-10 h-1 bg-[#D6C7B8] rounded-full mx-auto mt-2.5 mb-1 shrink-0" />

          {/* Компактная фиксированная шапка шторки */}
          <div className="px-5 py-3 border-b border-[#F0E4D7] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#EAF5F0] text-[#208253] flex items-center justify-center shrink-0 shadow-sm">
                <Download className="w-4 h-4 stroke-[2.2]" />
              </div>
              <div>
                <h3 className="font-bold text-base text-[#1E3029] leading-tight">
                  Установить приложение
                </h3>
                <p className="text-[11px] text-[#8C9C96] leading-tight">
                  «Родныя» для смартфона
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsDownloadModalOpen(false)}
              className="w-8 h-8 rounded-full bg-[#F5ECE1] hover:bg-[#EADDCF] text-[#1E3029] flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
              title="Закрыть"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>

          {/* Прокручиваемый контейнер содержимого */}
          <div className="overflow-y-auto px-5 pb-8 pt-3 space-y-4">
            {/* Компактный переключатель вкладок (Android / iOS) */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#FFF9F5] border border-[#EFE5DB] rounded-2xl mb-1">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('android');
                  setPwaHint(null);
                }}
                className={`py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer ${
                  activeTab === 'android'
                    ? 'bg-[#208253] text-white shadow-sm'
                    : 'text-[#6B7C77] hover:text-[#1E3029]'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>Android</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('ios');
                  setPwaHint(null);
                }}
                className={`py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer ${
                  activeTab === 'ios'
                    ? 'bg-[#208253] text-white shadow-sm'
                    : 'text-[#6B7C77] hover:text-[#1E3029]'
                }`}
              >
                <Apple className="w-4 h-4" />
                <span>iOS (iPhone)</span>
              </button>
            </div>

            {/* ВКЛАДКА: ANDROID */}
            {activeTab === 'android' && (
              <div className="space-y-3.5">
                {/* Нежно-зелёная плашка с текстом */}
                <div className="p-3.5 rounded-2xl bg-[#EAF5F0] border border-[#BDE0C8] text-xs text-[#204E3C] leading-relaxed">
                  <p className="font-semibold">
                    Установите приложение в 1 клик через браузер или скачайте файл для Android
                  </p>
                </div>

                {/* Основная кнопка установки PWA */}
                <button
                  type="button"
                  onClick={handlePWAInstall}
                  className="w-full py-3.5 rounded-2xl bg-[#208253] hover:bg-[#186842] text-white font-bold text-xs sm:text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                >
                  <Download className="w-4 h-4 stroke-[2.2]" />
                  <span>Установить приложение</span>
                </button>

                {/* Подсказка если PWA prompt недоступен */}
                {pwaHint && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-900 text-[11px] leading-relaxed flex items-start gap-2">
                    <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>{pwaHint}</span>
                  </div>
                )}

                {/* Альтернативная прямая загрузка APK-файла */}
                <a
                  href="/downloads/rodnya.apk"
                  download="rodnya.apk"
                  className="w-full py-2.5 rounded-2xl bg-[#FFF9F5] hover:bg-[#F2ECE3] text-[#208253] border border-[#208253]/30 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer text-center"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Скачать APK-файл напрямую</span>
                </a>

                {/* Компактная бежевая карточка «Как установить (3 шага)» */}
                <div className="p-4 rounded-2xl bg-[#FFF9F5] border border-[#F0E4D7] space-y-2 text-xs">
                  <span className="font-bold text-[#1E3029] block text-xs">
                    Как установить (3 шага):
                  </span>
                  <ol className="space-y-2 text-[#556862] text-[11px]">
                    <li className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-[#EAF5F0] text-[#208253] font-bold flex items-center justify-center shrink-0 mt-0.5 text-[10px]">1</span>
                      <span>Нажмите кнопку «Установить» выше (или меню браузера <b>⋮</b> → «Добавить на гл. экран»).</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-[#EAF5F0] text-[#208253] font-bold flex items-center justify-center shrink-0 mt-0.5 text-[10px]">2</span>
                      <span>Подтвердите установку во всплывающем окне.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-[#EAF5F0] text-[#208253] font-bold flex items-center justify-center shrink-0 mt-0.5 text-[10px]">3</span>
                      <span>Иконка «Родныя» появится на рабочем столе телефона.</span>
                    </li>
                  </ol>
                </div>
              </div>
            )}

            {/* ВКЛАДКА: IOS (IPHONE) */}
            {activeTab === 'ios' && (
              <div className="space-y-3.5">
                <div className="p-3.5 rounded-2xl bg-[#EAF5F0] border border-[#BDE0C8] text-xs text-[#204E3C] leading-relaxed">
                  <p className="font-semibold">
                    Установка на Apple iPhone и iPad через браузер Safari
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FFF9F5] border border-[#F0E4D7] space-y-2 text-xs">
                  <span className="font-bold text-[#1E3029] block text-xs">
                    Пошаговая инструкция для Safari:
                  </span>
                  <ol className="space-y-2.5 text-[#556862] text-[11.5px]">
                    <li className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#EAF5F0] text-[#208253] font-bold flex items-center justify-center shrink-0 mt-0.5 text-[11px]">1</span>
                      <span>Нажмите кнопку <b>«Поделиться»</b> внизу экрана Safari (иконка квадрата со стрелкой вверх).</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#EAF5F0] text-[#208253] font-bold flex items-center justify-center shrink-0 mt-0.5 text-[11px]">2</span>
                      <span>В открывшемся списке выберите <b>«На экран "Домой"»</b>.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#EAF5F0] text-[#208253] font-bold flex items-center justify-center shrink-0 mt-0.5 text-[11px]">3</span>
                      <span>В правом верхнем углу нажмите <b>«Добавить»</b>.</span>
                    </li>
                  </ol>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. ДЕСКТОПНАЯ ВЕРСИЯ (hidden md:flex): ЦЕНТРИРОВАННОЕ МОДАЛЬНОЕ ОКНО       */}
      {/* ========================================================================= */}
      <div 
        className="hidden md:flex fixed inset-0 z-50 items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={() => setIsDownloadModalOpen(false)}
      >
        <div 
          className="bg-[#FFFDF9] rounded-[32px] max-w-lg w-full border border-[#F0E4D7] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 text-[#283D38]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="relative bg-linear-to-b from-[#E5EFE3] to-[#FFFDF9] p-6 pb-4 border-b border-[#F0E4D7]">
            <button
              onClick={() => setIsDownloadModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/80 hover:bg-white text-[#6B7C77] hover:text-[#283D38] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white shadow-sm p-1.5 border border-[#34785D]/20 shrink-0 flex items-center justify-center">
                <img src="/images/rodnya-logo.png" alt="Родныя" className="w-full h-full object-contain" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#34785D] bg-white px-2 py-0.5 rounded-full border border-[#34785D]/20 mb-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Официальное приложение «Родныя»</span>
                </div>
                <h2 className="text-xl font-black text-[#283D38]">Установить на смартфон</h2>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-1.5 mt-4 p-1 bg-white/80 rounded-2xl border border-[#DFD1C2] text-xs font-bold">
              <button
                onClick={() => setActiveTab('android')}
                className={`flex-1 py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'android' ? 'bg-[#34785D] text-white shadow-sm' : 'text-[#6B7C77] hover:text-[#283D38]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Android (APK)</span>
              </button>
              <button
                onClick={() => setActiveTab('ios')}
                className={`flex-1 py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'ios' ? 'bg-[#34785D] text-white shadow-sm' : 'text-[#6B7C77] hover:text-[#283D38]'
                }`}
              >
                <Apple className="w-3.5 h-3.5" />
                <span>iPhone (iOS)</span>
              </button>
              <button
                onClick={() => setActiveTab('qr')}
                className={`py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'qr' ? 'bg-[#34785D] text-white shadow-sm' : 'text-[#6B7C77] hover:text-[#283D38]'
                }`}
                title="QR-код для камеры телефона"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>QR-код</span>
              </button>
            </div>
          </div>

          {/* Modal Body */}
          <div className="p-6 space-y-4 text-xs">
            {/* TAB 1: ANDROID */}
            {activeTab === 'android' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#EAF4ED] border border-[#BDE0C8] space-y-2">
                  <span className="font-bold text-[#1E5D42] text-sm block">Официальное Android-приложение «Родныя»</span>
                  <p className="text-[#49657D] leading-relaxed">
                    Вы можете скачать установочный APK-файл напрямую либо установить приложение в 1 клик через браузер (WebAPK).
                  </p>
                </div>

                <a
                  href="/downloads/rodnya.apk"
                  download="rodnya.apk"
                  className="w-full py-3.5 rounded-2xl bg-[#34785D] hover:bg-[#245B49] text-white font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer group"
                >
                  <Download className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" />
                  <span>Скачать APK-файл (rodnya.apk)</span>
                </a>

                {canInstallPWA && (
                  <button
                    onClick={triggerPWAInstall}
                    className="w-full py-3 rounded-2xl bg-white hover:bg-[#F8F1E8] text-[#283D38] border border-[#BDE0C8] font-bold text-xs transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Smartphone className="w-4 h-4 text-[#34785D]" />
                    <span>Или установить в 1 клик через браузер (PWA)</span>
                  </button>
                )}

                <div className="p-4 rounded-2xl bg-[#F8F1E8] border border-[#E9DACB] space-y-2">
                  <span className="font-bold text-[#283D38] block text-xs">
                    Инструкция по установке:
                  </span>
                  <ol className="list-decimal list-inside space-y-1 text-[#556862] text-[11px]">
                    <li>Нажмите кнопку <b>«Скачать APK-файл»</b> выше.</li>
                    <li>После завершения загрузки откройте файл <b>rodnya.apk</b> на телефоне.</li>
                    <li>При необходимости разрешите установку из браузера в настройках безопасности.</li>
                    <li>Нажмите <b>«Установить»</b> — иконка приложения появится на рабочем столе.</li>
                  </ol>
                </div>
              </div>
            )}

            {/* TAB 2: APPLE IOS */}
            {activeTab === 'ios' && (
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-[#F8F1E8] border border-[#E9DACB] space-y-2">
                  <span className="font-bold text-[#283D38] text-sm block">Установка на Apple iPhone и iPad</span>
                  <p className="text-[#6B7C77] leading-relaxed">
                    Платформа «Родныя» полностью поддерживает установку на iOS через браузер Safari:
                  </p>
                </div>

                <ol className="space-y-2 text-[#283D38]">
                  <li className="p-2.5 rounded-xl bg-white border border-[#F0E4D7] flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#34785D] text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">1</span>
                    <span>Откройте сайт в стандартном браузере <b>Safari</b> на iPhone.</span>
                  </li>
                  <li className="p-2.5 rounded-xl bg-white border border-[#F0E4D7] flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#34785D] text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">2</span>
                    <span>Нажмите кнопку <b>«Поделиться»</b> (квадрат со стрелкой вверх внизу).</span>
                  </li>
                  <li className="p-2.5 rounded-xl bg-white border border-[#F0E4D7] flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#34785D] text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">3</span>
                    <span>Выберите пункт <b>«На экран "Домой"»</b> и нажмите <b>«Добавить»</b>.</span>
                  </li>
                </ol>
              </div>
            )}

            {/* TAB 3: QR CODE */}
            {activeTab === 'qr' && (
              <div className="text-center space-y-3 py-2">
                <div className="w-44 h-44 mx-auto bg-white p-3 rounded-3xl border-2 border-[#34785D] shadow-sm flex flex-col items-center justify-center">
                  <svg viewBox="0 0 100 100" className="w-full h-full text-[#283D38]">
                    <rect width="100" height="100" fill="#FFFDF9" />
                    <rect x="5" y="5" width="28" height="28" rx="4" fill="#34785D" />
                    <rect x="9" y="9" width="20" height="20" rx="2" fill="#FFFDF9" />
                    <rect x="13" y="13" width="12" height="12" rx="1" fill="#34785D" />

                    <rect x="67" y="5" width="28" height="28" rx="4" fill="#34785D" />
                    <rect x="71" y="9" width="20" height="20" rx="2" fill="#FFFDF9" />
                    <rect x="75" y="13" width="12" height="12" rx="1" fill="#34785D" />

                    <rect x="5" y="67" width="28" height="28" rx="4" fill="#34785D" />
                    <rect x="9" y="71" width="20" height="20" rx="2" fill="#FFFDF9" />
                    <rect x="13" y="75" width="12" height="12" rx="1" fill="#34785D" />

                    <rect x="40" y="10" width="8" height="8" fill="#283D38" />
                    <rect x="52" y="15" width="6" height="6" fill="#283D38" />
                    <rect x="42" y="25" width="15" height="6" fill="#283D38" />
                    <rect x="10" y="42" width="6" height="15" fill="#283D38" />
                    <rect x="22" y="45" width="12" height="6" fill="#283D38" />
                    <rect x="40" y="40" width="20" height="20" rx="3" fill="#E58A7D" />
                    <rect x="68" y="45" width="10" height="6" fill="#283D38" />
                    <rect x="85" y="40" width="8" height="15" fill="#283D38" />
                    <rect x="40" y="70" width="15" height="8" fill="#283D38" />
                    <rect x="60" y="68" width="8" height="12" fill="#283D38" />
                    <rect x="75" y="75" width="16" height="16" fill="#283D38" />
                  </svg>
                </div>

                <div>
                  <p className="font-bold text-sm text-[#283D38]">Наведите камеру телефона</p>
                  <p className="text-xs text-[#6B7C77] mt-0.5">
                    Откройте камеру на смартфоне для мгновенного перехода в приложение «Родныя».
                  </p>
                </div>
              </div>
            )}

            {/* Clean Account Banner (Desktop only) */}
            <div className="p-4 rounded-2xl bg-linear-to-r from-[#EAF4ED] to-[#FFFDF9] border border-[#CDE0C7] space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#34785D] text-white flex items-center justify-center font-bold text-xs">✓</span>
                <span className="font-bold text-xs text-[#204E3C]">Готовый рабочий продукт (чистый профиль с нуля)</span>
              </div>
              <p className="text-[11px] text-[#556862] leading-relaxed">
                В системе исключены демонстрационные заглушки: при регистрации создаётся абсолютно чистый семейный аккаунт для ваших детей и документов.
              </p>
              <div className="pt-1">
                <a
                  href="/register"
                  onClick={() => setIsDownloadModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-[#34785D] hover:bg-[#245B49] text-white font-bold text-[11px] transition-colors shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Создать чистый аккаунт</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Footer Security Badge */}
            <div className="pt-2 border-t border-[#F0E4D7] flex items-center justify-between text-[11px] text-[#6B7C77]">
              <div className="flex items-center gap-1.5 text-[#34785D] font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Официальная платформа Беларуси</span>
              </div>
              <span>«Родныя» • 2027</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default DownloadAppModal;
