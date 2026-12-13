'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  X,
  FileText,
  Printer,
  Copy,
  Check,
  CheckCircle2,
  Circle,
  FolderPlus,
  Building2,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Info,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '@/lib/context/app-context';
import { BELARUS_BENEFITS_CONSTANTS } from '@/lib/constants/benefits';
import {
  ApplicantFormData,
  BenefitCalcParams,
  BenefitCalcResults,
  DocumentKind,
  SubmissionTarget,
  buildPersonalDocumentChecklist,
  buildStatementFieldsView,
  formatMoneyByn,
  generateOfficialStatementText,
  generatePrintableHtml,
  getDefaultOneWindowAuthority,
  getSubmissionRecommendation,
} from '@/lib/constants/one-window-generator';

function PaperFieldLine({
  value,
  caption,
  suffix = '',
}: {
  value?: string;
  caption?: string;
  suffix?: string;
}) {
  return (
    <div className="mb-1">
      <div className="flex items-end">
        <div className="flex-1 min-h-[17px] border-b border-[#222] px-1 text-[11px] sm:text-[12px] leading-snug text-[#111] break-words">
          {value ? value : '\u00A0'}
        </div>
        {suffix && <span className="ml-0.5 leading-none">{suffix}</span>}
      </div>
      {caption && (
        <div className="text-[9px] sm:text-[9.5px] italic text-center text-[#333] leading-tight mt-0.5">
          {caption}
        </div>
      )}
    </div>
  );
}

interface OneWindowStatementModalProps {
  isOpen: boolean;
  onClose: () => void;
  params: BenefitCalcParams;
  results: BenefitCalcResults;
}

export function OneWindowStatementModal({
  isOpen,
  onClose,
  params,
  results,
}: OneWindowStatementModalProps) {
  const {
    user,
    isDemoUser,
    onboardingProfile,
    childrenList,
    addDocument,
    addHearts,
  } = useApp();

  const [docKind, setDocKind] = useState<DocumentKind>('benefits');
  const [mobileTab, setMobileTab] = useState<'form' | 'docs' | 'preview'>('form');
  const [desktopLeftTab, setDesktopLeftTab] = useState<'form' | 'docs'>('form');
  const [showOptionalDetails, setShowOptionalDetails] = useState(false);

  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [savedDocId, setSavedDocId] = useState<string | null>(null);
  const [printFallbackHint, setPrintFallbackHint] = useState(false);
  const [earnedHeartsToast, setEarnedHeartsToast] = useState(false);

  const city = onboardingProfile?.city || user?.region || 'г. Гомель';
  const district = onboardingProfile?.district;
  const defaultOneWindowName = useMemo(
    () => getDefaultOneWindowAuthority(city, district),
    [city, district]
  );

  const [form, setForm] = useState<ApplicantFormData>({
    submissionTarget: 'one_window',
    authorityName: defaultOneWindowName,
    fullName: '',
    address: '',
    phone: '',
    passportSeriesNumber: '',
    personalNumber: '',
    passportIssuedBy: '',
    childFullName: '',
    childBirthDate: '',
    childPersonalNumber: '',
    caretakerInfo: '',
    spouseFullName: '',
  });

  // Сброс и умное предзаполнение при каждом открытии модалки
  useEffect(() => {
    if (!isOpen) return;

    setDocKind('benefits');
    setMobileTab('form');
    setDesktopLeftTab('form');
    setCopied(false);
    setSavedDocId(null);
    setPrintFallbackHint(false);
    setEarnedHeartsToast(false);

    const rec = getSubmissionRecommendation(params, 'benefits');
    const firstChild = childrenList[0];

    setForm({
      submissionTarget: rec.preferredTarget,
      authorityName:
        rec.preferredTarget === 'one_window'
          ? defaultOneWindowName
          : 'Комиссия по назначению пособий (по месту работы)',
      fullName: user?.full_name || '',
      address: onboardingProfile?.city
        ? `${onboardingProfile.city}${onboardingProfile.district ? `, ${onboardingProfile.district}` : ''}`
        : user?.region || '',
      phone: user?.phone || '',
      passportSeriesNumber: '',
      personalNumber: '',
      passportIssuedBy: '',
      childFullName: firstChild?.name || '',
      childBirthDate: firstChild?.birth_date || '',
      childPersonalNumber: '',
      caretakerInfo: user?.full_name ? `мать, ${user.full_name}` : '',
      spouseFullName: '',
    });
  }, [
    isOpen,
    params,
    user?.full_name,
    user?.phone,
    user?.region,
    onboardingProfile?.city,
    onboardingProfile?.district,
    childrenList,
    defaultOneWindowName,
  ]);

  const effectiveKind: DocumentKind =
    params.childOrder === '3+' ? docKind : 'benefits';

  const recommendation = useMemo(
    () => getSubmissionRecommendation(params, effectiveKind),
    [params, effectiveKind]
  );

  const checklist = useMemo(
    () => buildPersonalDocumentChecklist(params, effectiveKind),
    [params, effectiveKind]
  );

  const statementText = useMemo(
    () =>
      generateOfficialStatementText(
        effectiveKind,
        form,
        params,
        results,
        checklist.length
      ),
    [effectiveKind, form, params, results, checklist.length]
  );

  const fieldsView = useMemo(
    () => buildStatementFieldsView(form, params, checklist.length),
    [form, params, checklist.length]
  );

  if (!isOpen) return null;

  const collectedCount = checklist.filter((item) => checkedDocs[item.id]).length;
  const collectedPercent =
    checklist.length > 0
      ? Math.round((collectedCount / checklist.length) * 100)
      : 0;

  const handleToggleDoc = (id: string) => {
    setCheckedDocs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSwitchTarget = (target: SubmissionTarget) => {
    if (effectiveKind === 'family_capital') return;
    setForm((prev) => {
      const wasDefaultEmployer = prev.authorityName.startsWith('Комиссия по назначению пособий');
      const wasDefaultWindow = prev.authorityName.startsWith('Службу «Одно окно»');
      let nextAuthority = prev.authorityName;
      if (target === 'one_window' && (wasDefaultEmployer || !prev.authorityName.trim())) {
        nextAuthority = defaultOneWindowName;
      } else if (target === 'employer' && (wasDefaultWindow || !prev.authorityName.trim())) {
        nextAuthority = 'Комиссия по назначению пособий (по месту работы)';
      }
      return {
        ...prev,
        submissionTarget: target,
        authorityName: nextAuthority,
      };
    });
  };

  const handleKindChange = (nextKind: DocumentKind) => {
    setDocKind(nextKind);
    setSavedDocId(null);
    if (nextKind === 'family_capital') {
      setForm((prev) => ({
        ...prev,
        submissionTarget: 'one_window',
        authorityName: defaultOneWindowName,
      }));
    }
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(statementText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = statementText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handlePrintOrPdf = () => {
    const html = generatePrintableHtml(
      effectiveKind,
      form,
      params,
      results,
      checklist
    );
    const printWin = window.open('', '_blank', 'width=900,height=720');
    if (printWin) {
      printWin.document.open();
      printWin.document.write(html);
      printWin.document.close();
      setTimeout(() => {
        printWin.focus();
        printWin.print();
      }, 250);
    } else {
      // Fallback: если всплывающее окно заблокировано браузером
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download =
        effectiveKind === 'family_capital'
          ? 'zayavlenie-semeyny-kapital-128.html'
          : 'zayavlenie-posobiya-569.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setPrintFallbackHint(true);
      setTimeout(() => setPrintFallbackHint(false), 4500);
    }
  };

  const handleSaveToDocuments = async () => {
    const title =
      effectiveKind === 'family_capital'
        ? `Заявление на семейный капитал (${city})`
        : `Заявление на пособия «Одно окно» (${formatMoneyByn(results.lumpSum)})`;

    const fileName =
      effectiveKind === 'family_capital'
        ? 'zayavlenie-semeyny-kapital-128.txt'
        : 'zayavlenie-odnookno-569.txt';

    const dataUri = `data:text/plain;charset=utf-8,${encodeURIComponent(statementText)}`;
    const sizeKb = Math.max(1, Math.round(new Blob([statementText]).size / 1024));

    await addDocument({
      title,
      category:
        effectiveKind === 'family_capital'
          ? 'maternity_capital'
          : 'benefit_application',
      file_name: fileName,
      file_size_formatted: `${sizeKb} КБ`,
      file_url: dataUri,
      status: 'in_process',
    });

    setSavedDocId(fileName);

    try {
      const scope = isDemoUser ? 'demo' : user?.id || 'guest';
      const rewardKey = `rodnya_stmt_reward_${scope}_${effectiveKind}`;
      if (localStorage.getItem(rewardKey) !== 'true') {
        localStorage.setItem(rewardKey, 'true');
        addHearts(10);
        setEarnedHeartsToast(true);
      }
    } catch {
      // ignore storage errors
    }
  };

  const renderFormFields = () => (
    <div className="space-y-4 text-xs">
      {/* Подсказка, куда подавать */}
      <div className="p-3.5 rounded-2xl bg-[#EAF4ED] border border-[#D5E8D8] space-y-1.5">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-[#34785D] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <span className="font-extrabold text-[#1E3029] block">
              {recommendation.title}
            </span>
            <p className="text-[11px] text-[#445550] leading-relaxed mt-0.5">
              {recommendation.description}
            </p>
          </div>
        </div>
      </div>

      {/* Переключатель: Одно окно / По месту работы (для пособий № 569) */}
      {effectiveKind === 'benefits' && (
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#F5ECE1]">
          <button
            type="button"
            onClick={() => handleSwitchTarget('one_window')}
            className={`py-2 px-2.5 rounded-xl font-bold text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              form.submissionTarget === 'one_window'
                ? 'bg-white text-[#208253] shadow-sm'
                : 'text-[#6B7C77] hover:text-[#1E3029]'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">«Одно окно»</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchTarget('employer')}
            className={`py-2 px-2.5 rounded-xl font-bold text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              form.submissionTarget === 'employer'
                ? 'bg-white text-[#208253] shadow-sm'
                : 'text-[#6B7C77] hover:text-[#1E3029]'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">По месту работы</span>
          </button>
        </div>
      )}

      {/* Основные поля */}
      <div className="space-y-3">
        <div>
          <label className="block font-bold text-[#283D38] mb-1">
            Куда подаётся заявление:
          </label>
          <input
            type="text"
            value={form.authorityName}
            onChange={(e) => setForm((p) => ({ ...p, authorityName: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E8DACB] text-xs text-[#283D38] font-medium focus:outline-none focus:border-[#208253]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-[#283D38] mb-1">
              ФИО заявителя (полностью):
            </label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
              placeholder="Например: Иванова Анна Сергеевна"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E8DACB] text-xs text-[#283D38] focus:outline-none focus:border-[#208253]"
            />
          </div>
          <div>
            <label className="block font-bold text-[#283D38] mb-1">
              Контактный телефон:
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              placeholder="+375 (29) 123-45-67"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E8DACB] text-xs text-[#283D38] focus:outline-none focus:border-[#208253]"
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-[#283D38] mb-1">
            Адрес регистрации / проживания:
          </label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
            placeholder="г. Гомель, пр-т Космонавтов, д. 12, кв. 45"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E8DACB] text-xs text-[#283D38] focus:outline-none focus:border-[#208253]"
          />
        </div>
      </div>

      {/* Сворачиваемый блок паспорта и сведений о ребёнке */}
      <div className="rounded-2xl border border-[#E8DACB] bg-[#FAF5EE]/70 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowOptionalDetails((v) => !v)}
          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-[#F5ECE1]/60 transition-colors"
        >
          <span className="font-bold text-[#283D38]">
            Паспорт и данные ребёнка (по желанию)
          </span>
          {showOptionalDetails ? (
            <ChevronUp className="w-4 h-4 text-[#6B7C77] shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#6B7C77] shrink-0" />
          )}
        </button>

        {showOptionalDetails && (
          <div className="p-3.5 pt-1 border-t border-[#EFE5DB] space-y-2.5">
            <p className="text-[11px] text-[#6B7C77]">
              Если оставить пустым — в бланке останутся аккуратные строки, чтобы дописать от руки.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold text-[#283D38] mb-1">
                  Серия и № паспорта:
                </label>
                <input
                  type="text"
                  value={form.passportSeriesNumber}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, passportSeriesNumber: e.target.value }))
                  }
                  placeholder="НВ 1234567"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8DACB] text-xs focus:outline-none focus:border-[#208253]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#283D38] mb-1">
                  Личный номер:
                </label>
                <input
                  type="text"
                  value={form.personalNumber}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, personalNumber: e.target.value }))
                  }
                  placeholder="4120594H001PB5"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8DACB] text-xs focus:outline-none focus:border-[#208253]"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#283D38] mb-1">
                Кем и когда выдан паспорт:
              </label>
              <input
                type="text"
                value={form.passportIssuedBy}
                onChange={(e) =>
                  setForm((p) => ({ ...p, passportIssuedBy: e.target.value }))
                }
                placeholder="Железнодорожным РОВД г. Гомеля, 15.04.2022"
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8DACB] text-xs focus:outline-none focus:border-[#208253]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold text-[#283D38] mb-1">
                  ФИО ребёнка:
                </label>
                <input
                  type="text"
                  value={form.childFullName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, childFullName: e.target.value }))
                  }
                  placeholder="Иванов Максим Дмитриевич"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8DACB] text-xs focus:outline-none focus:border-[#208253]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#283D38] mb-1">
                  Дата рождения ребёнка:
                </label>
                <input
                  type="date"
                  value={form.childBirthDate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, childBirthDate: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8DACB] text-xs focus:outline-none focus:border-[#208253]"
                />
              </div>
            </div>

            {effectiveKind === 'family_capital' ? (
              <div>
                <label className="block font-semibold text-[#283D38] mb-1">
                  ФИО супруга / второго родителя:
                </label>
                <input
                  type="text"
                  value={form.spouseFullName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, spouseFullName: e.target.value }))
                  }
                  placeholder="Иванов Дмитрий Олегович"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8DACB] text-xs focus:outline-none focus:border-[#208253]"
                />
              </div>
            ) : (
              <div>
                <label className="block font-semibold text-[#283D38] mb-1">
                  Кто осуществляет уход до 3 лет:
                </label>
                <input
                  type="text"
                  value={form.caretakerInfo}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, caretakerInfo: e.target.value }))
                  }
                  placeholder="мать, ФИО, личный номер"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8DACB] text-xs focus:outline-none focus:border-[#208253]"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const renderChecklist = () => (
    <div className="space-y-3.5 text-xs">
      <div className="p-3.5 rounded-2xl bg-[#FAF5EE] border border-[#EDE0D2] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-extrabold text-[#1E3029]">
            Персональный пакет справок
          </span>
          <span className="font-bold text-[#208253]">
            Собрано {collectedCount} из {checklist.length}
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-[#E8DACB] overflow-hidden">
          <div
            className="h-full bg-[#208253] rounded-full transition-all duration-300"
            style={{ width: `${collectedPercent}%` }}
          />
        </div>
        <p className="text-[11px] text-[#6B7C77]">
          Список автоматически сформирован по вашим ответам в калькуляторе.
        </p>
      </div>

      <div className="space-y-2">
        {checklist.map((doc) => {
          const isDone = Boolean(checkedDocs[doc.id]);
          return (
            <button
              key={doc.id}
              type="button"
              onClick={() => handleToggleDoc(doc.id)}
              className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                isDone
                  ? 'bg-[#F4FAF7] border-[#B8DEC6]'
                  : 'bg-white border-[#EDE0D2] hover:bg-[#FAF5EE]'
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-[#208253]" />
                ) : (
                  <Circle className="w-4 h-4 text-[#C4B2A0]" />
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <span
                    className={`font-bold leading-snug ${
                      isDone ? 'line-through text-[#8C9C96]' : 'text-[#1E3029]'
                    }`}
                  >
                    {doc.title}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      doc.isConditional
                        ? 'bg-[#FDEEE9] text-[#C56557]'
                        : 'bg-[#EAF4ED] text-[#34785D]'
                    }`}
                  >
                    {doc.isConditional ? 'По вашему расчёту' : 'Обязательно'}
                  </span>
                </div>
                <p className="text-[11px] text-[#556862] leading-snug">
                  {doc.reason}
                </p>
                <span className="text-[10.5px] font-semibold text-[#208253] block">
                  Где получить: {doc.whereToGet}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderPaperPreview = () => (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 text-[11px] text-[#6B7C77] px-1">
        <span className="font-semibold">
          {effectiveKind === 'family_capital'
            ? 'Форма по Постановлению Совмина РБ № 128'
            : 'Приложение 1 (в ред. Пост. Совмина № 952)'}
        </span>
        <span className="font-bold text-[#208253]">Официальный бланк А4</span>
      </div>

      <div className="bg-white border border-[#E5D7C7] rounded-2xl shadow-sm p-4 sm:p-8 font-serif text-[11px] sm:text-[12px] leading-snug text-[#111] overflow-x-hidden">
        {effectiveKind === 'family_capital' ? (
          <div className="space-y-2">
            {/* Правый гриф № 128 */}
            <div className="text-right text-[9.5px] sm:text-[10.5px] leading-tight text-[#222]">
              <div>Приложение 1</div>
              <div>к Положению о порядке и условиях</div>
              <div>назначения, финансирования (перечисления),</div>
              <div>распоряжения и использования</div>
              <div>средств семейного капитала</div>
              <div>(в редакции постановления Совета</div>
              <div>Министров Республики Беларусь</div>
              <div>24.02.2015 № 128)</div>
              <div className="mt-1.5 font-medium">Форма</div>
            </div>

            {/* Правая шапка адресата */}
            <div className="ml-[12%] sm:ml-[42%] pt-1 pb-2 space-y-1">
              <div className="flex items-end gap-1.5">
                <span>В</span>
                <div className="flex-1 min-h-[17px] border-b border-[#222] px-1 break-words">
                  {fieldsView.authorityLine || '\u00A0'}
                </div>
              </div>
              <div className="text-[9px] sm:text-[9.5px] italic text-center text-[#333] leading-tight">
                (наименование местного исполнительного и распорядительного органа)
              </div>

              <div className="flex items-end gap-1.5">
                <span>от</span>
                <div className="flex-1 min-h-[17px] border-b border-[#222] px-1 break-words">
                  {fieldsView.applicantNameLine || '\u00A0'}
                </div>
                <span>,</span>
              </div>
              <div className="text-[9px] sm:text-[9.5px] italic text-center text-[#333] leading-tight">
                (фамилия, собственное имя, отчество (если таковое имеется) заявителя)
              </div>

              <div className="flex items-end gap-1.5 flex-wrap">
                <span>проживающей(-его)</span>
                <div className="flex-1 min-w-[120px] min-h-[17px] border-b border-[#222] px-1 break-words">
                  {fieldsView.addressLine || '\u00A0'}
                </div>
                <span>,</span>
              </div>

              <PaperFieldLine
                value={fieldsView.passportLine1}
                caption="(данные документа, удостоверяющего личность: серия, номер,"
              />
              <PaperFieldLine
                value={fieldsView.passportLine2}
                caption="дата выдачи, наименование государственного органа,"
              />
              <PaperFieldLine
                value={fieldsView.passportLine3}
                caption="его выдавшего, идентификационный номер (при наличии))"
              />
            </div>

            {/* Заголовок */}
            <div className="text-center py-2">
              <div className="font-bold text-[12.5px] sm:text-[13.5px] tracking-wide">
                ЗАЯВЛЕНИЕ
              </div>
              <div className="font-bold text-[11px] sm:text-[12px]">
                о назначении семейного капитала
              </div>
            </div>

            <p className="text-justify indent-5 sm:indent-8">
              Прошу назначить семейный капитал в размере{' '}
              {BELARUS_BENEFITS_CONSTANTS.FAMILY_CAPITAL_FORMATTED} белорусских рублей в связи
              с рождением (усыновлением) третьего (последующего) ребенка.
            </p>

            <div>
              <div className="mb-0.5">
                Сведения о ребенке, в связи с рождением которого возникло право на семейный капитал:
              </div>
              <PaperFieldLine
                value={fieldsView.childLine1}
                caption="(фамилия, собственное имя, отчество, дата рождения ребенка, идентификационный номер)"
                suffix="."
              />
            </div>

            <div>
              <div className="mb-0.5">
                Сведения о составе семьи (второй родитель / супруг(-а)):
              </div>
              <PaperFieldLine
                value={fieldsView.spouseLine}
                caption="(фамилия, собственное имя, отчество супруга(-и), данные о составе семьи)"
                suffix="."
              />
            </div>

            <div className="pt-1">
              К заявлению прилагаю документы на{' '}
              <span className="inline-block min-w-[36px] border-b border-[#222] text-center px-1">
                {fieldsView.docsCountText}
              </span>{' '}
              л.
            </div>

            <p className="text-justify indent-5 sm:indent-8">
              Подтверждаю достоверность представленных сведений и документов. Обязуюсь уведомить о
              наличии оснований для отказа или изменения состава семьи в установленный
              законодательством срок.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {/* Правый верхний гриф строго по Приложению 1 (Пост. № 952) */}
            <div className="text-right text-[9.5px] sm:text-[10.5px] leading-tight text-[#222]">
              <div>Приложение 1</div>
              <div>к Положению о порядке назначения</div>
              <div>и выплаты государственных пособий</div>
              <div>семьям, воспитывающим детей</div>
              <div>(в редакции постановления Совета</div>
              <div>Министров Республики Беларусь</div>
              <div>12.12.2017 № 952)</div>
              <div className="mt-1.5 font-medium">Форма</div>
            </div>

            {/* Правая шапка */}
            <div className="ml-[12%] sm:ml-[42%] pt-1 pb-2 space-y-0.5">
              <div className="leading-snug mb-1">
                В комиссию по назначению государственных пособий семьям, воспитывающим детей, и
                пособий по временной нетрудоспособности
              </div>

              <PaperFieldLine
                value={fieldsView.authorityLine}
                caption="(наименование государственного органа, организации)"
              />

              <div className="flex items-end gap-1.5">
                <span>от</span>
                <div className="flex-1 min-h-[17px] border-b border-[#222] px-1 break-words">
                  {fieldsView.applicantNameLine || '\u00A0'}
                </div>
                <span>,</span>
              </div>
              <div className="text-[9px] sm:text-[9.5px] italic text-center text-[#333] leading-tight">
                (фамилия, собственное имя, отчество (если таковое имеется) заявителя)
              </div>

              <div className="flex items-end gap-1.5 flex-wrap pt-0.5">
                <span>проживающей(-его)</span>
                <div className="flex-1 min-w-[120px] min-h-[17px] border-b border-[#222] px-1 break-words">
                  {fieldsView.addressLine || '\u00A0'}
                </div>
                <span>,</span>
              </div>

              <PaperFieldLine
                value={fieldsView.passportLine1}
                caption="(данные документа, удостоверяющего личность:"
              />
              <PaperFieldLine caption="вид документа, серия (при наличии), номер," />
              <PaperFieldLine
                value={fieldsView.passportLine2}
                caption="дата выдачи, наименование (код) государственного органа,"
              />
              <PaperFieldLine
                value={fieldsView.passportLine3}
                caption="его выдавшего, идентификационный номер (при наличии))"
              />
            </div>

            {/* Центрированный заголовок */}
            <div className="text-center py-2">
              <div className="font-bold text-[12.5px] sm:text-[13.5px] tracking-wide">
                ЗАЯВЛЕНИЕ
              </div>
              <div className="font-bold text-[11px] sm:text-[12px]">
                о назначении государственных пособий семьям, воспитывающим детей
              </div>
            </div>

            {/* Прошу назначить */}
            <div>
              <div className="flex items-end gap-1.5 flex-wrap">
                <span>Прошу назначить</span>
                <div className="flex-1 min-w-[160px] min-h-[17px] border-b border-[#222] px-1 break-words">
                  {fieldsView.benefitsLine}
                </div>
              </div>
              <div className="text-[9px] sm:text-[9.5px] italic text-center text-[#333] leading-tight mt-0.5">
                (указываются виды
              </div>
              <PaperFieldLine caption="государственных пособий)" />
            </div>

            {/* 3 строки сведений о детях */}
            <div className="space-y-0.5">
              <PaperFieldLine
                value={fieldsView.childLine1}
                caption="(фамилия, собственное имя, отчество (если таковое имеется), дата рождения ребенка и идентификационный номер (при наличии))"
                suffix=","
              />
              <PaperFieldLine
                caption="(фамилия, собственное имя, отчество (если таковое имеется), дата рождения ребенка и идентификационный номер (при наличии))"
                suffix=","
              />
              <PaperFieldLine
                caption="(фамилия, собственное имя, отчество (если таковое имеется), дата рождения ребенка и идентификационный номер (при наличии))"
                suffix=","
              />
            </div>

            {/* Уход за ребёнком до 3 лет */}
            <div className="pt-1">
              <div className="mb-0.5">
                Сообщаю, что уход за ребенком в возрасте до 3 лет осуществляет:
              </div>
              <PaperFieldLine
                value={fieldsView.caretakerLine}
                caption="(фамилия, собственное имя, отчество (если таковое имеется) лица,"
                suffix=","
              />
              <PaperFieldLine
                caption="осуществляющего уход за ребенком, идентификационный номер, указанный в документе, удостоверяющем личность этого лица (при наличии), родственные отношения с ребенком)"
                suffix="."
              />
            </div>

            {/* Дополнительная занятость */}
            <div className="pt-1">
              <div className="flex items-end gap-1.5 flex-wrap">
                <span>
                  Одновременно представляю следующие сведения о дополнительной занятости в период
                  осуществления ухода за ребенком в возрасте до 3 лет:
                </span>
                <div className="flex-1 min-w-[160px] min-h-[17px] border-b border-[#222] px-1 break-words">
                  {fieldsView.employmentLine}
                </div>
              </div>
              <div className="text-[9px] sm:text-[9.5px] italic text-center text-[#333] leading-tight mt-0.5">
                (указывается дополнительный
              </div>
              <PaperFieldLine caption="вид деятельности лица, осуществляющего уход за ребенком в возрасте до 3 лет)" />
            </div>

            {/* Сведения о родителях */}
            <p className="text-justify indent-5 sm:indent-8 pt-1">
              Дополнительно сообщаю сведения о родителях ребенка в возрасте до 3 лет (матери
              (мачехе) в полной семье, родителе в неполной семье), усыновителе (удочерителе)
              ребенка в возрасте до 3 лет либо о родителях ребенка-инвалида в возрасте до 18 лет
              (матери (мачехе), отце (отчиме) в полной семье, родителе в неполной семье),
              усыновителе (удочерителе), опекуне (попечителе) ребенка-инвалида в возрасте до 18 лет
              (при обращении за назначением пособия по уходу за ребенком в возрасте до 3 лет или
              пособия по уходу за ребенком-инвалидом в возрасте до 18 лет в соответствии с пунктом
              2 статьи 12, пунктом 3 статьи 18 Закона:
            </p>
            <div className="space-y-0.5">
              <PaperFieldLine
                value={fieldsView.parentsLine1}
                caption="(фамилия, собственное имя, отчество (если таковое имеется) указанных лиц,"
                suffix=","
              />
              <PaperFieldLine
                value={fieldsView.parentsLine2}
                caption="идентификационный номер, указанный в документе, удостоверяющем их личность"
                suffix=","
              />
              <PaperFieldLine
                value={fieldsView.parentsLine3}
                caption="(при наличии), родственные отношения с ребенком)"
              />
            </div>

            {/* Приложение документов */}
            <div className="pt-1">
              К заявлению прилагаю документы на{' '}
              <span className="inline-block min-w-[36px] border-b border-[#222] text-center px-1">
                {fieldsView.docsCountText}
              </span>{' '}
              л.
            </div>

            {/* Обязательные правовые абзацы */}
            <p className="text-justify indent-5 sm:indent-8">
              Подтверждаю, что ребенок (дети) воспитывается (воспитываются) в моей семье, проживает
              (проживают) в Республике Беларусь, не обучается (не обучаются) в дневной форме
              получения образования за пределами Республики Беларусь, не находится (не находятся)
              в учреждении образования с круглосуточным режимом пребывания, учреждении социального
              обслуживания, осуществляющем стационарное социальное обслуживание, детском
              интернатном учреждении, доме ребенка, приемной семье, детском доме семейного типа,
              учреждении образования с получением государственного обеспечения, доме ребенка
              исправительной колонии, учреждении уголовно-исполнительной системы.
            </p>
            <p className="text-justify indent-5 sm:indent-8">
              Обязуюсь в пятидневный срок сообщить сведения о своей дополнительной занятости,
              изменениях в составе семьи и занятости ее членов, зачислении ребенка (детей) в
              учреждение образования с круглосуточным режимом пребывания, учреждение социального
              обслуживания, осуществляющее стационарное социальное обслуживание, об отобрании
              ребенка (детей) из семьи, лишении родительских прав, выезде ребенка за пределы
              Республики Беларусь сроком более чем на два месяца, проживании ребенка (детей) более
              183 дней в году и (или) обучении в дневной форме получения образования за пределами
              Республики Беларусь, предоставлении матери ребенка отпуска по беременности и родам
              (в случае если другое лицо находится в отпуске по уходу за ребенком до достижения им
              возраста 3 лет (отпуске по уходу за детьми, предоставляемом по месту службы) или им
              приостановлена соответствующая деятельность в связи с уходом за ребенком в возрасте
              до 3 лет) и других обстоятельствах, влекущих прекращение выплаты государственного
              пособия или изменение его размера.
            </p>
            <p className="text-justify indent-5 sm:indent-8">
              Об ответственности за непредставление, несвоевременное представление сведений,
              влияющих на право на государственное пособие или изменение его размера, либо
              представление ложной информации, недостоверных (поддельных) документов
              предупрежден(а).
            </p>
          </div>
        )}

        {/* Подпись заявителя */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pt-4">
          <div className="whitespace-nowrap">
            <span className="inline-block min-w-[26px] border-b border-[#222] text-center px-1">
              {fieldsView.todayDay}
            </span>{' '}
            <span className="inline-block min-w-[82px] border-b border-[#222] text-center px-1">
              {fieldsView.todayMonth}
            </span>{' '}
            20
            <span className="inline-block min-w-[24px] border-b border-[#222] text-center px-1">
              {fieldsView.todayYearShort}
            </span>{' '}
            г.
          </div>
          <div className="w-full sm:w-[42%]">
            <PaperFieldLine caption="(подпись)" />
          </div>
        </div>

        {/* Служебный блок «Документы приняты» */}
        <div className="pt-4 mt-3 border-t border-dashed border-[#DDD] space-y-1.5">
          <div>Документы приняты</div>
          <div>
            № <span className="inline-block min-w-[120px] border-b border-[#222]">&nbsp;</span>
          </div>
          <div>
            <span className="inline-block min-w-[26px] border-b border-[#222]">&nbsp;</span>{' '}
            <span className="inline-block min-w-[82px] border-b border-[#222]">&nbsp;</span>{' '}
            20<span className="inline-block min-w-[24px] border-b border-[#222]">&nbsp;</span> г.
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <PaperFieldLine caption="(фамилия, инициалы специалиста)" />
            <PaperFieldLine caption="(подпись)" />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/45 backdrop-blur-sm flex items-end lg:items-center justify-center lg:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full lg:max-w-5xl bg-[#FFFDF9] border border-[#F0E4D7] rounded-t-[28px] lg:rounded-[32px] shadow-2xl max-h-[94dvh] lg:max-h-[90vh] flex flex-col overflow-hidden text-[#283D38]"
      >
        {/* Мобильная полоска свайпа */}
        <div className="w-10 h-1 bg-[#D6C7B8] rounded-full mx-auto mt-2.5 lg:hidden shrink-0" />

        {/* Шапка модалки */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-[#F0E4D7] bg-gradient-to-r from-[#FFFDF9] via-[#FDF6EE] to-[#EAF4ED]/50 shrink-0 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-[#EAF5F0] border border-[#D5E8D8] text-[#208253] flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-lg font-extrabold text-[#1E3029] leading-tight truncate">
                  Заявление в «Одно окно» и справки
                </h2>
                <p className="text-[11px] sm:text-xs text-[#6B7C77] truncate">
                  Разово {formatMoneyByn(results.lumpSum)} • Ежемесячно {formatMoneyByn(results.monthlyTotal)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#F5ECE1] hover:bg-[#EADDCF] text-[#283D38] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              title="Закрыть"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Выбор типа заявления при 3+ детях */}
          {params.childOrder === '3+' && (
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#F5ECE1] rounded-2xl text-[11px] font-bold">
              <button
                type="button"
                onClick={() => handleKindChange('benefits')}
                className={`py-1.5 px-2 rounded-xl transition-all cursor-pointer truncate ${
                  effectiveKind === 'benefits'
                    ? 'bg-white text-[#208253] shadow-sm'
                    : 'text-[#6B7C77] hover:text-[#1E3029]'
                }`}
              >
                Пособия (Пост. № 569)
              </button>
              <button
                type="button"
                onClick={() => handleKindChange('family_capital')}
                className={`py-1.5 px-2 rounded-xl transition-all cursor-pointer truncate ${
                  effectiveKind === 'family_capital'
                    ? 'bg-white text-[#C56557] shadow-sm'
                    : 'text-[#6B7C77] hover:text-[#1E3029]'
                }`}
              >
                Семейный капитал 31 480 (№ 128)
              </button>
            </div>
          )}

          {/* Мобильные 3 вкладки (< lg) */}
          <div className="grid grid-cols-3 gap-1.5 bg-[#F5ECE1] p-1 rounded-2xl text-[11px] font-bold lg:hidden">
            <button
              type="button"
              onClick={() => setMobileTab('form')}
              className={`py-2 px-1 rounded-xl transition-all cursor-pointer truncate ${
                mobileTab === 'form'
                  ? 'bg-[#208253] text-white shadow-sm'
                  : 'text-[#6B7C77]'
              }`}
            >
              1. Данные
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('docs')}
              className={`py-2 px-1 rounded-xl transition-all cursor-pointer truncate ${
                mobileTab === 'docs'
                  ? 'bg-[#208253] text-white shadow-sm'
                  : 'text-[#6B7C77]'
              }`}
            >
              2. Справки ({checklist.length})
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('preview')}
              className={`py-2 px-1 rounded-xl transition-all cursor-pointer truncate ${
                mobileTab === 'preview'
                  ? 'bg-[#208253] text-white shadow-sm'
                  : 'text-[#6B7C77]'
              }`}
            >
              3. Бланк
            </button>
          </div>
        </div>

        {/* Основная область: 1 колонка на мобиле, 2 колонки на десктопе */}
        <div className="flex-1 overflow-hidden flex flex-col lg:grid lg:grid-cols-12">
          {/* Мобильный контент по активной вкладке */}
          <div className="flex-1 overflow-y-auto px-4 py-4 lg:hidden">
            {mobileTab === 'form' && renderFormFields()}
            {mobileTab === 'docs' && renderChecklist()}
            {mobileTab === 'preview' && renderPaperPreview()}
          </div>

          {/* Десктоп: левая колонка (данные / справки) */}
          <div className="hidden lg:flex lg:col-span-5 border-r border-[#F0E4D7] flex-col overflow-hidden bg-[#FFFDF9]">
            <div className="px-5 pt-4 pb-2 shrink-0">
              <div className="grid grid-cols-2 gap-1.5 bg-[#F5ECE1] p-1 rounded-2xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setDesktopLeftTab('form')}
                  className={`py-2 px-3 rounded-xl transition-all cursor-pointer ${
                    desktopLeftTab === 'form'
                      ? 'bg-white text-[#208253] shadow-sm'
                      : 'text-[#6B7C77] hover:text-[#1E3029]'
                  }`}
                >
                  Данные заявления
                </button>
                <button
                  type="button"
                  onClick={() => setDesktopLeftTab('docs')}
                  className={`py-2 px-3 rounded-xl transition-all cursor-pointer ${
                    desktopLeftTab === 'docs'
                      ? 'bg-white text-[#208253] shadow-sm'
                      : 'text-[#6B7C77] hover:text-[#1E3029]'
                  }`}
                >
                  Список справок ({collectedCount}/{checklist.length})
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-3">
              {desktopLeftTab === 'form' ? renderFormFields() : renderChecklist()}
            </div>
          </div>

          {/* Десктоп: правая колонка (живой лист А4) */}
          <div className="hidden lg:flex lg:col-span-7 flex-col overflow-hidden bg-[#FAF4ED]/65">
            <div className="flex-1 overflow-y-auto p-6">
              {renderPaperPreview()}
            </div>
          </div>
        </div>

        {/* Нижняя панель действий */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-[#F0E4D7] bg-[#FFFDF9] shrink-0 space-y-2">
          {(savedDocId || printFallbackHint || earnedHeartsToast) && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] px-1">
              {savedDocId && (
                <span className="text-[#208253] font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Черновик сохранён в «Мои документы»</span>
                  {earnedHeartsToast && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FDEBE7] text-[#C56557]">
                      <Sparkles className="w-3 h-3" /> +10 сердечек
                    </span>
                  )}
                </span>
              )}
              {printFallbackHint && (
                <span className="text-[#8E5B4B] font-semibold">
                  Браузер заблокировал окно печати — файл бланка скачан на устройство.
                </span>
              )}
              {savedDocId && (
                <Link
                  href="/documents"
                  onClick={onClose}
                  className="inline-flex items-center gap-1 font-bold text-[#208253] hover:underline"
                >
                  <span>Открыть «Мои документы»</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              )}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <button
              type="button"
              onClick={handlePrintOrPdf}
              className="sm:flex-1 py-3 px-4 rounded-2xl bg-[#208253] hover:bg-[#196942] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>Распечатать / Сохранить PDF</span>
            </button>

            <div className="grid grid-cols-2 sm:flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyText}
                className="py-3 px-3.5 rounded-2xl bg-[#F5ECE1] hover:bg-[#EADDCF] text-[#283D38] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#208253] shrink-0" />
                    <span className="text-[#208253]">Скопировано</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 shrink-0" />
                    <span>Копировать</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSaveToDocuments}
                className="py-3 px-3.5 rounded-2xl bg-[#EAF4ED] hover:bg-[#DCEEE2] border border-[#D5E8D8] text-[#245B49] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <FolderPlus className="w-4 h-4 shrink-0" />
                <span>В документы</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
