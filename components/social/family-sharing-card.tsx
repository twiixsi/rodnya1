'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  Plus,
  Copy,
  Check,
  Trash2,
  CheckCircle2,
  Circle,
  Calendar,
  Heart,
  X,
  ArrowRight,
  UserPlus,
} from 'lucide-react';
import { useApp } from '@/lib/context/app-context';
import {
  RELATION_LABELS,
  TASK_CATEGORY_LABELS,
} from '@/lib/constants/social-guide';
import { FamilyPartner, FamilyTask } from '@/types';

interface FamilySharingCardProps {
  showCalendarLink?: boolean;
}

export function FamilySharingCard({
  showCalendarLink = true,
}: FamilySharingCardProps) {
  const {
    familyPartners,
    inviteFamilyPartner,
    joinFamilyByCode,
    removeFamilyPartner,
    familyTasks,
    addFamilyTask,
    toggleFamilyTask,
    deleteFamilyTask,
  } = useApp();

  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joinStatus, setJoinStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [joiningFamily, setJoiningFamily] = useState(false);

  const handleJoinFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCodeInput.trim()) return;
    setJoiningFamily(true);
    setJoinStatus(null);
    const res = await joinFamilyByCode(joinCodeInput);
    setJoinStatus({ ok: res.ok, message: res.message });
    if (res.ok) setJoinCodeInput('');
    setJoiningFamily(false);
  };

  const [showInviteForm, setShowInviteForm] = useState(false);
  const [relation, setRelation] =
    useState<FamilyPartner['relation']>('father');
  const [partnerName, setPartnerName] = useState('');
  const [partnerPhone, setPartnerPhone] = useState('');
  const [permCalendar, setPermCalendar] = useState(true);
  const [permTasks, setPermTasks] = useState(true);
  const [permDocs, setPermDocs] = useState(false);
  const [justInvited, setJustInvited] = useState<FamilyPartner | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [taskTitle, setTaskTitle] = useState('');
  const [taskAssignee, setTaskAssignee] = useState('Папа (супруг)');
  const [taskCategory, setTaskCategory] =
    useState<FamilyTask['category']>('household');

  const assigneeOptions = useMemo(() => {
    const base = ['Мама', 'Папа (супруг)', 'Бабушка'];
    const dynamic = familyPartners.map((p) => p.name);
    return Array.from(new Set([...base, ...dynamic]));
  }, [familyPartners]);

  const handleCopyInvite = async (partner: FamilyPartner) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://rodnya.by';
    const inviteUrl = `${origin}/register?invite=${partner.inviteCode}`;
    const message = `Присоединяйся к нашему семейному профилю «Родныя»: ${inviteUrl} (код доступа: ${partner.inviteCode})`;
    try {
      await navigator.clipboard.writeText(message);
      setCopiedId(partner.id);
      setTimeout(() => {
        setCopiedId((cur) => (cur === partner.id ? null : cur));
      }, 2000);
    } catch {
      // Игнорируем отказ буфера обмена
    }
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerName.trim()) return;

    const created = inviteFamilyPartner({
      name: partnerName.trim(),
      relation,
      phone: partnerPhone.trim() || undefined,
      permissions: {
        calendar: permCalendar,
        tasks: permTasks,
        documents: permDocs,
      },
    });

    setJustInvited(created);
    setPartnerName('');
    setPartnerPhone('');
    setShowInviteForm(false);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    addFamilyTask({
      title: taskTitle.trim(),
      assignee: taskAssignee,
      category: taskCategory,
    });
    setTaskTitle('');
  };

  return (
    <div className="bg-white rounded-[28px] p-4 sm:p-5 border border-[#EFE5DB] shadow-sm space-y-4">
      {/* Шапка */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#EAF1E8] text-[#208253] flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-sm text-[#1E3029] leading-tight">
              Семейный профиль для двоих
            </h3>
            <p className="text-[11px] text-[#6B7C77] leading-snug mt-0.5">
              Общий календарь врачей и совместные бытовые задачи
            </p>
          </div>
        </div>

        <span className="text-[10.5px] font-semibold bg-[#EAF1E8] text-[#208253] px-2.5 py-1 rounded-full shrink-0">
          {familyPartners.length > 0
            ? `Участников: ${familyPartners.length + 1}`
            : 'Доступ 2+'}
        </span>
      </div>

      {/* Подтверждение свежего приглашения */}
      {justInvited && (
        <div className="p-3 rounded-2xl bg-[#EAF4ED] border border-[#C6E2CF] space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-[#1E5D42]">
              Приглашение для «{justInvited.name}» создано!
            </span>
            <button
              type="button"
              onClick={() => setJustInvited(null)}
              className="p-1 rounded-lg hover:bg-white/70 text-[#556862] cursor-pointer"
              aria-label="Скрыть уведомление"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-xl px-3 py-2 border border-[#D4E9DA]">
            <div>
              <span className="text-[10px] text-[#6B7C77] block">
                Код подключения
              </span>
              <span className="font-mono font-extrabold text-[#1E3029]">
                {justInvited.inviteCode}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopyInvite(justInvited)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#208253] hover:bg-[#196b44] text-white text-[11px] font-bold transition-colors cursor-pointer"
            >
              {copiedId === justInvited.id ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Скопировано</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Скопировать приглашение</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Список подключённых и приглашённых близких */}
      {familyPartners.length === 0 ? (
        <div className="p-3.5 rounded-2xl bg-[#FAF5EF] border border-dashed border-[#DFD1C2] text-xs text-[#556862] leading-relaxed">
          Подключите папу или бабушку: они увидят расписание врачей и прививок, а также помогут с общими задачами по дому.
        </div>
      ) : (
        <div className="space-y-2">
          {familyPartners.map((partner) => {
            const initial = partner.name.trim().charAt(0).toUpperCase() || 'С';
            const perms = [
              partner.permissions.calendar && 'Календарь',
              partner.permissions.tasks && 'Задачи',
              partner.permissions.documents && 'Документы',
            ].filter(Boolean) as string[];

            return (
              <div
                key={partner.id}
                className="p-3 rounded-2xl bg-[#FAF5EF] border border-[#F0E4D7] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#EAF1E8] border border-[#D4E5D8] text-[#208253] font-extrabold text-sm flex items-center justify-center shrink-0">
                    {initial}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-xs text-[#1E3029] truncate">
                        {partner.name}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          partner.status === 'connected'
                            ? 'bg-[#EAF1E8] text-[#208253]'
                            : 'bg-[#FEF3C7] text-[#B45309]'
                        }`}
                      >
                        {RELATION_LABELS[partner.relation]} •{' '}
                        {partner.status === 'connected'
                          ? 'подключён'
                          : 'приглашён'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      {perms.map((p) => (
                        <span
                          key={p}
                          className="text-[10px] px-2 py-0.5 rounded-md bg-white border border-[#E8DDD1] text-[#556862]"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopyInvite(partner)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#F0E4D7] border border-[#E8DDD1] text-[10.5px] font-semibold text-[#283D38] transition-colors cursor-pointer"
                    title="Скопировать код доступа"
                  >
                    {copiedId === partner.id ? (
                      <>
                        <Check className="w-3 h-3 text-[#208253]" />
                        <span className="text-[#208253]">Скопировано</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>{partner.inviteCode}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFamilyPartner(partner.id)}
                    className="p-1.5 rounded-xl text-[#8C9C96] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    title="Удалить доступ"
                    aria-label={`Удалить ${partner.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Кнопка и форма приглашения */}
      {!showInviteForm ? (
        <button
          type="button"
          onClick={() => setShowInviteForm(true)}
          className="w-full py-2.5 px-3 rounded-2xl border border-dashed border-[#208253]/40 bg-[#EAF1E8]/40 hover:bg-[#EAF1E8] text-[#208253] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Пригласить близкого (папа, бабушка)</span>
        </button>
      ) : (
        <form
          onSubmit={handleInviteSubmit}
          className="p-3.5 rounded-2xl bg-[#FAF5EF] border border-[#E9DACB] space-y-3 text-xs"
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#1E3029]">
              Новое семейное приглашение
            </span>
            <button
              type="button"
              onClick={() => setShowInviteForm(false)}
              className="p-1 rounded-lg hover:bg-white text-[#6B7C77] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-semibold text-[#556862] block mb-1">
                Кто это в семье?
              </label>
              <select
                value={relation}
                onChange={(e) =>
                  setRelation(e.target.value as FamilyPartner['relation'])
                }
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D2C0] text-[#1E3029] focus:outline-none focus:border-[#34785D]"
              >
                <option value="father">Папа (супруг)</option>
                <option value="grandmother">Бабушка</option>
                <option value="grandfather">Дедушка</option>
                <option value="guardian">Близкий родственник</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#556862] block mb-1">
                Имя
              </label>
              <input
                type="text"
                required
                placeholder="Например, Алексей или Татьяна"
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D2C0] text-[#1E3029] focus:outline-none focus:border-[#34785D]"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#556862] block mb-1">
              Телефон (необязательно)
            </label>
            <input
              type="tel"
              placeholder="+375 (29) 000-00-00"
              value={partnerPhone}
              onChange={(e) => setPartnerPhone(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D2C0] text-[#1E3029] focus:outline-none focus:border-[#34785D]"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold text-[#556862] block">
              Доступные разделы:
            </span>
            <div className="flex flex-wrap gap-3 text-[11px] text-[#283D38]">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={permCalendar}
                  onChange={(e) => setPermCalendar(e.target.checked)}
                  className="accent-[#208253]"
                />
                <span>Календарь врачей</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={permTasks}
                  onChange={(e) => setPermTasks(e.target.checked)}
                  className="accent-[#208253]"
                />
                <span>Бытовые задачи</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={permDocs}
                  onChange={(e) => setPermDocs(e.target.checked)}
                  className="accent-[#208253]"
                />
                <span>Справки и документы</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#208253] hover:bg-[#196b44] text-white font-bold transition-colors cursor-pointer"
          >
            Создать приглашение и код доступа
          </button>
        </form>
      )}

      {/* Присоединиться к существующей семье по коду */}
      <form onSubmit={handleJoinFamily} className="pt-2 border-t border-[#F0E4D7] space-y-2 text-xs">
        <span className="font-bold text-[#1E3029] block text-[11px]">
          Есть код приглашения от близкого?
        </span>
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            placeholder="Введите код, напр. RODNYA-4821"
            value={joinCodeInput}
            onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
            className="min-w-0 flex-1 px-3 py-2 rounded-xl bg-[#FAF5EF] border border-[#E9DACB] text-[#1E3029] font-mono uppercase placeholder:font-sans placeholder:normal-case placeholder:text-[#8C9C96] focus:outline-none focus:border-[#34785D]"
          />
          <button
            type="submit"
            disabled={joiningFamily || !joinCodeInput.trim()}
            className="px-3 py-2 rounded-xl bg-[#208253] hover:bg-[#196b44] disabled:opacity-45 text-white font-bold shrink-0 transition-colors cursor-pointer"
          >
            {joiningFamily ? '...' : 'Подключиться'}
          </button>
        </div>
        {joinStatus && (
          <p className={`text-[11px] font-medium ${joinStatus.ok ? 'text-[#208253]' : 'text-red-600'}`}>
            {joinStatus.message}
          </p>
        )}
      </form>

      {/* Секция общих бытовых задач */}
      <div className="pt-3 border-t border-[#F0E4D7] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-xs text-[#1E3029]">
            Общие задачи семьи ({familyTasks.filter((t) => !t.completed).length} активных)
          </span>
          <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#C56557] bg-[#FEECEB] px-2 py-0.5 rounded-full">
            <Heart className="w-3 h-3 fill-[#E58A7D] text-[#E58A7D]" />
            <span>+5 за задачу</span>
          </span>
        </div>

        <form onSubmit={handleAddTask} className="space-y-2 text-xs">
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              placeholder="Новая задача: купить подгузники, отвести на плавание..."
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              className="min-w-0 flex-1 px-3 py-2 rounded-xl bg-[#FAF5EF] border border-[#E9DACB] text-[#1E3029] placeholder:text-[#8C9C96] focus:outline-none focus:border-[#34785D]"
            />
            <button
              type="submit"
              disabled={!taskTitle.trim()}
              className="px-3 py-2 rounded-xl bg-[#34785D] hover:bg-[#245B49] disabled:opacity-45 text-white font-bold shrink-0 inline-flex items-center gap-1 transition-colors cursor-pointer"
              title="Добавить задачу"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Добавить</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={taskAssignee}
              onChange={(e) => setTaskAssignee(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl bg-[#FAF5EF] border border-[#E9DACB] text-[11px] text-[#283D38] focus:outline-none focus:border-[#34785D]"
            >
              {assigneeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  Ответственный: {opt}
                </option>
              ))}
            </select>

            <select
              value={taskCategory}
              onChange={(e) =>
                setTaskCategory(e.target.value as FamilyTask['category'])
              }
              className="w-full px-2.5 py-1.5 rounded-xl bg-[#FAF5EF] border border-[#E9DACB] text-[11px] text-[#283D38] focus:outline-none focus:border-[#34785D]"
            >
              {Object.entries(TASK_CATEGORY_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  Тема: {label}
                </option>
              ))}
            </select>
          </div>
        </form>

        {familyTasks.length === 0 ? (
          <p className="text-[11px] text-[#8C9C96] py-1">
            Добавьте первую задачу — за выполнение начислим +5 сердечек.
          </p>
        ) : (
          <div className="space-y-1.5 max-h-60 overflow-y-auto pr-0.5">
            {familyTasks.map((task) => (
              <div
                key={task.id}
                className={`p-2.5 rounded-xl border flex items-start justify-between gap-2 transition-colors ${
                  task.completed
                    ? 'bg-[#F3F7F4] border-[#DCE9DF] opacity-75'
                    : 'bg-[#FAF5EF] border-[#F0E4D7]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleFamilyTask(task.id)}
                  className="flex items-start gap-2 min-w-0 flex-1 text-left cursor-pointer"
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-[#208253] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-[#9AA9A3] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 space-y-1">
                    <span
                      className={`text-xs font-medium block leading-snug ${
                        task.completed
                          ? 'line-through text-[#6B7C77]'
                          : 'text-[#1E3029]'
                      }`}
                    >
                      {task.title}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                      <span className="px-2 py-0.5 rounded-md bg-white border border-[#E8DDD1] text-[#283D38] font-semibold">
                        {task.assignee}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-white border border-[#E8DDD1] text-[#6B7C77]">
                        {TASK_CATEGORY_LABELS[task.category]}
                      </span>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => deleteFamilyTask(task.id)}
                  className="p-1 rounded-lg text-[#8C9C96] hover:text-red-600 hover:bg-red-50 shrink-0 cursor-pointer"
                  aria-label="Удалить задачу"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showCalendarLink && (
        <Link
          href="/family"
          className="pt-2.5 border-t border-[#F0E4D7] flex items-center justify-between text-xs font-bold text-[#208253] hover:underline"
        >
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>Общий календарь врачей и развития</span>
          </span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  );
}
