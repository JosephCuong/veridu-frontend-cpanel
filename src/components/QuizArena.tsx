'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import { getStoredUser, UserProfile } from '@/lib/auth';
import AuthModal from '@/components/AuthModal';
import {
  QuizQuestion,
  PublicQuizQuestion,
  LiveRoundPlayerResult,
  QuizRoomMetadata,
  ParticipantState,
  BIBLICAL_AVATARS,
  BiblicalAvatar,
  calculateSpeedBonus,
  fetchQuizQuestions,
  fetchQuizRoomByPin,
  recordQuizAttempt,
  playQuizTone,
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
  Volume2,
  VolumeX,
  BookOpen,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { VeriduScriptureIcon, VeriduCrownIcon } from '@/components/icons/VeriduIcons';

interface QuizArenaProps {
  mode: 'solo' | 'live';
  roomPin?: string;
  category?: string;
  difficulty?: string;
  gradeLevel?: string;
  questionCount?: number;
}

interface ReviewItem {
  questionText: string;
  category: string;
  options: string[];
  selectedOption: number | null;
  correctAnswerIndex: number;
  isCorrect: boolean;
  explanation?: string;
  scriptureRef?: string;
}

export default function QuizArena({
  mode,
  roomPin = '',
  category = 'all',
  difficulty = 'all',
  gradeLevel = 'all',
  questionCount = 10,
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
  const [soundEnabled, setSoundEnabled] = useState(true);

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
  const [currentLiveQuestion, setCurrentLiveQuestion] = useState<(QuizQuestion | PublicQuizQuestion) | null>(null);
  const [totalQuestions, setTotalQuestions] = useState(questionCount);
  const [maxQuestionTime, setMaxQuestionTime] = useState(20);
  const [timeLeft, setTimeLeft] = useState(20);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [lastRoundScoreAdded, setLastRoundScoreAdded] = useState(0);
  const [lastRoundCorrect, setLastRoundCorrect] = useState<boolean | null>(null);
  const [reviewHistory, setReviewHistory] = useState<ReviewItem[]>([]);
  const [showReview, setShowReview] = useState(false);

  // Live Room Presence & Leaderboard
  const [lobbyParticipants, setLobbyParticipants] = useState<ParticipantState[]>([]);
  const [liveLeaderboard, setLiveLeaderboard] = useState<ParticipantState[]>([]);
  const roomChannelRef = useRef<any>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const attemptRecordedRef = useRef(false);

  // Stable refs
  const playerKeyRef = useRef<string>('');
  const scoreRef = useRef(0);
  const correctCountRef = useRef(0);
  const totalQuestionsRef = useRef(questionCount);
  const selectedOptionRef = useRef<number | null>(null);
  const roomMetaRef = useRef<QuizRoomMetadata | null>(null);
  const userRef = useRef<UserProfile | null>(null);
  const playerNameRef = useRef('');
  const avatarRef = useRef<BiblicalAvatar>(BIBLICAL_AVATARS[0]);
  const soundEnabledRef = useRef(true);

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
    selectedOptionRef.current = selectedOption;
  }, [selectedOption]);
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
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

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

  // ── LIVE MODE REALTIME WEBSOCKET SYNC (Authoritative Host Scoring + Auto Reconnect Sync) ──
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
        const clamped = Math.max(0, remaining);
        setTimeLeft(clamped);
        if (clamped > 0 && clamped <= 5) {
          playQuizTone('tick', soundEnabledRef.current);
        }
        if (clamped <= 0 && timerRef.current) {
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
          const fullDuration = Number(data.maxTime) || roomMetaRef.current?.timePerQuestionSeconds || duration;
          setGameStatus('question_active');
          setCurrentIndex(data.questionIndex || 0);
          setCurrentLiveQuestion(data.questionData || null);
          setTotalQuestions(data.totalQuestions || totalQuestionsRef.current || 10);
          setMaxQuestionTime(fullDuration);
          setSelectedOption(null);
          setIsAnswered(false);
          setLastRoundScoreAdded(0);
          setLastRoundCorrect(null);
          startLiveCountdown(duration);
        } else if (data.status === 'showing_answer') {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          setTimeLeft(0);
          setGameStatus('showing_answer');
          setCurrentIndex(data.questionIndex || 0);
          const revealedQ: QuizQuestion | null = data.questionData || null;
          setCurrentLiveQuestion(revealedQ);

          // Apply authoritative score & streak from Host's roundResults map
          const roundResults: Record<string, LiveRoundPlayerResult> | undefined = data.roundResults;
          const myResult = roundResults?.[stableKey];
          if (myResult) {
            setScore(myResult.totalScore);
            setStreak(myResult.streak);
            setLastRoundScoreAdded(myResult.scoreAdded);
            setLastRoundCorrect(myResult.isCorrect);
            if (myResult.isCorrect) {
              setCorrectCount((prev) => prev + 1);
              playQuizTone('correct', soundEnabledRef.current);
            } else {
              playQuizTone('wrong', soundEnabledRef.current);
            }
          } else if (revealedQ && typeof revealedQ.correctAnswerIndex === 'number') {
            const localOk = selectedOptionRef.current === revealedQ.correctAnswerIndex;
            setLastRoundCorrect(localOk);
            playQuizTone(localOk ? 'correct' : 'wrong', soundEnabledRef.current);
          }

          if (Array.isArray(data.leaderboard)) {
            setLiveLeaderboard(data.leaderboard);
          }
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
          playQuizTone('finish', soundEnabledRef.current);
          if (Array.isArray(data.leaderboard)) {
            setLiveLeaderboard(data.leaderboard);
            const me = data.leaderboard.find((p: ParticipantState) => p.id === stableKey);
            if (me) {
              setScore(me.score);
              scoreRef.current = me.score;
            }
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
          // Ask Host for active state immediately (handles late-join or page refresh seamlessly!)
          channel.send({
            type: 'broadcast',
            event: 'request_sync',
            payload: { playerId: stableKey },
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
  const startSoloQuestion = useCallback((idx: number, qList: QuizQuestion[]) => {
    if (timerRef.current) clearInterval(timerRef.current);

    setCurrentIndex(idx);
    setCurrentLiveQuestion(qList[idx]);
    setGameStatus('question_active');
    setMaxQuestionTime(20);
    setTimeLeft(20);
    setSelectedOption(null);
    setIsAnswered(false);
    setLastRoundScoreAdded(0);
    setLastRoundCorrect(null);

    let sec = 20;
    timerRef.current = setInterval(() => {
      sec -= 1;
      const clamped = Math.max(0, sec);
      setTimeLeft(clamped);
      if (clamped > 0 && clamped <= 5) {
        playQuizTone('tick', soundEnabledRef.current);
      }
      if (clamped <= 0) {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        const q = qList[idx];
        setStreak(0);
        setLastRoundCorrect(false);
        playQuizTone('wrong', soundEnabledRef.current);
        if (q) {
          setReviewHistory((prev) => [
            ...prev,
            {
              questionText: q.questionText,
              category: q.category,
              options: q.options,
              selectedOption: null,
              correctAnswerIndex: q.correctAnswerIndex,
              isCorrect: false,
              explanation: q.explanation,
              scriptureRef: q.scriptureRef,
            },
          ]);
        }
        setGameStatus('showing_answer');
      }
    }, 1000);
  }, []);

  useEffect(() => {
    if (mode !== 'solo') return;
    let cancelled = false;
    async function initSolo() {
      setSoloLoading(true);
      setSoloEmptyError('');
      setReviewHistory([]);
      setShowReview(false);
      attemptRecordedRef.current = false;
      const data = await fetchQuizQuestions(category === 'all' ? undefined : category, questionCount, {
        difficulty: difficulty === 'all' ? undefined : difficulty,
        gradeLevel: gradeLevel === 'all' ? undefined : gradeLevel,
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
  }, [mode, category, difficulty, gradeLevel, questionCount, startSoloQuestion]);

  const handleNextSoloQuestion = useCallback(() => {
    if (currentIndex + 1 < questions.length) {
      startSoloQuestion(currentIndex + 1, questions);
    } else {
      setGameStatus('ended');
      playQuizTone('finish', soundEnabledRef.current);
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
  }, [currentIndex, questions, startSoloQuestion, user, correctCount, playerName, selectedAvatar.avatarUrl, category, score]);

  const handleRestartSolo = async () => {
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setReviewHistory([]);
    setShowReview(false);
    attemptRecordedRef.current = false;
    setSoloLoading(true);
    const data = await fetchQuizQuestions(category === 'all' ? undefined : category, questionCount, {
      difficulty: difficulty === 'all' ? undefined : difficulty,
      gradeLevel: gradeLevel === 'all' ? undefined : gradeLevel,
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
  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (isAnswered || gameStatus !== 'question_active' || !currentLiveQuestion) return;

      setIsAnswered(true);
      setSelectedOption(optionIndex);

      if (mode === 'live' && roomChannelRef.current) {
        // Send ONLY chosen option index — Host grades authoritatively!
        roomChannelRef.current.send({
          type: 'broadcast',
          event: 'submit_answer',
          payload: {
            playerId: playerKeyRef.current || `player_${user?.id || playerName}`,
            userId: user?.id,
            name: playerName,
            questionIndex: currentIndex,
            answerIndex: optionIndex,
          },
        });
      } else if (mode === 'solo') {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        const fullQ = currentLiveQuestion as QuizQuestion;
        const isCorrect = optionIndex === fullQ.correctAnswerIndex;
        let addedScore = 0;

        if (isCorrect) {
          addedScore = calculateSpeedBonus(timeLeft, maxQuestionTime, streak);
          setScore((prev) => prev + addedScore);
          setCorrectCount((prev) => prev + 1);
          setStreak((prev) => prev + 1);
          setLastRoundScoreAdded(addedScore);
          setLastRoundCorrect(true);
          playQuizTone('correct', soundEnabledRef.current);
        } else {
          setStreak(0);
          setLastRoundScoreAdded(0);
          setLastRoundCorrect(false);
          playQuizTone('wrong', soundEnabledRef.current);
        }

        setReviewHistory((prev) => [
          ...prev,
          {
            questionText: fullQ.questionText,
            category: fullQ.category,
            options: fullQ.options,
            selectedOption: optionIndex,
            correctAnswerIndex: fullQ.correctAnswerIndex,
            isCorrect,
            explanation: fullQ.explanation,
            scriptureRef: fullQ.scriptureRef,
          },
        ]);

        setGameStatus('showing_answer');
      }
    },
    [isAnswered, gameStatus, currentLiveQuestion, mode, user?.id, playerName, currentIndex, timeLeft, maxQuestionTime, streak]
  );

  // ── Keyboard Shortcuts (A/B/C/D or 1/2/3/4; Enter to advance in Solo) ──
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (gameStatus === 'question_active' && !isAnswered && currentLiveQuestion) {
        const keyMap: Record<string, number> = {
          a: 0,
          '1': 0,
          b: 1,
          '2': 1,
          c: 2,
          '3': 2,
          d: 3,
          '4': 3,
        };
        const idx = keyMap[e.key.toLowerCase()];
        if (idx !== undefined && idx < currentLiveQuestion.options.length) {
          e.preventDefault();
          handleSelectOption(idx);
        }
      } else if (gameStatus === 'showing_answer' && mode === 'solo' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNextSoloQuestion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameStatus, isAnswered, currentLiveQuestion, mode, handleSelectOption, handleNextSoloQuestion]);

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

  const revealedQuestion =
    gameStatus === 'showing_answer' && currentLiveQuestion && 'correctAnswerIndex' in currentLiveQuestion
      ? (currentLiveQuestion as QuizQuestion)
      : null;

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
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] shadow-md">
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
              <button
                type="button"
                onClick={() => setSoundEnabled((prev) => !prev)}
                className="p-1.5 rounded-lg bg-[var(--bg-main)] border border-[var(--border-card)] text-[var(--text-muted)] hover:text-amber-500 cursor-pointer"
                title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>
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

          {/* Visual progress bar */}
          <div className="w-full h-1.5 rounded-full bg-[var(--border-card)] overflow-hidden">
            <div
              className="h-full bg-amber-500 transition-all duration-300"
              style={{ width: `${Math.round(((currentIndex + 1) / Math.max(1, totalQuestions)) * 100)}%` }}
            />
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

          <div className="text-center text-[11px] text-[var(--text-muted)] hidden sm:block">
            Mẹo nhanh: Nhấn phím <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-card)] font-mono">A</kbd>–<kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-card)] font-mono">D</kbd> hoặc <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-card)] font-mono">1</kbd>–<kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-card)] font-mono">4</kbd> để chọn đáp án nhanh.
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
      {gameStatus === 'showing_answer' && revealedQuestion && (
        <div className="space-y-6 animate-fadeIn">
          {(() => {
            const isUserCorrect =
              lastRoundCorrect !== null
                ? lastRoundCorrect
                : selectedOption === revealedQuestion.correctAnswerIndex;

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
                {String.fromCharCode(65 + revealedQuestion.correctAnswerIndex)}.{' '}
                {revealedQuestion.options[revealedQuestion.correctAnswerIndex]}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[var(--border-card)]">
              {revealedQuestion.scriptureRef && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-amber-500/20 text-amber-600 dark:text-amber-400 font-mono text-xs font-bold">
                  <VeriduScriptureIcon className="w-3.5 h-3.5" />
                  <span>{revealedQuestion.scriptureRef}</span>
                </span>
              )}
              {revealedQuestion.explanation && (
                <p className="font-serif italic text-xs sm:text-sm text-[var(--text-main)] leading-relaxed pl-3 border-l-2 border-amber-500">
                  &ldquo;{revealedQuestion.explanation}&rdquo;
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
                <span>{currentIndex + 1 < questions.length ? 'Sang Câu Kế Tiếp (Enter)' : 'Xem Kết Quả Tổng Kết'}</span>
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

      {/* ── FINAL GAME OVER / PODIUM & SOLO REVIEW STAGE ── */}
      {gameStatus === 'ended' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="glass-panel p-8 sm:p-12 rounded-3xl border-2 border-amber-500/50 shadow-2xl text-center space-y-8">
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

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {mode === 'solo' && reviewHistory.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowReview((prev) => !prev)}
                  className="px-6 py-3.5 rounded-2xl bg-[var(--bg-card)] border border-amber-500/40 hover:border-amber-500 text-[var(--text-main)] font-serif font-bold text-sm flex items-center gap-2 transition cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-amber-500" />
                  <span>Xem Lại Đáp Án &amp; Chú Giải ({reviewHistory.length})</span>
                  {showReview ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              )}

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

          {/* Solo Review Summary */}
          {mode === 'solo' && showReview && reviewHistory.length > 0 && (
            <div className="p-6 sm:p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] shadow-xl space-y-4">
              <h3 className="font-serif font-black text-xl text-[var(--text-main)] flex items-center gap-2 border-b border-[var(--border-card)] pb-3">
                <VeriduScriptureIcon className="w-5 h-5 text-amber-500" />
                <span>Ôn Tập Chi Tiết Các Câu Vừa Làm</span>
              </h3>

              <div className="space-y-4">
                {reviewHistory.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-4 sm:p-5 rounded-2xl border space-y-2.5 ${
                      item.isCorrect
                        ? 'bg-emerald-500/5 border-emerald-500/30'
                        : 'bg-rose-500/5 border-rose-500/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-[11px] font-mono">
                          <span className="font-bold text-amber-500">Câu {idx + 1}</span>
                          <span className="text-[var(--text-muted)]">&bull; {item.category}</span>
                          {item.scriptureRef && (
                            <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold">
                              {item.scriptureRef}
                            </span>
                          )}
                        </div>
                        <p className="font-serif font-bold text-sm sm:text-base text-[var(--text-main)]">
                          {item.questionText}
                        </p>
                      </div>
                      {item.isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-1" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-1" />
                      )}
                    </div>

                    <div className="text-xs space-y-1">
                      {!item.isCorrect && (
                        <div className="text-rose-500 font-semibold">
                          Bạn chọn:{' '}
                          {item.selectedOption !== null
                            ? `${String.fromCharCode(65 + item.selectedOption)}. ${item.options[item.selectedOption]}`
                            : 'Hết giờ (chưa trả lời)'}
                        </div>
                      )}
                      <div className="text-emerald-600 dark:text-emerald-400 font-bold">
                        Đáp án đúng: {String.fromCharCode(65 + item.correctAnswerIndex)}.{' '}
                        {item.options[item.correctAnswerIndex]}
                      </div>
                    </div>

                    {item.explanation && (
                      <p className="text-xs font-serif italic text-[var(--text-muted)] pl-3 border-l-2 border-amber-500/60">
                        {item.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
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
