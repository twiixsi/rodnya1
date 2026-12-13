'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { User, Lock, ArrowRight, ShieldCheck, Sparkles, LogOut, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/lib/context/app-context';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const { user, isDemoUser, isSupabaseConnected, switchUserRole, logout, setUser } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleStandardLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (isSupabaseConfigured && supabase) {
      setLoading(true);
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password.trim(),
        });

        if (error) {
          setErrorMsg(
            error.message === 'Invalid login credentials'
              ? 'Неверный адрес электронной почты или пароль'
              : error.message
          );
          setLoading(false);
          return;
        }

        // Successfully authenticated via Supabase!
        router.push('/dashboard');
      } catch (err: any) {
        setErrorMsg(err.message || 'Ошибка подключения к базе данных');
        setLoading(false);
      }
    } else {
      // Fallback if keys are not set
      setUser({
        id: `usr-${Date.now()}`,
        email,
        full_name: email.split('@')[0],
        role: 'user',
        region: 'г. Минск',
        created_at: new Date().toISOString()
      });
      router.push('/dashboard');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="bg-[#FFFDF9] rounded-4xl p-6 sm:p-10 border border-[#F0E4D7] shadow-card max-w-md w-full space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="relative w-14 h-14 mx-auto mb-2 flex items-center justify-center">
            <img
              src="/images/rodnya-logo.png"
              alt="Родныя"
              className="w-full h-full object-contain drop-shadow-sm"
            />
          </div>
          <h1 className="text-2xl font-black text-[#283D38]">Вход в систему «Родныя»</h1>
          <p className="text-xs text-[#6B7C77]">
            Единая экосистема поддержки семьи Республики Беларусь
          </p>
        </div>

        {/* Current Active Account Card with Logout option */}
        {user && (
          <div className="p-4 rounded-2xl bg-[#F8F1E8] border border-[#E9DACB] flex items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5 truncate">
              <span className="text-[10px] text-[#8C9C96] block uppercase tracking-wider font-semibold">
                Сейчас выполнен вход:
              </span>
              <span className="font-bold text-[#283D38] block truncate">{user.full_name}</span>
              <span className={`text-[10px] font-medium px-2 py-0.5 rounded-md inline-block ${
                isDemoUser ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {isDemoUser ? 'Тестовый демо-аккаунт' : 'Supabase пользователь'}
              </span>
            </div>

            <button
              onClick={logout}
              className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs transition-colors flex items-center gap-1 shrink-0"
              title="Выйти из этого аккаунта"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Выйти</span>
            </button>
          </div>
        )}

        {/* Error message if login failed */}
        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Standard Supabase Login Form */}
        <form onSubmit={handleStandardLogin} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-[#283D38]">Электронная почта:</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#8C9C96] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                placeholder="anna@example.by"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-[#283D38] outline-none focus:border-[#34785D]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-[#283D38]">Пароль:</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8C9C96] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-[#283D38] outline-none focus:border-[#34785D]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-2xl bg-[#34785D] hover:bg-[#245B49] text-white font-bold text-sm shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <span>{loading ? 'Вход в систему...' : 'Войти в личный кабинет'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-1 text-xs text-[#6B7C77]">
          <span>Нет учётной записи? </span>
          <Link href="/register" className="font-bold text-[#34785D] hover:underline">
            Зарегистрироваться
          </Link>
        </div>
      </div>
    </div>
  );
}
