'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Droplets, Heart, Sparkles, TreeDeciduous, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/lib/context/app-context';

const TREE_STAGES = [
  {
    level: 1,
    minPoints: 0,
    nextPoints: 3,
    title: 'Росток заботы',
    subtitle: 'Первые шаги вашей семьи — отмечайте полезные дела!',
    image: '/images/games/tree-1.jpg',
    badgeBg: 'bg-[#EAF5F0] text-[#245B49]',
  },
  {
    level: 2,
    minPoints: 3,
    nextPoints: 6,
    title: 'Молодой саженец',
    subtitle: 'Семья крепнет! Малыш и близкие в надёжном контуре.',
    image: '/images/games/tree-2.jpg',
    badgeBg: 'bg-[#E5EFE3] text-[#245B49]',
  },
  {
    level: 3,
    minPoints: 6,
    nextPoints: 10,
    title: 'Цветущее дерево',
    subtitle: 'Гармония и поддержка поколений каждый день.',
    image: '/images/games/tree-3.jpg',
    badgeBg: 'bg-[#FDF0EC] text-[#D47466]',
  },
  {
    level: 4,
    minPoints: 10,
    nextPoints: 10,
    title: 'Семейное дерево с плодами',
    subtitle: 'Максимальный уровень! Вы собрали все плоды заботы.',
    image: '/images/games/tree-4.jpg',
    badgeBg: 'bg-[#FEECEB] text-[#C56557]',
  },
];

const QUICK_CARE_TASKS = [
  { id: 'sleep', label: 'Отметить режим сна' },
  { id: 'moment', label: 'Момент в копилку' },
  { id: 'family', label: 'Забота с близкими' },
];

export function FamilyTreeGame() {
  const {
    heartsBalance,
    treeCareCount,
    completedChecklistItems,
    hospitalBagPacked,
    waterFamilyTree,
  } = useApp();

  const [justWatered, setJustWatered] = useState(false);
  const [lastActionText, setLastActionText] = useState<string | null>(null);

  const totalPoints =
    treeCareCount +
    completedChecklistItems.length +
    (hospitalBagPacked ? 2 : 0);

  const currentStage =
    [...TREE_STAGES].reverse().find((s) => totalPoints >= s.minPoints) ||
    TREE_STAGES[0];

  const isMaxLevel = currentStage.level === 4;
  const progressPercent = isMaxLevel
    ? 100
    : Math.min(
        100,
        Math.round(
          ((totalPoints - currentStage.minPoints) /
            (currentStage.nextPoints - currentStage.minPoints)) *
            100
        )
      );

  const handleWater = (label?: string) => {
    waterFamilyTree();
    setJustWatered(true);
    setLastActionText(label ? `${label}: +10 сердечек!` : 'Дерево полито: +10 сердечек!');
    setTimeout(() => setJustWatered(false), 900);
    setTimeout(() => setLastActionText(null), 2600);
  };

  return (
    <section className="bg-[#FFFDF9] rounded-[28px] sm:rounded-[32px] border border-[#F0E4D7] shadow-soft p-5 sm:p-7 overflow-hidden relative">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#EAF5F0] text-[#34785D] flex items-center justify-center shrink-0">
            <TreeDeciduous className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#1E3029] leading-tight">
              Вырасти семейное дерево
            </h2>
            <p className="text-xs text-[#6B7C77]">
              Ежедневная забота о семье приносит бонусные «сердечки»
            </p>
          </div>
        </div>

        {/* Hearts balance pill */}
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FEECEB] border border-[#F8DDD4] text-[#C56557] font-bold text-sm shadow-2xs">
          <Heart className="w-4 h-4 fill-[#E58A7D] text-[#E58A7D]" />
          <span>{heartsBalance} сердечек</span>
        </div>
      </div>

      {/* Responsive layout: stacked on mobile, 2 columns on desktop */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Tree visual */}
        <div className="md:col-span-5 flex flex-col items-center justify-center bg-[#FFF9F5] rounded-3xl border border-[#F5ECE1] p-4 relative">
          <span
            className={`text-[11px] font-bold px-3 py-1 rounded-full mb-2 ${currentStage.badgeBg}`}
          >
            Уровень {currentStage.level} из 4 • {currentStage.title}
          </span>

          <motion.div
            animate={justWatered ? { scale: [1, 1.07, 1] } : { scale: 1 }}
            transition={{ duration: 0.45 }}
            className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-2xl overflow-hidden bg-[#FFFDF9] flex items-center justify-center"
          >
            <img
              src={currentStage.image}
              alt={currentStage.title}
              className="w-full h-full object-contain"
            />
          </motion.div>

          <AnimatePresence>
            {justWatered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: -16 }}
                exit={{ opacity: 0, y: -32 }}
                className="absolute top-10 right-6 bg-[#34785D] text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md flex items-center gap-1 pointer-events-none"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>+10 ❤️</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Controls & Progress */}
        <div className="md:col-span-7 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <p className="text-sm font-medium text-[#283D38] leading-relaxed">
              {currentStage.subtitle}
            </p>

            {/* Progress bar */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs font-semibold text-[#6B7C77]">
                <span>Прогресс роста</span>
                <span>
                  {isMaxLevel
                    ? 'Максимум достигнут!'
                    : `${totalPoints} / ${currentStage.nextPoints} шагов до след. уровня`}
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-[#F2ECE3] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#34785D] to-[#56A382] transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Primary action button */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => handleWater()}
              className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#34785D] hover:bg-[#245B49] active:scale-[0.99] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Droplets className="w-4 h-4" />
              <span>Полить дерево заботой (+10 ❤️)</span>
            </button>

            {/* Quick action chips */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {QUICK_CARE_TASKS.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => handleWater(task.label)}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-[#F8F1E8] hover:bg-[#EFE4D6] active:scale-[0.98] text-[#283D38] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer text-center"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#34785D] shrink-0" />
                  <span className="truncate">{task.label}</span>
                </button>
              ))}
            </div>
          </div>

          {lastActionText && (
            <div className="text-xs font-bold text-[#245B49] bg-[#EAF5F0] px-3.5 py-2 rounded-xl flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{lastActionText}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
