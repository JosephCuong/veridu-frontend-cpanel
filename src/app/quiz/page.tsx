'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getStoredUser, UserProfile } from '@/lib/auth';
import AuthModal from '@/components/AuthModal';
import {
  fetchQuizQuestions,
  fetchQuizRoomByPin,
  isQuizManagerUser,
} from '@/lib/quiz';
import {
  Users,
  Trophy,
  Play,
  PlusCircle,
  ShieldCheck,
  Database,
  Lock,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  VeriduScriptureIcon,
  VeriduScrollIcon,
  VeriduCrossIcon,
  VeriduChaliceIcon,
  VeriduKeysIcon,
  VeriduCrownIcon,
} from '@/components/icons/VeriduIcons';

export default function QuizPage() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLoadingSolo, setIsLoadingSolo] = useState(false);
  const [isCheckingPin, setIsCheckingPin] = useState(false);
  const [soloError, setSoloError] = useState('');
  const [pinError, setPinError] = useState('');
  const [bankTotal, setBankTotal] = useState<number>(229);

  useEffect(() => {
    setUser(getStoredUser());
    fetch('/api/quiz-bank/list?limit=1')
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && typeof data.total === 'number' && data.total > 0) {
          setBankTotal(data.total);
        }
      })
      .catch(() => {});
  }, []);

  const canManageQuiz = isQuizManagerUser(user);

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    if (pin.length !== 6) {
      setPinError('Vui lòng nhập đúng 6 chữ số PIN của phòng thi.');
      return;
    }

    setIsCheckingPin(true);
    try {
      const { room, error } = await fetchQuizRoomByPin(pin);
      if (!room) {
        setPinError(error || 'Không tìm thấy phòng thi với mã PIN này.');
        return;
      }
      if (room.status === 'ended' || room.status === 'finished') {
        setPinError('Phòng thi này đã kết thúc. Vui lòng xin mã PIN mới từ Quản trò.');
        return;
      }
      if (room.isLocked) {
        setPinError('Phòng thi đang được Quản trò khóa tạm thời. Không thể tham gia lúc này.');
        return;
      }
      router.push(`/quiz/room?pin=${pin}`);
    } finally {
      setIsCheckingPin(false);
    }
  };

  const handleStartSolo = async () => {
    setSoloError('');
    if (!user) {
      const attempts = parseInt(localStorage.getItem('veridu_solo_attempts') || '0', 10);
      if (attempts >= 3) {
        setShowAuthModal(true);
        return;
      }
    }

    setIsLoadingSolo(true);
    try {
      const questions = await fetchQuizQuestions(selectedCategory, 10, {
        difficulty: selectedDifficulty,
        shuffle: false,
        shuffleOptions: false,
      });
      if (questions.length > 0) {
        const params = new URLSearchParams({
          mode: 'solo',
          category: selectedCategory,
        });
        if (selectedDifficulty !== 'all') {
          params.set('difficulty', selectedDifficulty);
        }
        router.push(`/quiz/room?${params.toString()}`);
      } else {
        setSoloError('Hiện chưa có câu hỏi phù hợp với chủ đề và độ khó này. Vui lòng chọn bộ lọc khác.');
      }
    } catch (error: any) {
      setSoloError(error.message || 'Không thể bắt đầu. Vui lòng thử lại sau.');
    } finally {
      setIsLoadingSolo(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] selection:bg-amber-500 selection:text-slate-950 flex flex-col font-sans transition-colors duration-300 pb-20">
      {/* ── 1. SACRED HERO SECTION ── */}
      <section className="relative w-full pt-28 sm:pt-36 pb-14 sm:pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden border-b border-[var(--border-card)] bg-gradient-to-b from-amber-500/[0.04] via-transparent to-[var(--bg-main)] mb-10">
        <div className="absolute inset-0 bg-[radial-gradient(#d97706_1px,transparent_1px)] [background-size:24px_24px] opacity-10 dark:opacity-15 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-amber-500/5 dark:bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-serif font-bold tracking-wide">
            <VeriduCrownIcon className="w-3.5 h-3.5 text-amber-500" />
            <span>Ngân hàng {bankTotal} câu hỏi chuẩn Giáo Lý &amp; Kinh Thánh</span>
          </div>

          <h1 className="font-serif font-black text-3xl sm:text-5xl lg:text-6xl text-[var(--text-main)] tracking-tight leading-tight">
            Đấu Trường{' '}
            <span className="bg-gradient-to-r from-amber-700 via-amber-600 to-amber-800 dark:from-amber-300 dark:via-amber-400 dark:to-amber-100 bg-clip-text text-transparent">
              Tri Thức Công Giáo
            </span>
          </h1>

          <p className="font-serif italic text-sm sm:text-base lg:text-lg text-[var(--text-muted)] max-w-2xl sm:max-w-3xl mx-auto leading-relaxed">
            Kiểm tra và bồi dưỡng tri thức Kinh Thánh, Giáo Lý và Phụng Vụ qua các chế độ thi đấu trực tiếp thời gian thực.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/quiz/control"
              className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-serif font-black text-xs sm:text-sm flex items-center gap-2 transition shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Tạo Phòng Thi (Dành Cho GLV &amp; Quản Trò)</span>
            </Link>

            {canManageQuiz && (
              <Link
                href="/admin/quiz-bank"
                className="px-5 py-3 rounded-2xl bg-[var(--bg-card)] border border-amber-500/40 hover:border-amber-500 text-[var(--text-main)] font-serif font-bold text-xs sm:text-sm flex items-center gap-2 transition shadow-sm"
              >
                <Database className="w-4 h-4 text-amber-500" />
                <span>Quản Lý Kho Câu Hỏi ({bankTotal})</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ── 2. MAIN CONTENT CONTAINER ── */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 flex-1 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
          {/* Mode 1: Live Arena (PIN) */}
          <div className="p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-amber-500/50 backdrop-blur-xl shadow-2xl flex flex-col justify-between space-y-6 relative overflow-hidden group transition-all">
            <div className="absolute top-0 right-0 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-amber-500/20 transition-all" />

            <div className="space-y-4 relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-500 flex items-center justify-center mb-2 shadow-sm">
                <Users className="w-7 h-7" />
              </div>
              <div>
                <h2 className="font-serif font-black text-2xl sm:text-3xl text-[var(--text-main)]">
                  Đấu Trường Trực Tiếp (Live)
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 leading-relaxed">
                  Thi đấu đồng bộ cùng lớp Giáo Lý, Giáo Xứ hoặc Thiếu Nhi Thánh Thể. Nhập mã PIN 6 số do Quản trò cung cấp.
                </p>
              </div>
            </div>

            {!user ? (
              <div className="space-y-4 relative z-10">
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-400 font-bold leading-relaxed flex items-start gap-2.5">
                  <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                  <span>
                    Đấu trường Live yêu cầu đăng nhập tài khoản để đồng bộ tiến trình và chọn Nhân Vật Kinh Thánh đại diện.
                  </span>
                </div>
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="w-full py-4 rounded-2xl bg-amber-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 hover:bg-amber-400 transition-all shadow-xl shadow-amber-500/20 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Đăng Nhập Để Nhập PIN</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleJoinRoom} className="space-y-4 relative z-10">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-amber-500 block text-center">
                    Nhập PIN Phòng Thi (6 Số)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={pin}
                    onChange={(e) => {
                      setPin(e.target.value.replace(/\D/g, '').slice(0, 6));
                      if (pinError) setPinError('');
                    }}
                    placeholder="888999"
                    maxLength={6}
                    className="w-full text-center font-mono font-black text-3xl sm:text-4xl py-3 px-4 rounded-2xl bg-[var(--bg-main)] border-2 border-amber-500/30 text-[var(--text-main)] focus:outline-none focus:border-amber-500 tracking-widest shadow-inner transition-colors"
                  />
                </div>

                {pinError && (
                  <div className="text-xs text-red-500 font-semibold bg-red-500/10 p-2.5 rounded-xl border border-red-500/30 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{pinError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={pin.length !== 6 || isCheckingPin}
                  className="w-full py-4 rounded-2xl bg-amber-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 hover:bg-amber-400 disabled:opacity-40 disabled:hover:bg-amber-500 transition-all shadow-xl shadow-amber-500/20 cursor-pointer"
                >
                  {isCheckingPin ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>Tham Gia Phòng Đấu &rarr;</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Mode 2: Solo Practice */}
          <div className="p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-indigo-500/50 backdrop-blur-xl shadow-2xl flex flex-col justify-between space-y-6 relative overflow-hidden group transition-all">
            <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-indigo-500/20 transition-all" />

            <div className="space-y-4 relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center mb-2 shadow-sm">
                <Trophy className="w-7 h-7" />
              </div>
              <div>
                <h2 className="font-serif font-black text-2xl sm:text-3xl text-[var(--text-main)]">
                  Luyện Tập Cá Nhân (Solo)
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 leading-relaxed">
                  Tự rèn luyện với ngân hàng {bankTotal} câu hỏi chuẩn mực, rút ngẫu nhiên mỗi lượt chơi theo chủ đề và độ khó.
                </p>
              </div>
            </div>

            <div className="space-y-4 relative z-10">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                  Chọn Chủ Đề Ôn Tập:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'all', label: 'Tất Cả', icon: <VeriduScriptureIcon className="w-3.5 h-3.5 text-amber-500" /> },
                    { id: 'Giáo Lý', label: 'Giáo Lý', icon: <VeriduKeysIcon className="w-3.5 h-3.5 text-indigo-400" /> },
                    { id: 'Cựu Ước', label: 'Cựu Ước', icon: <VeriduScrollIcon className="w-3.5 h-3.5 text-amber-600" /> },
                    { id: 'Tân Ước', label: 'Tân Ước', icon: <VeriduCrossIcon className="w-3.5 h-3.5 text-emerald-500" /> },
                    { id: 'Phụng Vụ', label: 'Phụng Vụ', icon: <VeriduChaliceIcon className="w-3.5 h-3.5 text-purple-400" /> },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        setSoloError('');
                      }}
                      className={`p-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border cursor-pointer ${
                        selectedCategory === cat.id
                          ? 'bg-amber-500/15 border-amber-500 text-amber-600 dark:text-amber-400 shadow-sm'
                          : 'bg-[var(--bg-main)] border-[var(--border-card)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      {cat.icon}
                      <span>{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                  Độ Khó:
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { id: 'all', label: 'Ngẫu Nhiên' },
                    { id: 'Dễ', label: 'Dễ' },
                    { id: 'Trung Bình', label: 'Trung Bình' },
                    { id: 'Khó', label: 'Khó' },
                  ].map((diff) => (
                    <button
                      key={diff.id}
                      type="button"
                      onClick={() => {
                        setSelectedDifficulty(diff.id);
                        setSoloError('');
                      }}
                      className={`py-2 px-2 rounded-xl text-[11px] font-bold transition-all border cursor-pointer ${
                        selectedDifficulty === diff.id
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                          : 'bg-[var(--bg-main)] border-[var(--border-card)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      {diff.label}
                    </button>
                  ))}
                </div>
              </div>

              {soloError && (
                <div className="text-xs text-red-500 text-center font-semibold bg-red-500/10 p-2.5 rounded-xl border border-red-500/30">
                  {soloError}
                </div>
              )}

              <button
                onClick={handleStartSolo}
                disabled={isLoadingSolo}
                className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50 cursor-pointer"
              >
                {isLoadingSolo ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>Bắt Đầu Luyện Tập &rarr;</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onSuccess={() => {
            setShowAuthModal(false);
            setUser(getStoredUser());
          }}
        />
      )}
    </div>
  );
}
