'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ShoppingBag,
  Clock,
  Heart,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  Play,
} from 'lucide-react';
import { useApp } from '@/lib/context/app-context';

interface BagItem {
  id: string;
  label: string;
  image: string;
  needed: boolean;
  hint: string;
}

const BAG_ITEMS: BagItem[] = [
  { id: 'docs', label: 'Паспорт и обменная карта', image: '/images/games/bag-docs.jpg', needed: true, hint: 'Главные документы при поступлении' },
  { id: 'diapers', label: 'Подгузники (размер 1)', image: '/images/games/bag-diapers.jpg', needed: true, hint: 'Нужны с первых часов малыша' },
  { id: 'bear', label: 'Огромный плюшевый медведь', image: '/images/games/bag-bear.jpg', needed: false, hint: 'Займёт всю сумку — оставьте дома!' },
  { id: 'slippers', label: 'Моющиеся тапочки и халат', image: '/images/games/bag-slippers.jpg', needed: true, hint: 'Обязательно по сан. нормам роддома' },
  { id: 'hairdryer', label: 'Фен и плойка', image: '/images/games/bag-hairdryer.jpg', needed: false, hint: 'На первые дни в палате не пригодятся' },
  { id: 'swaddles', label: 'Пелёнки и шапочка', image: '/images/games/bag-swaddles.jpg', needed: true, hint: 'Для тепла малыша после рождения' },
  { id: 'water', label: 'Вода без газа (1,5 л)', image: '/images/games/bag-water.jpg', needed: true, hint: 'Очень пригодится в родовом зале' },
  { id: 'heels', label: 'Туфли на каблуках', image: '/images/games/bag-heels.jpg', needed: false, hint: 'Привезёт папа на выписку!' },
  { id: 'hygiene', label: 'Средства гигиены маме', image: '/images/games/bag-hygiene.jpg', needed: true, hint: 'Базовый уход для комфорта' },
  { id: 'laptop', label: 'Игровой ноутбук', image: '/images/games/bag-laptop.jpg', needed: false, hint: 'Лучше отдохнуть и поспать' },
];

const NEEDED_TOTAL = BAG_ITEMS.filter((i) => i.needed).length;

export function HospitalBagGame() {
  const { heartsBalance, hospitalBagPacked, markHospitalBagPacked } = useApp();

  const [gameState, setGameState] = useState<'idle' | 'playing' | 'won' | 'timeout'>('idle');
  const [timeLeft, setTimeLeft] = useState(30);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (gameState !== 'playing') return;
    if (timeLeft <= 0) {
      setGameState('timeout');
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  const startGame = () => {
    setSelectedIds([]);
    setWrongId(null);
    setFeedback(null);
    setTimeLeft(30);
    setGameState('playing');
  };

  const handleItemClick = (item: BagItem) => {
    if (gameState === 'idle') {
      setGameState('playing');
    } else if (gameState !== 'playing') {
      return;
    }

    if (selectedIds.includes(item.id)) return;

    if (item.needed) {
      const next = [...selectedIds, item.id];
      setSelectedIds(next);
      setWrongId(null);
      setFeedback(`✔ ${item.label}: ${item.hint}`);

      if (next.length === NEEDED_TOTAL) {
        setGameState('won');
        markHospitalBagPacked();
      }
    } else {
      setWrongId(item.id);
      setFeedback(`✖ Лишнее! ${item.hint}`);
      setTimeout(() => setWrongId(null), 600);
    }
  };

  const packedCount = selectedIds.length;

  return (
    <section className="bg-[#FFFDF9] rounded-[28px] sm:rounded-[32px] border border-[#F0E4D7] shadow-soft p-5 sm:p-7 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#FDF0EC] text-[#E58A7D] flex items-center justify-center shrink-0">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#1E3029] leading-tight">
              Собери сумку в роддом
            </h2>
            <p className="text-xs text-[#6B7C77]">
              Выберите {NEEDED_TOTAL} нужных вещей по списку Минздрава РБ за 30 секунд
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${
              timeLeft <= 7 && gameState === 'playing'
                ? 'bg-[#FEECEB] border-[#F4C4BE] text-[#C8232A]'
                : 'bg-[#F8F1E8] border-[#EADDCF] text-[#283D38]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{timeLeft} сек</span>
          </div>

          <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FEECEB] border border-[#F8DDD4] text-[#C56557] font-bold text-xs">
            <Heart className="w-3.5 h-3.5 fill-[#E58A7D] text-[#E58A7D]" />
            <span>{heartsBalance}</span>
          </div>
        </div>
      </div>

      {/* Bag Visual + Progress */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center bg-[#FFF9F5] rounded-3xl border border-[#F5ECE1] p-4 sm:p-5">
        <div className="md:col-span-4 flex flex-col items-center justify-center">
          <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl overflow-hidden bg-[#FFFDF9] flex items-center justify-center">
            <img
              src="/images/games/hospital-bag.jpg"
              alt="Сумка в роддом"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="mt-2 text-xs font-bold text-[#245B49] bg-[#EAF5F0] px-3 py-1 rounded-full">
            Собрано: {packedCount} из {NEEDED_TOTAL}
          </div>
        </div>

        <div className="md:col-span-8 space-y-3">
          {gameState === 'idle' && (
            <div className="space-y-3">
              <p className="text-sm text-[#283D38] leading-relaxed">
                Проверьте себя перед важным днём! Нажимайте только на действительно нужные вещи — за собранную сумку вы получите{' '}
                <strong className="text-[#C56557]">+20 сердечек</strong> и готовый чек-лист.
              </p>
              <button
                type="button"
                onClick={startGame}
                className="w-full sm:w-auto min-h-[46px] px-6 py-3 rounded-2xl bg-[#D47466] hover:bg-[#C56557] active:scale-[0.98] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Начать сбор (30 сек)</span>
              </button>
              {hospitalBagPacked && (
                <p className="text-xs font-semibold text-[#34785D]">
                  ✓ Вы уже собирали сумку! Можете пройти ещё раз (+5 ❤️).
                </p>
              )}
            </div>
          )}

          {gameState === 'playing' && (
            <div className="space-y-2">
              <div className="w-full h-2.5 rounded-full bg-[#EFE4D6] overflow-hidden">
                <div
                  className="h-full bg-[#34785D] transition-all duration-300"
                  style={{ width: `${(packedCount / NEEDED_TOTAL) * 100}%` }}
                />
              </div>
              <p className="text-xs font-medium text-[#556862] min-h-[20px]">
                {feedback || 'Нажимайте на нужные вещи ниже, отбрасывая лишнее!'}
              </p>
            </div>
          )}

          {gameState === 'won' && (
            <div className="bg-[#EAF5F0] border border-[#CBE5D6] rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-[#245B49] font-extrabold text-base">
                <Sparkles className="w-5 h-5 shrink-0" />
                <span>Сумка в роддом собрана идеально!</span>
              </div>
              <p className="text-xs text-[#283D38] leading-relaxed">
                Отличный результат! Все {NEEDED_TOTAL} обязательных позиций сохранены в памяти, а на ваш баланс начислены бонусные сердечки.
              </p>
              <button
                type="button"
                onClick={startGame}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-[#CBE5D6] text-[#245B49] font-bold text-xs inline-flex items-center gap-1.5 hover:bg-[#F5FBF8] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Сыграть ещё раз</span>
              </button>
            </div>
          )}

          {gameState === 'timeout' && (
            <div className="bg-[#FEECEB] border border-[#F8DDD4] rounded-2xl p-4 space-y-3">
              <div className="font-extrabold text-sm text-[#C56557]">
                Время вышло! Собрано {packedCount} из {NEEDED_TOTAL} вещей
              </div>
              <p className="text-xs text-[#556862]">
                Попробуйте ещё раз — с каждой попыткой собирать сумку быстрее и проще.
              </p>
              <button
                type="button"
                onClick={startGame}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#D47466] text-white font-bold text-xs inline-flex items-center gap-1.5 hover:bg-[#C56557] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Попробовать снова</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Items grid: 2 columns on mobile, 5 on desktop */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
        {BAG_ITEMS.map((item) => {
          const isPacked = selectedIds.includes(item.id);
          const isWrong = wrongId === item.id;

          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => handleItemClick(item)}
              animate={isWrong ? { x: [-5, 5, -4, 4, 0] } : { x: 0 }}
              transition={{ duration: 0.3 }}
              className={`min-h-[126px] p-2.5 sm:p-3 rounded-2xl border text-center flex flex-col items-center justify-between transition-all cursor-pointer active:scale-[0.97] relative ${
                isPacked
                  ? 'bg-[#EAF5F0] border-[#34785D] text-[#1E3029]'
                  : isWrong
                  ? 'bg-[#FEECEB] border-[#E58A7D] text-[#C8232A]'
                  : 'bg-[#FFFDF9] border-[#EFE5DB] hover:border-[#D6C7B8] text-[#283D38]'
              }`}
            >
              {(isPacked || isWrong) && (
                <div className="absolute top-2 right-2">
                  {isPacked && <CheckCircle2 className="w-4 h-4 text-[#34785D]" />}
                  {isWrong && <XCircle className="w-4 h-4 text-[#C8232A]" />}
                </div>
              )}
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-[#FFFDF9] flex items-center justify-center shrink-0">
                <img
                  src={item.image}
                  alt={item.label}
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-[11px] sm:text-xs font-bold leading-snug mt-1.5 block">
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
