'use client';

import React, { useEffect, useState } from 'react';
import {
  Heart,
  X,
  MapPin,
  Ticket,
  Copy,
  Check,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '@/lib/context/app-context';
import { PARTNER_REWARDS } from '@/lib/constants/social-guide';
import { PartnerReward, RedeemedReward } from '@/types';

interface HeartsRewardsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HeartsRewardsModal({ isOpen, onClose }: HeartsRewardsModalProps) {
  const { heartsBalance, redeemedRewards, redeemPartnerReward } = useApp();
  const [activeTab, setActiveTab] = useState<'catalog' | 'my_codes'>('catalog');
  const [lastRedeemed, setLastRedeemed] = useState<RedeemedReward | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setLastRedeemed(null);
      setFeedbackError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleRedeem = (reward: PartnerReward) => {
    setFeedbackError(null);
    const res = redeemPartnerReward(reward);
    if (!res.ok) {
      setFeedbackError(res.message || 'Недостаточно сердечек');
      return;
    }
    if (res.redeemed) {
      setLastRedeemed(res.redeemed);
    }
  };

  const handleCopyCode = async (item: RedeemedReward) => {
    try {
      await navigator.clipboard.writeText(item.promoCode);
      setCopiedCodeId(item.id);
      setTimeout(() => {
        setCopiedCodeId((cur) => (cur === item.id ? null : cur));
      }, 2000);
    } catch {
      // Игнорируем ошибку буфера обмена
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-[#FFFDF9] rounded-3xl max-w-lg w-full max-h-[90dvh] flex flex-col border border-[#F0E4D7] shadow-2xl overflow-hidden">
        {/* Шапка */}
        <div className="shrink-0 bg-gradient-to-r from-[#FEECEB] to-[#FFF9F5] p-4 sm:p-5 border-b border-[#F0E4D7] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white border border-[#F8DDD4] flex items-center justify-center shrink-0 shadow-sm">
                <Heart className="w-5 h-5 fill-[#E58A7D] text-[#E58A7D]" />
              </div>
              <div className="min-w-0">
                <h3 className="font-extrabold text-sm sm:text-base text-[#1E3029] truncate">
                  Бонусные «Сердечки» и скидки
                </h3>
                <p className="text-[11px] text-[#6B7C77] truncate">
                  Обмен баллов у партнёров Гомеля (Сельмаш) и Беларуси
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/80 text-[#6B7C77] shrink-0 cursor-pointer"
              aria-label="Закрыть окно"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Текущий баланс */}
          <div className="bg-white rounded-2xl px-3.5 py-2.5 border border-[#F3DDD5] flex items-center justify-between">
            <span className="text-xs font-semibold text-[#556862]">
              Доступный баланс:
            </span>
            <span className="text-base font-black text-[#C56557]">
              {heartsBalance} ❤️
            </span>
          </div>

          {/* Вкладки */}
          <div className="grid grid-cols-2 gap-1.5 bg-[#F4ECE3] p-1 rounded-2xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveTab('catalog')}
              className={`py-2 px-3 rounded-xl transition-colors cursor-pointer ${
                activeTab === 'catalog'
                  ? 'bg-white text-[#1E3029] shadow-sm'
                  : 'text-[#6B7C77] hover:text-[#1E3029]'
              }`}
            >
              Скидки партнёров ({PARTNER_REWARDS.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('my_codes')}
              className={`py-2 px-3 rounded-xl transition-colors cursor-pointer ${
                activeTab === 'my_codes'
                  ? 'bg-white text-[#1E3029] shadow-sm'
                  : 'text-[#6B7C77] hover:text-[#1E3029]'
              }`}
            >
              Мои промокоды ({redeemedRewards.length})
            </button>
          </div>
        </div>

        {/* Основной скроллируемый контент */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {lastRedeemed && (
            <div className="p-3.5 rounded-2xl bg-[#EAF4ED] border border-[#C3E0CC] space-y-2 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[#1E5D42] font-bold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Промокод «{lastRedeemed.discountLabel}» активирован!</span>
                </div>
                <button
                  type="button"
                  onClick={() => setLastRedeemed(null)}
                  className="p-0.5 rounded text-[#556862] hover:bg-white/70 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[11px] text-[#283D38]">{lastRedeemed.partnerName}</p>
              <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-[#D4E8DA]">
                <span className="font-mono font-extrabold text-sm text-[#1E3029]">
                  {lastRedeemed.promoCode}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyCode(lastRedeemed)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#208253] text-white text-[11px] font-bold cursor-pointer"
                >
                  {copiedCodeId === lastRedeemed.id ? (
                    <>
                      <Check className="w-3 h-3" />
                      <span>Скопировано</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Копировать</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {feedbackError && (
            <div className="p-3 rounded-2xl bg-[#FFF4EC] border border-[#F2D5C2] flex items-center justify-between gap-2 text-xs text-[#8E4A3E]">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-[#C56557]" />
                <span>{feedbackError}</span>
              </div>
              <button
                type="button"
                onClick={() => setFeedbackError(null)}
                className="p-1 rounded hover:bg-[#F5E2D3] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {activeTab === 'catalog' ? (
            <>
              <div className="space-y-2.5">
                {PARTNER_REWARDS.map((reward) => {
                  const canAfford = heartsBalance >= reward.costHearts;
                  const missing = reward.costHearts - heartsBalance;

                  return (
                    <div
                      key={reward.id}
                      className="p-3.5 rounded-2xl bg-white border border-[#EFE5DB] shadow-sm space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FAF5EF] border border-[#E9DACB] text-[#556862]">
                              {reward.badge}
                            </span>
                            <span className="text-xs font-extrabold text-[#1E3029]">
                              {reward.partnerName}
                            </span>
                          </div>
                          <h4 className="font-bold text-xs sm:text-sm text-[#283D38] pt-0.5">
                            {reward.title}
                          </h4>
                        </div>

                        <span className="px-2.5 py-1 rounded-xl bg-[#FEECEB] text-[#C56557] font-black text-xs shrink-0">
                          {reward.discountLabel}
                        </span>
                      </div>

                      <p className="text-[11px] text-[#556862] leading-relaxed">
                        {reward.description}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#F6F0E8]">
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#6B7C77]">
                          <MapPin className="w-3.5 h-3.5 text-[#34785D] shrink-0" />
                          <span>{reward.city}</span>
                        </span>

                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => handleRedeem(reward)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors shrink-0 ${
                            canAfford
                              ? 'bg-[#208253] hover:bg-[#196b44] text-white cursor-pointer'
                              : 'bg-[#F3EDE5] text-[#8C9C96] cursor-not-allowed'
                          }`}
                        >
                          {canAfford
                            ? `Обменять за ${reward.costHearts} ❤️`
                            : `Нужно ещё ${missing} ❤️`}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Подсказка как копить */}
              <div className="p-3.5 rounded-2xl bg-[#FAF5EF] border border-[#EFE5DB] space-y-2 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-[#1E3029]">
                  <Sparkles className="w-4 h-4 text-[#208253]" />
                  <span>Как копить «Сердечки»:</span>
                </div>
                <ul className="space-y-1 text-[11px] text-[#556862]">
                  <li>• Полив семейного дерева в кабинете — <b>+10 ❤️</b></li>
                  <li>• Сбор сумки в роддом (раздел «Здоровье») — <b>+20 ❤️</b></li>
                  <li>• Формирование и сохранение заявления «Одно окно» — <b>+10 ❤️</b></li>
                  <li>• Выполнение общей семейной задачи — <b>+5 ❤️</b></li>
                </ul>
              </div>
            </>
          ) : redeemedRewards.length === 0 ? (
            <div className="py-10 px-4 text-center bg-[#FAF5EF] rounded-2xl border border-dashed border-[#DFD1C2] space-y-2.5">
              <Ticket className="w-9 h-9 text-[#C56557] mx-auto opacity-75" />
              <h4 className="font-bold text-sm text-[#1E3029]">
                Промокодов пока нет
              </h4>
              <p className="text-xs text-[#6B7C77] max-w-xs mx-auto">
                Накопите сердечки и обменяйте их на скидку во вкладке «Скидки партнёров».
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('catalog')}
                className="px-4 py-2 rounded-xl bg-[#208253] text-white text-xs font-bold cursor-pointer"
              >
                Перейти к скидкам
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {redeemedRewards.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-white border border-[#EFE5DB] shadow-sm space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold text-[#208253] block">
                        {item.partnerName}
                      </span>
                      <h4 className="font-bold text-xs text-[#1E3029] mt-0.5">
                        {item.title}
                      </h4>
                    </div>
                    <span className="px-2 py-0.5 rounded-lg bg-[#FEECEB] text-[#C56557] font-extrabold text-xs shrink-0">
                      {item.discountLabel}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 bg-[#FAF5EF] px-3 py-2 rounded-xl border border-dashed border-[#DFD1C2]">
                    <span className="font-mono font-extrabold text-xs sm:text-sm text-[#1E3029]">
                      {item.promoCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#E2D2C0] text-[#283D38] text-[11px] font-semibold hover:bg-[#F0E4D7] cursor-pointer"
                    >
                      {copiedCodeId === item.id ? (
                        <>
                          <Check className="w-3 h-3 text-[#208253]" />
                          <span className="text-[#208253]">Скопировано</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Копировать</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-[#8C9C96]">
                    <span>Потрачено: {item.costHearts} ❤️</span>
                    <span>
                      {new Date(item.redeemedAt).toLocaleDateString('ru-RU')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
