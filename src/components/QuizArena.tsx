'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import { getStoredUser, UserProfile } from '@/lib/auth';
import AuthModal from '@/components/AuthModal';
import {
  QuizQuestion,
  QuizRoomMetadata,
  ParticipantState,
  BIBLICAL_AVATARS,
  BiblicalAvatar,
  calculateSpeedBonus,
  fetchQuizQuestions,
  fetchQuizRoomByPin,
  recordQuizAttempt,
} from '@/lib/quiz';
import {
  Trophy,
  Flame,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Users,
  ShieldCheck,
  Lock,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { VeriduScriptureIcon, VeriduCrownIcon } from '@/components/icons/VeriduIcons';

interface QuizArenaProps {
  mode: 'solo' | 'live';
  roomPin?: string;
  category?: string;
  difficulty?: string;
}

export default function QuizArena({
  mode,
  roomPin = '',
  category = 'all',
  difficulty = 'all',
}: QuizArenaProps) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Room metadata validation (Live mode)
  const [roomMeta, setRoomMeta] = useState<QuizRoomMetadata | null>(null);
  const [roomLoading, setRoomLoading] = useState(mode === 'live');
  const [roomError, setRoomError] = useState('');

  // Participant Profile & Avatar
  const [playerName, setPlayerName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<BiblicalAvatar>(BIBLICAL_AVATARS[0]);
  const [hasJoinedLobby, setHasJoinedLobby] = useState(false);

  // Match State
  const [gameStatus, setGameStatus] = useState<'lobby' | 'question_active' | 'showing_answer' | 'leaderboard' | 'ended'>('lobby');
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [showAntiCheatWarning, setShowAntiCheatWarning] = useState(false);

  // Questions & Timer
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [soloLoading, setSoloLoading] = useState(mode === 'solo');
  const [soloEmptyError, setSoloEmptyError] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentLiveQuestion, setCurrentLiveQuestion] = useState<QuizQuestion | null>(null);
  const [totalQuestions, setTotalQuestions] = useState(10);
  const [maxQuestionTime, setMaxQuestionTime] = useState(20);
  const [timeLeft, setTimeLeft] = useState(20);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [lastRoundScoreAdded, setLastRoundScoreAdded] = useState(0);

  // Live Room Presence & Leaderboard
  const [lobbyParticipants, setLobbyParticipants] = useState<ParticipantState[]>([]);
  const [liveLeaderboard, setLiveLeaderboard] = useState<ParticipantState[]>([]);
  const roomChannelRef = useRef<any>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const attemptRecordedRef = useRef(false);

  // Stable refs so Realtime channel NEVER tears down when score/streak changes
  const playerKeyRef = useRef<string>('');
  const scoreRef = useRef(0);
  const correctCountRef = useRef(0);
  const totalQuestionsRef = useRef(10);
  const roomMetaRef = useRef<QuizRoomMetadata | null>(null);
  const userRef = useRef<UserProfile | null>(null);
  const playerNameRef = useRef('');
  const avatarRef = useRef<BiblicalAvatar>(BIBLICAL_AVATARS[0]);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);
  useEffect(() => {
    correctCountRef.current = correctCount;
  }, [correctCount]);
  useEffect(() => {
    totalQuestionsRef.current = totalQuestions;
  }, [totalQuestions]);
  useEffect(() => {
    roomMetaRef.current = roomMeta;
  }, [roomMeta]);
  useEffect(() => {
    userRef.current = user;
  }, [user]);
  useEffect(() => {
    playerNameRef.current = playerName;
  }, [playerName]);
  useEffect(() => {
    avatarRef.current = selectedAvatar;
  }, [selectedAvatar]);

  // Check User on mount
  useEffect(() => {
    const stored = getStoredUser();
    setUser(stored);
    if (stored) {
      setPlayerName(stored.displayName || stored.christianName || stored.username || 'Thí Sinh');
    }
  }, []);

  // Validate Live Room PIN on mount
  useEffect(() => {
    if (mode !== 'live') return;
    let cancelled = false;
    async function verifyRoom() {
      setRoomLoading(true);
      setRoomError('');
      if (!roomPin || roomPin.replace(/\D/g, '').length !== 6) {
        setRoomError('Mã PIN phòng thi không hợp lệ.');
        setRoomLoading(false);
        return;
      }
      const { room, error } = await fetchQuizRoomByPin(roomPin);
      if (cancelled) return;
      if (!room) {
        setRoomError(error || 'Không tìm thấy phòng thi với mã PIN này.');
      } else if (room.status === 'ended' || room.status === 'finished') {
        setRoomError('Phòng thi này đã kết thúc.');
      } else if (room.isLocked) {
        setRoomError('Phòng thi đang bị Quản trò khóa tạm thời.');
      } else {
        setRoomMeta(room);
        setTotalQuestions(room.totalQuestions || 10);
        setMaxQuestionTime(room.timePerQuestionSeconds || 20);
      }
      setRoomLoading(false);
    }
    verifyRoom();
    return () => {
      cancelled = true;
    };
  }, [mode, roomPin]);

  // ── Tab Switch Anti-Cheat Detection ──
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && gameStatus === 'question_active') {
        setTabSwitchCount((prev) => {
          const next = prev + 1;
          if (next >= 1) {
            setShowAntiCheatWarning(true);
          }
          return next;
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [gameStatus]);

  // ── LIVE MODE REALTIME WEBSOCKET SYNC (Stable: does NOT depend on score/streak) ──
  useEffect(() => {
    if (mode !== 'live' || !hasJoinedLobby || !roomPin) return;

    const stableKey =
      playerKeyRef.current || `player_${userRef.current?.id || Math.random().toString(36).substring(2, 10)}`;
    playerKeyRef.current = stableKey;

    const channel = supabase.channel(`room:${roomPin}`, {
      config: {
        broadcast: { ack: true },
        presence: { key: stableKey },
      },
    });

    roomChannelRef.current = channel;

    const startLiveCountdown = (seconds: number) => {
      if (timerRef.current) clearInterval(timerRef.current);
      let remaining = Math.max(0, Math.round(seconds));
      setTimeLeft(remaining);
      if (remaining <= 0) return;
      timerRef.current = setInterval(() => {
        remaining -= 1;
        setTimeLeft(Math.max(0, remaining));
        if (remaining <= 0 && timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      }, 1000);
    };

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const list: ParticipantState[] = [];

        Object.keys(state).forEach((key) => {
          if (!key.startsWith('host_')) {
            const pres: any = state[key];
            if (pres && pres[0]) {
              list.push({
                id: key,
                userId: pres[0].userId,
                name: pres[0].name,
                avatarUrl: pres[0].avatarUrl,
                characterName: pres[0].characterName,
                score: pres[0].score || 0,
                streak: pres[0].streak || 0,
              });
            }
          }
        });

        setLobbyParticipants(list);
      })
      .on('broadcast', { event: 'sync_state' }, (payload) => {
        const data = payload.payload || {};

        if (data.status === 'question_active') {
          const duration = Number(data.time) || roomMetaRef.current?.timePerQuestionSeconds || 20;
          setGameStatus('question_active');
          setCurrentIndex(data.questionIndex || 0);
          setCurrentLiveQuestion(data.questionData || null);
          setTotalQuestions(data.totalQuestions || totalQuestionsRef.current || 10);
          setMaxQuestionTime(duration);
          setSelectedOption(null);
          setIsAnswered(false);
          setLastRoundScoreAdded(0);
          startLiveCountdown(duration);
        } else if (data.status === 'showing_answer') {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          setTimeLeft(0);
          setGameStatus('showing_answer');
          setCurrentIndex(data.questionIndex || 0);
          setCurrentLiveQuestion(data.questionData || null);
        } else if (data.status === 'leaderboard') {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          setGameStatus('leaderboard');
          if (Array.isArray(data.leaderboard)) {
            setLiveLeaderboard(data.leaderboard);
          }
        } else if (data.status === 'ended') {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          setGameStatus('ended');
          if (Array.isArray(data.leaderboard)) {
            setLiveLeaderboard(data.leaderboard);
          }
          if (!attemptRecordedRef.current && userRef.current) {
            attemptRecordedRef.current = true;
            const totalQ = Math.max(1, totalQuestionsRef.current);
            const pct = Math.min(100, Math.round((correctCountRef.current / totalQ) * 100));
            recordQuizAttempt({
              userId: userRef.current.id,
              userName: playerNameRef.current || userRef.current.displayName || 'Thí Sinh',
              characterAvatar: avatarRef.current.avatarUrl,
              title: roomMetaRef.current?.title || `Đấu Trường Live #${roomPin}`,
              score: scoreRef.current,
              total: totalQ,
              percentage: pct,
              category: 'Đấu Trường Live',
              roomCode: roomPin,
            });
          }
        }
      })
      .on('broadcast', { event: 'kick_player' }, (payload) => {
        const targetId = payload.payload?.playerId;
        if (targetId && (targetId === stableKey || targetId === `player_${userRef.current?.id}`)) {
          alert('Bạn đã được Quản trò mời rời khỏi phòng thi.');
          window.location.href = '/quiz';
        }
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            userId: userRef.current?.id,
            name: playerNameRef.current || 'Thí Sinh',
            avatarUrl: avatarRef.current.avatarUrl,
            characterSlug: avatarRef.current.id,
            characterName: avatarRef.current.name,
            score: scoreRef.current,
            streak: 0,
          });
        }
      });

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      supabase.removeChannel(channel);
      roomChannelRef.current = null;
    };
  }, [mode, hasJoinedLobby, roomPin]);

  // ── SOLO MODE LOGIC ──
  const startSoloQuestion = (idx: number, qList: QuizQuestion[]) => {
    if (timerRef.current) clearInterval(timerRef.current);

    setCurrentIndex(idx);
    setCurrentLiveQuestion(qList[idx]);
    setGameStatus('question_active');
    setMaxQuestionTime(20);
    setTimeLeft(20);
    setSelectedOption(null);
    setIsAnswered(false);
    setLastRoundScoreAdded(0);

    let sec = 20;
    timerRef.current = setInterval(() => {
      sec -= 1;
      setTimeLeft(sec);
      if (sec <= 0) {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setGameStatus('showing_answer');
      }
    }, 1000);
  };

  useEffect(() => {
    if (mode !== 'solo') return;
    let cancelled = false;
    async function initSolo() {
      setSoloLoading(true);
      setSoloEmptyError('');
      attemptRecordedRef.current = false;
      const data = await fetchQuizQuestions(category === 'all' ? undefined : category, 10, {
        difficulty: difficulty === 'all' ? undefined : difficulty,
        shuffle: true,
        shuffleOptions: true,
      });
      if (cancelled) return;
      if (data && data.length > 0) {
        setQuestions(data);
        setTotalQuestions(data.length);
        setCurrentIndex(0);
        startSoloQuestion(0, data);
      } else {
        setSoloEmptyError('Không tìm thấy câu hỏi phù hợp cho bộ lọc đã chọn.');
      }
      setSoloLoading(false);
    }
    initSolo();

    return () => {
      cancelled = true;
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [mode, category, difficulty]);

  const handleNextSoloQuestion = () => {
    if (currentIndex + 1 < questions.length) {
      startSoloQuestion(currentIndex + 1, questions);
    } else {
      setGameStatus('ended');
      if (!user) {
        const prev = parseInt(localStorage.getItem('veridu_solo_attempts') || '0', 10) || 0;
        localStorage.setItem('veridu_solo_attempts', String(prev + 1));
      } else if (!attemptRecordedRef.current) {
        attemptRecordedRef.current = true;
        const pct = Math.min(100, Math.round((correctCount / Math.max(1, questions.length)) * 100));
        recordQuizAttempt({
          userId: user.id,
          userName: playerName || user.displayName || 'Thí Sinh',
          characterAvatar: selectedAvatar.avatarUrl,
          title: `Luyện Tập Cá Nhân - ${category === 'all' ? 'Tổng Hợp' : category}`,
          score,
          total: questions.length,
          percentage: pct,
          category: category === 'all' ? 'Tất cả' : category,
        });
      }
    }
  };

  const handleRestartSolo = async () => {
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    attemptRecordedRef.current = false;
    setSoloLoading(true);
    const data = await fetchQuizQuestions(category === 'all' ? undefined : category, 10, {
      difficulty: difficulty === 'all' ? undefined : difficulty,
      shuffle: true,
      shuffleOptions: true,
    });
    if (data.length > 0) {
      setQuestions(data);
      setTotalQuestions(data.length);
      startSoloQuestion(0, data);
    }
    setSoloLoading(false);
  };

  // ── PARTICIPANT ANSWER SELECTION ──
  const handleSelectOption = (optionIndex: number) => {
    if (isAnswered || gameStatus !== 'question_active' || !currentLiveQuestion) return;

    setIsAnswered(true);
    setSelectedOption(optionIndex);

    const isCorrect = optionIndex === currentLiveQuestion.correctAnswerIndex;
    let addedScore = 0;

    if (isCorrect) {
      addedScore = calculateSpeedBonus(timeLeft, maxQuestionTime, streak);
      setScore((prev) => prev + addedScore);
      setCorrectCount((prev) => prev + 1);
      setStreak((prev) => prev + 1);
      setLastRoundScoreAdded(addedScore);
    } else {
      setStreak(0);
      setLastRoundScoreAdded(0);
    }

    if (mode === 'live' && roomChannelRef.current) {
      roomChannelRef.current.send({
        type: 'broadcast',
        event: 'submit_answer',
        payload: {
          playerId: playerKeyRef.current || `player_${user?.id || playerName}`,
          userId: user?.id,
          name: playerName,
          questionIndex: currentIndex,
          answerIndex: optionIndex,
          timeRemaining: timeLeft,
          isCorrect,
          scoreAdded: addedScore,
        },
      });
    } else if (mode === 'solo') {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setGameStatus('showing_answer');
    }
  };

  // ── LOBBY CONFIRMATION ──
  const handleConfirmJoinLobby = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    if (!playerName.trim()) {
      setRoomError('Vui lòng nhập tên hiển thị của bạn.');
      return;
    }
    const { room, error } = await fetchQuizRoomByPin(roomPin);
    if (!room) {
      setRoomError(error || 'Không tìm thấy phòng thi này.');
      return;
    }
    if (room.isLocked) {
      setRoomError('Phòng thi hiện đã bị Quản trò khóa.');
      return;
    }
    if (room.status === 'ended' || room.status === 'finished') {
      setRoomError('Phòng thi đã kết thúc.');
      return;
    }
    setRoomMeta(room);
    setHasJoinedLobby(true);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
      {/* ── ANTI-CHEAT WARNING MODAL ── */}
      {showAntiCheatWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="p-8 rounded-3xl bg-[var(--bg-card)] border-2 border-red-500/60 max-w-md text-center space-y-4 shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="font-serif font-black text-2xl text-red-500">Cảnh Báo Chuyển Tab</h3>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
              Hệ thống phát hiện bạn vừa rời khỏi màn hình thi đấu ({tabSwitchCount} lần). Hãy tập trung làm bài để bảo đảm tính công bằng trong Đấu Trường Lời Chúa.
            </p>
            <button
              onClick={() => setShowAntiCheatWarning(false)}
              className="w-full py-3 rounded-2xl bg-red-500 text-white font-bold text-sm shadow-lg hover:bg-red-600 transition cursor-pointer"
            >
              Tôi Đã Hiểu &amp; Tiếp Tục
            </button>
          </div>
        </div>
      )}

      {/* ── LOADING / ERROR STATES ── */}
      {mode === 'live' && roomLoading && (
        <div className="py-20 text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500 mx-auto" />
          <p className="text-sm font-serif text-[var(--text-muted)]">Đang xác thực mã PIN phòng thi...</p>
        </div>
      )}

      {mode === 'live' && !roomLoading && roomError && !hasJoinedLobby && (
        <div className="p-8 rounded-3xl bg-[var(--bg-card)] border border-red-500/40 text-center space-y-4 shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-red-500/15 text-red-500 flex items-center justify-center mx-auto">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h3 className="font-serif font-black text-2xl text-[var(--text-main)]">Không Thể Vào Phòng Thi</h3>
          <p className="text-sm text-[var(--text-muted)]">{roomError}</p>
          <Link
            href="/quiz"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-500 text-slate-950 font-serif font-bold text-sm hover:bg-amber-400 transition"
          >
            Quay Về Đấu Trường Quiz
          </Link>
        </div>
      )}

      {mode === 'solo' && soloLoading && (
        <div className="py-20 text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500 mx-auto" />
          <p className="text-sm font-serif text-[var(--text-muted)]">Đang chọn ngẫu nhiên bộ câu hỏi...</p>
        </div>
      )}

      {mode === 'solo' && !soloLoading && soloEmptyError && (
        <div className="p-8 rounded-3xl bg-[var(--bg-card)] border border-amber-500/30 text-center space-y-4">
          <p className="text-sm text-[var(--text-muted)]">{soloEmptyError}</p>
          <Link
            href="/quiz"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-500 text-slate-950 font-serif font-bold text-sm"
          >
            Chọn Chủ Đề Khác
          </Link>
        </div>
      )}

      {/* ── LIVE LOBBY: ONBOARDING & BIBLICAL AVATAR PICKER ── */}
      {mode === 'live' && !roomLoading && !roomError && roomMeta && !hasJoinedLobby && (
        <div className="glass-panel p-6 sm:p-10 rounded-3xl border border-amber-500/30 shadow-2xl space-y-8 animate-fadeIn">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
              <Users className="w-3.5 h-3.5" /> PIN: {roomPin} &bull; {roomMeta.totalQuestions} Câu &bull; Quản trò: {roomMeta.hostName}
            </div>
            <h2 className="font-serif font-black text-2xl sm:text-4xl text-[var(--text-main)]">
              {roomMeta.title}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] italic">
              Chọn tên hiển thị và một Nhân Vật Kinh Thánh đại diện cho bạn trong trận đấu này.
            </p>
          </div>

          <form onSubmit={handleConfirmJoinLobby} className="space-y-6">
            <div className="space-y-2 max-w-md mx-auto">
              <label className="text-xs font-bold uppercase tracking-wider text-amber-500 block text-center">
                Tên Hoặc Biệt Danh Hiển Thị:
              </label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Ví dụ: Giuse Cường, Maria Thảo..."
                className="w-full text-center px-4 py-3 rounded-2xl bg-[var(--bg-main)] border-2 border-amber-500/40 font-serif font-bold text-lg text-[var(--text-main)] focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] block text-center">
                Chọn Hình Tượng 12 Nhân Vật Kinh Thánh:
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {BIBLICAL_AVATARS.map((av) => {
                  const isSelected = selectedAvatar.id === av.id;

                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setSelectedAvatar(av)}
                      className={`p-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 text-center relative cursor-pointer ${
                        isSelected
                          ? 'bg-amber-500/15 border-amber-500 shadow-xl shadow-amber-500/20 scale-105'
                          : 'bg-[var(--bg-main)] border-[var(--border-card)] hover:border-amber-500/40 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <div className="w-16 h-16 rounded-full overflow-hidden relative border-2 border-amber-500/50 shadow-md">
                        <Image src={av.avatarUrl} alt={av.name} fill className="object-cover" />
                      </div>
                      <div className="space-y-0.5">
                        <span className="font-serif font-bold text-xs text-[var(--text-main)] block">
                          {av.name}
                        </span>
                        <span className="text-[10px] text-amber-500 font-semibold block truncate max-w-[90px]">
                          {av.title}
                        </span>
                      </div>

                      {isSelected && (
                        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-md">
                          <CheckCircle2 className="w-3.5 h-3.5 fill-current" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 max-w-md mx-auto">
              <button
                type="submit"
                className="w-full py-4 rounded-2xl bg-amber-500 text-slate-950 font-serif font-black text-base flex items-center justify-center gap-2 hover:bg-amber-400 transition-all shadow-xl shadow-amber-500/30 hover:scale-105 cursor-pointer"
              >
                <ShieldCheck className="w-5 h-5" />
                <span>SẴN SÀNG VÀO PHÒNG ĐẤU &rarr;</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── LIVE LOBBY: WAITING FOR HOST TO START ── */}
      {mode === 'live' && hasJoinedLobby && gameStatus === 'lobby' && (
        <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-amber-500/30 text-center space-y-6 shadow-2xl animate-fadeIn">
          <div className="w-20 h-20 rounded-full mx-auto overflow-hidden border-4 border-amber-500 relative shadow-xl scale-110">
            <Image src={selectedAvatar.avatarUrl} alt={selectedAvatar.name} fill className="object-cover" />
          </div>

          <div className="space-y-1">
            <h3 className="font-serif font-black text-2xl sm:text-3xl text-[var(--text-main)]">
              Xin Chào, {playerName}!
            </h3>
            <p className="text-amber-500 font-bold text-xs uppercase tracking-wider">
              Đại diện: {selectedAvatar.name} &bull; {selectedAvatar.title}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center justify-center gap-2 max-w-md mx-auto">
            <Clock className="w-4 h-4 text-amber-500 animate-spin" />
            <span>Đã kết nối phòng {roomPin}. Đang đợi Quản trò bấm &ldquo;Bắt Đầu Thi Đấu&rdquo;...</span>
          </div>

          <div className="pt-4 border-t border-[var(--border-card)] space-y-3">
            <span className="text-xs text-[var(--text-muted)] font-semibold">
              Các bạn cùng chơi đang có mặt ({lobbyParticipants.length}):
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {lobbyParticipants.map((p, i) => (
                <span
                  key={p.id || i}
                  className="px-3 py-1 rounded-full bg-[var(--bg-main)] border border-[var(--border-card)] text-xs font-bold text-[var(--text-main)] flex items-center gap-1.5"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>{p.name}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── QUESTION ACTIVE STAGE ── */}
      {gameStatus === 'question_active' && currentLiveQuestion && (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] shadow-md">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black px-3 py-1 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 font-mono">
                Câu {currentIndex + 1} / {totalQuestions}
              </span>
              <span className="text-xs font-bold text-[var(--text-muted)]">
                {currentLiveQuestion.category}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 text-xs font-bold text-amber-500 font-mono">
                <span>{score.toLocaleString()} đ</span>
              </div>
              {streak > 1 && (
                <div className="flex items-center gap-1 text-xs font-bold text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-full border border-orange-500/30">
                  <Flame className="w-3.5 h-3.5 fill-current" />
                  <span>{streak}</span>
                </div>
              )}
            </div>

            <div
              className={`px-4 py-1.5 rounded-xl font-mono font-black text-base flex items-center gap-1.5 ${
                timeLeft <= 5
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-[var(--bg-main)] text-amber-500 border border-amber-500/30'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{timeLeft}s</span>
            </div>
          </div>

          <div className="p-8 sm:p-12 rounded-3xl bg-[var(--bg-card)] border-2 border-amber-500/40 shadow-2xl text-center space-y-4">
            <h2 className="font-serif font-black text-2xl sm:text-4xl text-[var(--text-main)] leading-relaxed">
              {currentLiveQuestion.questionText}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {currentLiveQuestion.options.map((opt, idx) => {
              const letter = String.fromCharCode(65 + idx);
              const isSelected = selectedOption === idx;

              let btnClass =
                'bg-[var(--bg-card)] border-[var(--border-card)] text-[var(--text-main)] hover:border-amber-500/60 hover:scale-[1.02] cursor-pointer';
              if (isSelected) {
                btnClass =
                  'bg-amber-500 text-slate-950 border-amber-400 font-black shadow-xl shadow-amber-500/30 scale-[1.02]';
              } else if (isAnswered) {
                btnClass = 'bg-[var(--bg-card)] border-[var(--border-card)] opacity-40 cursor-not-allowed';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`p-6 rounded-3xl border-2 text-left transition-all duration-200 flex items-center gap-4 ${btnClass}`}
                >
                  <div
                    className={`w-10 h-10 rounded-2xl font-black text-base flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-slate-950 text-amber-500' : 'bg-amber-500/15 text-amber-500'
                    }`}
                  >
                    {letter}
                  </div>
                  <span className="font-serif font-bold text-base sm:text-lg flex-1">{opt}</span>
                </button>
              );
            })}
          </div>

          {isAnswered && mode === 'live' && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-center text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center justify-center gap-2 animate-fadeIn">
              <Lock className="w-4 h-4" />
              <span>Đã khóa đáp án! Đang đợi Quản trò công bố kết quả...</span>
            </div>
          )}
        </div>
      )}

      {/* ── SHOWING ANSWER STAGE ── */}
      {gameStatus === 'showing_answer' && currentLiveQuestion && (
        <div className="space-y-6 animate-fadeIn">
          {(() => {
            const isUserCorrect = selectedOption === currentLiveQuestion.correctAnswerIndex;

            return (
              <div
                className={`p-8 rounded-3xl border-2 text-center space-y-3 shadow-2xl ${
                  isUserCorrect
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                    : 'bg-red-500/20 border-red-500 text-red-400'
                }`}
              >
                <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center bg-white/10">
                  {isUserCorrect ? (
                    <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                  ) : (
                    <XCircle className="w-10 h-10 text-red-400" />
                  )}
                </div>

                <h3 className="font-serif font-black text-3xl sm:text-4xl text-[var(--text-main)]">
                  {isUserCorrect ? 'Chính Xác!' : selectedOption !== null ? 'Chưa Đúng Rồi!' : 'Hết Giờ!'}
                </h3>

                {isUserCorrect && (
                  <p className="font-mono font-black text-lg text-amber-500">
                    +{lastRoundScoreAdded.toLocaleString()} Điểm
                  </p>
                )}
              </div>
            );
          })()}

          <div className="p-6 sm:p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] space-y-4 shadow-xl">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Đáp án đúng là:
              </span>
              <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 font-serif font-black text-lg sm:text-xl">
                {String.fromCharCode(65 + currentLiveQuestion.correctAnswerIndex)}.{' '}
                {currentLiveQuestion.options[currentLiveQuestion.correctAnswerIndex]}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[var(--border-card)]">
              {currentLiveQuestion.scriptureRef && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-amber-500/20 text-amber-600 dark:text-amber-400 font-mono text-xs font-bold">
                  <VeriduScriptureIcon className="w-3.5 h-3.5" />
                  <span>{currentLiveQuestion.scriptureRef}</span>
                </span>
              )}
              {currentLiveQuestion.explanation && (
                <p className="font-serif italic text-xs sm:text-sm text-[var(--text-main)] leading-relaxed pl-3 border-l-2 border-amber-500">
                  &ldquo;{currentLiveQuestion.explanation}&rdquo;
                </p>
              )}
            </div>
          </div>

          {mode === 'solo' && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={handleNextSoloQuestion}
                className="px-8 py-3.5 rounded-2xl bg-amber-500 text-slate-950 font-serif font-black text-base flex items-center gap-2 hover:bg-amber-400 transition shadow-xl shadow-amber-500/30 cursor-pointer"
              >
                <span>{currentIndex + 1 < questions.length ? 'Sang Câu Kế Tiếp' : 'Xem Kết Quả Tổng Kết'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── LIVE LEADERBOARD STAGE ── */}
      {gameStatus === 'leaderboard' && (
        <div className="glass-panel p-6 sm:p-10 rounded-3xl border border-amber-500/30 shadow-2xl space-y-6 animate-fadeIn">
          <div className="text-center space-y-1">
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-amber-500/10 text-amber-500 text-xs font-bold uppercase tracking-wider">
              <VeriduCrownIcon className="w-3.5 h-3.5" /> Bảng Xếp Hạng Tức Thì
            </div>
            <h2 className="font-serif font-black text-2xl sm:text-3xl text-[var(--text-main)]">
              Top Chiến Binh Dẫn Đầu
            </h2>
          </div>

          <div className="space-y-3">
            {liveLeaderboard.slice(0, 5).map((p, idx) => (
              <div
                key={p.id || idx}
                className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${
                  idx === 0
                    ? 'bg-amber-500/20 border-amber-500/60 shadow-lg'
                    : 'bg-[var(--bg-main)] border-[var(--border-card)]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-8 h-8 rounded-xl font-black text-xs flex items-center justify-center ${
                      idx === 0 ? 'bg-amber-500 text-slate-950' : 'bg-[var(--bg-card)] text-[var(--text-muted)]'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <div className="w-10 h-10 rounded-full overflow-hidden relative border border-amber-500/40">
                    {p.avatarUrl ? (
                      <Image src={p.avatarUrl} alt="" fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full bg-amber-500/20 text-amber-500 font-bold flex items-center justify-center text-xs">
                        {p.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <span className="font-serif font-bold text-sm text-[var(--text-main)]">
                    {p.name}{' '}
                    {p.characterName && <span className="text-[11px] text-amber-500">({p.characterName})</span>}
                  </span>
                </div>

                <span className="font-mono font-black text-base text-amber-500">
                  {p.score.toLocaleString()} đ
                </span>
              </div>
            ))}
          </div>

          <div className="text-center text-xs text-[var(--text-muted)] italic pt-2">
            Đang đợi Quản trò chuyển sang câu hỏi tiếp theo...
          </div>
        </div>
      )}

      {/* ── FINAL GAME OVER / PODIUM STAGE ── */}
      {gameStatus === 'ended' && (
        <div className="glass-panel p-8 sm:p-12 rounded-3xl border-2 border-amber-500/50 shadow-2xl text-center space-y-8 animate-fadeIn">
          <div className="w-20 h-20 rounded-full bg-amber-500/20 border-2 border-amber-500 text-amber-500 flex items-center justify-center mx-auto shadow-xl">
            <Trophy className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <h2 className="font-serif font-black text-3xl sm:text-5xl text-[var(--text-main)]">
              Hoàn Tất Trận Đấu!
            </h2>
            <p className="font-serif text-sm sm:text-base text-[var(--text-muted)] italic">
              Chúc mừng bạn đã hoàn thành thử thách tri thức Lời Chúa.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
            <div className="p-5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                Tổng Điểm
              </span>
              <div className="font-mono font-black text-3xl text-amber-500">{score.toLocaleString()} đ</div>
            </div>
            <div className="p-5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                Tỉ Lệ Chính Xác
              </span>
              <div className="font-mono font-black text-3xl text-emerald-500">
                {correctCount}/{totalQuestions} ({Math.min(100, Math.round((correctCount / Math.max(1, totalQuestions)) * 100))}%)
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            {mode === 'solo' && (
              <button
                type="button"
                onClick={handleRestartSolo}
                className="px-7 py-3.5 rounded-2xl bg-indigo-600 text-white font-serif font-black text-sm flex items-center gap-2 hover:bg-indigo-500 transition shadow-xl shadow-indigo-600/20 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Luyện Tập Lượt Mới</span>
              </button>
            )}
            <Link
              href="/quiz"
              className="px-8 py-3.5 rounded-2xl bg-amber-500 text-slate-950 font-serif font-black text-sm flex items-center gap-2 hover:bg-amber-400 transition shadow-xl shadow-amber-500/20"
            >
              <span>Về Trang Đấu Trường Quiz</span>
            </Link>
          </div>
        </div>
      )}

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onSuccess={() => {
            setShowAuthModal(false);
            const u = getStoredUser();
            setUser(u);
            if (u) setPlayerName(u.displayName || u.christianName || u.username || 'Thí Sinh');
          }}
        />
      )}
    </div>
  );
}
