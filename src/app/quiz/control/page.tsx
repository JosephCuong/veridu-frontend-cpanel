'use client';
export const dynamic = 'force-dynamic';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabaseClient';
import { getStoredUser, UserProfile } from '@/lib/auth';
import {
  QuizQuestion,
  QuizRoomMetadata,
  ParticipantState,
  LiveRoundPlayerResult,
  fetchQuizQuestions,
  createQuizRoom,
  fetchManagedQuizRooms,
  fetchHostQuizRoomByPin,
  deleteQuizRoom,
  updateQuizRoom,
  isQuizManagerUser,
  shuffleArray,
  shuffleQuestionOptions,
  stripQuestionForLiveBroadcast,
  calculateSpeedBonus,
  playQuizTone,
} from '@/lib/quiz';
import * as XLSX from 'xlsx';
import {
  Play,
  Lock,
  Unlock,
  ArrowRight,
  UserX,
  Users,
  Trophy,
  RotateCcw,
  FileSpreadsheet,
  Download,
  Database,
  CheckCircle2,
  Clock,
  Radio,
  Flame,
  Copy,
  Check,
  AlertCircle,
  Loader2,
  BarChart3,
  QrCode,
  Volume2,
  VolumeX,
  Trash2,
} from 'lucide-react';
import { VeriduCrownIcon, VeriduScriptureIcon, VeriduKeysIcon } from '@/components/icons/VeriduIcons';

interface BankStats {
  totalAll: number;
  bySubject: Record<string, number>;
  byDifficulty: Record<string, number>;
  byGrade: Record<string, number>;
}

export default function GLVRoomControlPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  // Setup Wizard State
  const [roomTitle, setRoomTitle] = useState('Đấu Trường Giáo Lý & Kinh Thánh VERIDU');
  const [progressionMode, setProgressionMode] = useState<'host_manual' | 'auto_timer'>('host_manual');
  const [timePerQuestion, setTimePerQuestion] = useState(20);
  const [maxParticipants, setMaxParticipants] = useState(50);
  const [setupTab, setSetupTab] = useState<'bank' | 'upload'>('bank');
  const [bankCategory, setBankCategory] = useState('Tất cả');
  const [bankDifficulty, setBankDifficulty] = useState('Tất cả');
  const [bankGrade, setBankGrade] = useState('Tất cả');
  const [bankQuantity, setBankQuantity] = useState(10);
  const [bankStats, setBankStats] = useState<BankStats | null>(null);
  const [uploadedQuestions, setUploadedQuestions] = useState<QuizQuestion[]>([]);
  const [uploadError, setUploadError] = useState('');
  const [setupError, setSetupError] = useState('');
  const [creatingRoom, setCreatingRoom] = useState(false);
  const [managedRooms, setManagedRooms] = useState<QuizRoomMetadata[]>([]);
  const [loadingManagedRooms, setLoadingManagedRooms] = useState(false);
  const [resumingPin, setResumingPin] = useState<string | null>(null);

  // Active Room State
  const [roomPin, setRoomPin] = useState('');
  const [roomStatus, setRoomStatus] = useState<
    'setup' | 'waiting' | 'question_active' | 'showing_answer' | 'leaderboard' | 'ended'
  >('setup');
  const [isLocked, setIsLocked] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [participants, setParticipants] = useState<ParticipantState[]>([]);
  const [connectedPlayerCount, setConnectedPlayerCount] = useState(0);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [answerCounts, setAnswerCounts] = useState<number[]>([0, 0, 0, 0]);
  const [answeredPlayerIds, setAnsweredPlayerIds] = useState<string[]>([]);
  const [copiedLink, setCopiedLink] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);

  // Authoritative refs (prevent stale closures & avoid tearing down Realtime channel)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const roomChannelRef = useRef<any>(null);
  const roomPinRef = useRef('');
  const roomStatusRef = useRef<'setup' | 'waiting' | 'question_active' | 'showing_answer' | 'leaderboard' | 'ended'>('setup');
  const currentQIndexRef = useRef(0);
  const questionsRef = useRef<QuizQuestion[]>([]);
  const participantsRef = useRef<ParticipantState[]>([]);
  const connectedCountRef = useRef(0);
  const progressionModeRef = useRef<'host_manual' | 'auto_timer'>('host_manual');
  const timePerQuestionRef = useRef(20);
  const timeLeftRef = useRef(20);
  const isLockedRef = useRef(false);
  const soundEnabledRef = useRef(true);
  const roundResultsRef = useRef<Record<string, LiveRoundPlayerResult>>({});
  const autoRevealScheduledRef = useRef(false);

  useEffect(() => {
    roomPinRef.current = roomPin;
  }, [roomPin]);
  useEffect(() => {
    roomStatusRef.current = roomStatus;
  }, [roomStatus]);
  useEffect(() => {
    currentQIndexRef.current = currentQIndex;
  }, [currentQIndex]);
  useEffect(() => {
    questionsRef.current = questions;
  }, [questions]);
  useEffect(() => {
    participantsRef.current = participants;
  }, [participants]);
  useEffect(() => {
    connectedCountRef.current = connectedPlayerCount;
  }, [connectedPlayerCount]);
  useEffect(() => {
    progressionModeRef.current = progressionMode;
  }, [progressionMode]);
  useEffect(() => {
    timePerQuestionRef.current = timePerQuestion;
  }, [timePerQuestion]);
  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);
  useEffect(() => {
    isLockedRef.current = isLocked;
  }, [isLocked]);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (autoTimeoutRef.current) {
      clearTimeout(autoTimeoutRef.current);
      autoTimeoutRef.current = null;
    }
    autoRevealScheduledRef.current = false;
  }, []);

  const loadManagedRoomsList = useCallback(async () => {
    setLoadingManagedRooms(true);
    try {
      const list = await fetchManagedQuizRooms();
      setManagedRooms(list);
    } finally {
      setLoadingManagedRooms(false);
    }
  }, []);

  const handleResumeRoom = useCallback(async (pinToOpen: string) => {
    setSetupError('');
    setResumingPin(pinToOpen);
    try {
      const { room, error } = await fetchHostQuizRoomByPin(pinToOpen);
      if (!room || !room.questions || room.questions.length === 0) {
        setSetupError(error || 'Không thể tải dữ liệu phòng thi đã tạo.');
        return;
      }
      clearTimers();
      setRoomTitle(room.title);
      setProgressionMode(room.progressionMode);
      setTimePerQuestion(room.timePerQuestionSeconds);
      setMaxParticipants(room.maxParticipants);
      setRoomPin(room.roomPin);
      setQuestions(room.questions);
      setParticipants(Array.isArray(room.leaderboard) ? room.leaderboard : []);
      setConnectedPlayerCount(0);
      setIsLocked(Boolean(room.isLocked));
      setCurrentQIndex(0);
      setTimeLeft(room.timePerQuestionSeconds);
      setAnswerCounts([0, 0, 0, 0]);
      setAnsweredPlayerIds([]);
      roundResultsRef.current = {};
      setQrFailed(false);
      setRoomStatus('waiting');
      if (room.status !== 'waiting') {
        await updateQuizRoom(room.roomPin, { status: 'waiting', current_question_index: 0 });
      }
    } finally {
      setResumingPin(null);
    }
  }, [clearTimers]);

  const handleDeleteManagedRoom = useCallback(async (pinToDelete: string) => {
    const ok = await deleteQuizRoom(pinToDelete);
    if (ok) {
      setManagedRooms((prev) => prev.filter((r) => r.roomPin !== pinToDelete));
    }
  }, []);

  useEffect(() => {
    const stored = getStoredUser();
    setUser(stored);
    setAuthChecked(true);

    fetch('/api/quiz-bank/list?limit=1&includeStats=1')
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && data.stats) {
          setBankStats(data.stats);
        }
      })
      .catch(() => {});

    if (isQuizManagerUser(stored)) {
      loadManagedRoomsList();
      if (typeof window !== 'undefined') {
        const resumeParam = new URLSearchParams(window.location.search).get('resume');
        if (resumeParam && /^\d{6}$/.test(resumeParam.trim())) {
          handleResumeRoom(resumeParam.trim());
        }
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (autoTimeoutRef.current) clearTimeout(autoTimeoutRef.current);
    };
  }, [loadManagedRoomsList, handleResumeRoom]);

  // ── Setup & Creation ──
  const generateRandomPin = () => Math.floor(100000 + Math.random() * 900000).toString();

  const handleCreateRoom = async () => {
    setSetupError('');
    setCreatingRoom(true);
    try {
      let finalQuestions: QuizQuestion[] = [];

      if (setupTab === 'bank') {
        const data = await fetchQuizQuestions(
          bankCategory === 'Tất cả' ? undefined : bankCategory,
          bankQuantity,
          {
            difficulty: bankDifficulty === 'Tất cả' ? undefined : bankDifficulty,
            gradeLevel: bankGrade === 'Tất cả' ? undefined : bankGrade,
            shuffle: true,
            shuffleOptions: true,
          }
        );
        if (data.length === 0) {
          setSetupError('Không tìm thấy câu hỏi phù hợp trong ngân hàng với bộ lọc đã chọn.');
          return;
        }
        finalQuestions = data;
      } else {
        if (uploadedQuestions.length === 0) {
          setSetupError('Vui lòng tải lên tệp Excel/CSV chứa danh sách câu hỏi hợp lệ.');
          return;
        }
        finalQuestions = shuffleArray(uploadedQuestions).map(shuffleQuestionOptions);
      }

      const pin = generateRandomPin();
      const { room: created, error } = await createQuizRoom({
        roomPin: pin,
        title: roomTitle.trim() || 'Đấu Trường Giáo Lý & Kinh Thánh VERIDU',
        hostId: user?.id,
        hostName: user?.displayName || user?.christianName || user?.username || 'Quản Trò GLV',
        progressionMode,
        timePerQuestionSeconds: timePerQuestion,
        maxParticipants,
        questions: finalQuestions,
      });

      if (created) {
        setRoomPin(pin);
        setQuestions(finalQuestions);
        setParticipants([]);
        setConnectedPlayerCount(0);
        setIsLocked(false);
        setCurrentQIndex(0);
        setAnswerCounts([0, 0, 0, 0]);
        setAnsweredPlayerIds([]);
        roundResultsRef.current = {};
        setQrFailed(false);
        setRoomStatus('waiting');
      } else {
        setSetupError(error || 'Không thể tạo phòng thi. Vui lòng kiểm tra quyền GLV/Admin và thử lại.');
      }
    } finally {
      setCreatingRoom(false);
    }
  };

  // ── Excel / CSV File Upload Handler ──
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      setUploadError('Tệp tải lên vượt quá giới hạn 3MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const buffer = evt.target?.result;
        const wb = XLSX.read(buffer, { type: 'array' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        if (data.length === 0) {
          setUploadError('Tệp rỗng hoặc không đúng định dạng mẫu.');
          return;
        }

        const parsed: QuizQuestion[] = data
          .map((row: any, idx: number) => {
            const correctLetter = String(
              row.DapAnDung ?? row['Đáp án đúng'] ?? row.Correct ?? row.correct_answer ?? 'A'
            )
              .toUpperCase()
              .trim();
            let cIdx = 0;
            if (correctLetter === 'B' || correctLetter === '2') cIdx = 1;
            if (correctLetter === 'C' || correctLetter === '3') cIdx = 2;
            if (correctLetter === 'D' || correctLetter === '4') cIdx = 3;

            const opts = [
              row.DapAnA ?? row['Đáp án A'] ?? row.A ?? '',
              row.DapAnB ?? row['Đáp án B'] ?? row.B ?? '',
              row.DapAnC ?? row['Đáp án C'] ?? row.C ?? '',
              row.DapAnD ?? row['Đáp án D'] ?? row.D ?? '',
            ]
              .map((v) => String(v ?? '').trim())
              .filter(Boolean);

            const qText = String(row.TieuDe ?? row.CauHoi ?? row['Câu hỏi'] ?? row.Title ?? row.title ?? '').trim();
            if (!qText || opts.length < 2) return null;

            return {
              id: `upload-${idx + 1}`,
              category: String(row.PhanMon ?? row.ChuDe ?? row['Chủ đề'] ?? row['Phân môn'] ?? 'Tự Soạn').trim(),
              questionText: qText,
              options: opts,
              correctAnswerIndex: Math.min(cIdx, opts.length - 1),
              explanation: String(row.GiaiThich ?? row['Giải thích'] ?? row.explanation ?? '').trim(),
              scriptureRef: String(row.SachKT ?? row.TrichDan ?? row['Trích dẫn'] ?? row.GoiY ?? '').trim(),
              difficulty: String(row.DoKho ?? row['Độ khó'] ?? 'Trung Bình').trim(),
            } as QuizQuestion;
          })
          .filter(Boolean) as QuizQuestion[];

        if (parsed.length === 0) {
          setUploadError('Không đọc được câu hỏi hợp lệ nào. Hãy dùng đúng cột theo File Mẫu.');
          return;
        }
        setUploadedQuestions(parsed);
      } catch (err: any) {
        setUploadError('Lỗi đọc tệp Excel/CSV: ' + err.message);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const downloadSampleTemplate = () => {
    const sampleData = [
      {
        'Chủ đề': 'Cựu Ước',
        'Độ khó': 'Dễ',
        'Câu hỏi': 'Thiên Chúa đã ban Mười Điều Răn cho ai và tại ngọn núi nào?',
        'Đáp án A': 'Môsê tại Núi Sinai',
        'Đáp án B': 'Áp-ra-ham tại Núi Mô-ri-gia',
        'Đáp án C': 'Vua Đavít tại Núi Si-on',
        'Đáp án D': 'Tiên tri Ê-li-a tại Núi Cát-minh',
        'Đáp án đúng': 'A',
        'Giải thích': 'Môsê đón nhận Thập Giới trong hành trình Xuất Hành.',
        'Trích dẫn': 'Xh 20,1-17',
      },
      {
        'Chủ đề': 'Giáo Lý',
        'Độ khó': 'Trung Bình',
        'Câu hỏi': 'Bí tích nào là Nguồn gốc và Đỉnh cao của đời sống Kitô giáo?',
        'Đáp án A': 'Bí tích Thánh Thể',
        'Đáp án B': 'Bí tích Rửa Tội',
        'Đáp án C': 'Bí tích Thêm Sức',
        'Đáp án D': 'Bí tích Hòa Giải',
        'Đáp án đúng': 'A',
        'Giải thích': 'Hiến chế Lumen Gentium số 11 khẳng định Thánh Thể là nguồn mạch và tột đỉnh.',
        'Trích dẫn': 'LG 11',
      },
    ];

    const ws = XLSX.utils.json_to_sheet(sampleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Mau_Cau_Hoi_Quiz');
    XLSX.writeFile(wb, 'Mau_Cau_Hoi_Quiz_VERIDU.xlsx');
  };

  // ── Broadcast + Persist State Helper ──
  const broadcastRoomState = useCallback(
    (
      status: 'waiting' | 'question_active' | 'showing_answer' | 'leaderboard' | 'ended',
      extraData: Record<string, any> = {},
      persistToDb: boolean = true
    ) => {
      const pin = roomPinRef.current;
      const qIdx = typeof extraData.questionIndex === 'number' ? extraData.questionIndex : currentQIndexRef.current;
      const qList = questionsRef.current;
      const lb = Array.isArray(extraData.leaderboard)
        ? extraData.leaderboard
        : [...participantsRef.current].sort((a, b) => b.score - a.score);

      // Anti-cheat: during question_active, NEVER send correctAnswerIndex or explanation to players
      let payloadQuestionData: any = null;
      if (extraData.questionData !== undefined) {
        payloadQuestionData = extraData.questionData;
      } else if (qList[qIdx]) {
        payloadQuestionData =
          status === 'question_active' ? stripQuestionForLiveBroadcast(qList[qIdx]) : qList[qIdx];
      }

      if (roomChannelRef.current && pin) {
        roomChannelRef.current.send({
          type: 'broadcast',
          event: 'sync_state',
          payload: {
            status,
            questionIndex: qIdx,
            questionData: payloadQuestionData,
            totalQuestions: qList.length,
            time: typeof extraData.time === 'number' ? extraData.time : timeLeftRef.current,
            maxTime: timePerQuestionRef.current,
            isLocked: isLockedRef.current,
            ...extraData,
            // Ensure stripped question cannot be overwritten accidentally on question_active
            ...(status === 'question_active' && qList[qIdx]
              ? { questionData: stripQuestionForLiveBroadcast(qList[qIdx]) }
              : {}),
          },
        });
      }

      if (persistToDb && pin) {
        updateQuizRoom(pin, {
          status,
          current_question_index: qIdx,
          is_locked: isLockedRef.current,
          leaderboard: lb,
        });
      }
    },
    []
  );

  // ── Match Control Flows (Ref-safe for auto_timer & authoritative grading!) ──
  const handleEndMatch = useCallback(() => {
    clearTimers();
    roomStatusRef.current = 'ended';
    setRoomStatus('ended');
    playQuizTone('finish', soundEnabledRef.current);
    const sorted = [...participantsRef.current].sort((a, b) => b.score - a.score);
    broadcastRoomState('ended', { leaderboard: sorted });
  }, [broadcastRoomState]);

  const handleShowLeaderboard = useCallback(() => {
    roomStatusRef.current = 'leaderboard';
    setRoomStatus('leaderboard');
    const sorted = [...participantsRef.current].sort((a, b) => b.score - a.score);
    broadcastRoomState('leaderboard', {
      questionIndex: currentQIndexRef.current,
      leaderboard: sorted,
    });
  }, [broadcastRoomState]);

  const handleRevealAnswer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    autoRevealScheduledRef.current = false;
    const idx = currentQIndexRef.current;
    roomStatusRef.current = 'showing_answer';
    setRoomStatus('showing_answer');
    timeLeftRef.current = 0;
    setTimeLeft(0);
    playQuizTone('correct', soundEnabledRef.current);

    // Reset streaks for any participant who did NOT answer this question
    setParticipants((prev) =>
      prev.map((p) => {
        if (p.lastAnswerQuestionIndex !== idx) {
          roundResultsRef.current[p.id] = {
            isCorrect: false,
            scoreAdded: 0,
            totalScore: p.score,
            streak: 0,
            answerIndex: null,
          };
          return { ...p, streak: 0, isCorrect: false, lastAnswerIndex: null };
        }
        return p;
      })
    );

    const sorted = [...participantsRef.current].sort((a, b) => b.score - a.score);
    broadcastRoomState('showing_answer', {
      questionIndex: idx,
      questionData: questionsRef.current[idx] || null,
      roundResults: { ...roundResultsRef.current },
      leaderboard: sorted,
      isShowingAnswer: true,
      time: 0,
    });
  }, [broadcastRoomState]);

  const scheduleAutoAdvanceAfterReveal = useCallback(
    (startNextFn: (idx: number) => void) => {
      if (progressionModeRef.current !== 'auto_timer') return;
      autoTimeoutRef.current = setTimeout(() => {
        handleShowLeaderboard();
        autoTimeoutRef.current = setTimeout(() => {
          const nextIdx = currentQIndexRef.current + 1;
          if (nextIdx < questionsRef.current.length) {
            startNextFn(nextIdx);
          } else {
            handleEndMatch();
          }
        }, 5000);
      }, 5000);
    },
    [handleEndMatch, handleShowLeaderboard]
  );

  const startQuestion = useCallback(
    (index: number) => {
      clearTimers();
      const qList = questionsRef.current;
      if (!qList[index]) {
        handleEndMatch();
        return;
      }

      currentQIndexRef.current = index;
      roomStatusRef.current = 'question_active';
      setCurrentQIndex(index);
      setRoomStatus('question_active');
      setAnswerCounts([0, 0, 0, 0]);
      setAnsweredPlayerIds([]);
      roundResultsRef.current = {};

      const duration = timePerQuestionRef.current;
      timeLeftRef.current = duration;
      setTimeLeft(duration);

      broadcastRoomState('question_active', {
        questionIndex: index,
        questionData: stripQuestionForLiveBroadcast(qList[index]),
        time: duration,
        maxTime: duration,
        isShowingAnswer: false,
      });

      let currentSec = duration;
      timerRef.current = setInterval(() => {
        currentSec -= 1;
        const clamped = Math.max(0, currentSec);
        timeLeftRef.current = clamped;
        setTimeLeft(clamped);

        if (clamped > 0 && clamped <= 5) {
          playQuizTone('tick', soundEnabledRef.current);
        }

        if (clamped <= 0) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          handleRevealAnswer();
          scheduleAutoAdvanceAfterReveal(startQuestion);
        }
      }, 1000);
    },
    [broadcastRoomState, handleEndMatch, handleRevealAnswer, scheduleAutoAdvanceAfterReveal]
  );

  // ── Stable Realtime WebSocket Channel (Authoritative Grading + Reconnect Sync!) ──
  useEffect(() => {
    if (!roomPin) return;

    const channel = supabase.channel(`room:${roomPin}`, {
      config: {
        broadcast: { ack: true },
        presence: { key: `host_${user?.id || 'admin'}` },
      },
    });

    roomChannelRef.current = channel;

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const onlineKeys = Object.keys(state).filter((key) => !key.startsWith('host_'));
        setConnectedPlayerCount(onlineKeys.length);

        setParticipants((prev) => {
          const prevMap = new Map<string, ParticipantState>();
          for (const item of prev) {
            prevMap.set(item.id, item);
          }

          const merged: ParticipantState[] = [];
          onlineKeys.forEach((key) => {
            const presences: any = state[key];
            if (presences && presences[0]) {
              const existing = prevMap.get(key);
              merged.push({
                id: key,
                userId: presences[0].userId || existing?.userId,
                name: presences[0].name || existing?.name || 'Thí sinh',
                avatarUrl: presences[0].avatarUrl || existing?.avatarUrl,
                characterSlug: presences[0].characterSlug || existing?.characterSlug,
                characterName: presences[0].characterName || existing?.characterName,
                score: existing ? existing.score : 0,
                streak: existing ? existing.streak : 0,
                lastAnswerIndex: existing?.lastAnswerIndex,
                lastAnswerQuestionIndex: existing?.lastAnswerQuestionIndex,
                isCorrect: existing?.isCorrect,
                isFlagged: presences[0].isFlagged || existing?.isFlagged || false,
              });
            }
          });

          // Preserve disconnected players who already scored
          for (const existing of prev) {
            if (existing.score > 0 && !merged.some((m) => m.id === existing.id)) {
              merged.push(existing);
            }
          }

          return merged;
        });
      })
      .on('broadcast', { event: 'request_sync' }, () => {
        // Instantly sync late-joiners or refreshed tabs without hitting DB
        const st = roomStatusRef.current;
        if (st === 'setup') return;
        const idx = currentQIndexRef.current;
        const sorted = [...participantsRef.current].sort((a, b) => b.score - a.score);
        if (st === 'question_active') {
          broadcastRoomState(
            'question_active',
            {
              questionIndex: idx,
              questionData: questionsRef.current[idx]
                ? stripQuestionForLiveBroadcast(questionsRef.current[idx])
                : null,
              time: timeLeftRef.current,
              maxTime: timePerQuestionRef.current,
            },
            false
          );
        } else if (st === 'showing_answer') {
          broadcastRoomState(
            'showing_answer',
            {
              questionIndex: idx,
              questionData: questionsRef.current[idx] || null,
              roundResults: { ...roundResultsRef.current },
              leaderboard: sorted,
              time: 0,
            },
            false
          );
        } else if (st === 'leaderboard' || st === 'ended') {
          broadcastRoomState(st, { questionIndex: idx, leaderboard: sorted }, false);
        }
      })
      .on('broadcast', { event: 'submit_answer' }, (payload) => {
        // Strict authoritative Host grading: reject answers outside question_active!
        if (roomStatusRef.current !== 'question_active') return;

        const { playerId, userId, name, questionIndex, answerIndex } = payload.payload || {};
        const activeIdx = currentQIndexRef.current;
        const currentQ = questionsRef.current[activeIdx];
        if (!currentQ || !playerId) return;
        if (typeof questionIndex === 'number' && questionIndex !== activeIdx) return;
        if (typeof answerIndex !== 'number' || answerIndex < 0 || answerIndex >= currentQ.options.length) return;

        // Authoritatively determine correctness on Host
        const isCorrect = answerIndex === currentQ.correctAnswerIndex;
        const hostTimeLeft = timeLeftRef.current;
        const maxTime = timePerQuestionRef.current;

        setAnsweredPlayerIds((prevIds) => {
          if (prevIds.includes(playerId)) return prevIds;
          const nextIds = [...prevIds, playerId];

          setAnswerCounts((prevCounts) => {
            const next = [...prevCounts];
            next[answerIndex] = (next[answerIndex] || 0) + 1;
            return next;
          });

          // Auto-reveal smoothly in auto_timer mode when 100% of online players have answered
          if (
            progressionModeRef.current === 'auto_timer' &&
            connectedCountRef.current > 0 &&
            nextIds.length >= connectedCountRef.current &&
            !autoRevealScheduledRef.current
          ) {
            autoRevealScheduledRef.current = true;
            if (timerRef.current) {
              clearInterval(timerRef.current);
              timerRef.current = null;
            }
            autoTimeoutRef.current = setTimeout(() => {
              handleRevealAnswer();
              scheduleAutoAdvanceAfterReveal(startQuestion);
            }, 1200);
          }

          return nextIds;
        });

        setParticipants((prev) => {
          let matched = false;
          const updated = prev.map((p) => {
            if (p.id === playerId || (userId && p.userId === userId)) {
              matched = true;
              if (p.lastAnswerQuestionIndex === activeIdx) return p; // already graded
              const scoreAdded = isCorrect ? calculateSpeedBonus(hostTimeLeft, maxTime, p.streak) : 0;
              const newScore = p.score + scoreAdded;
              const newStreak = isCorrect ? p.streak + 1 : 0;
              roundResultsRef.current[p.id] = {
                isCorrect,
                scoreAdded,
                totalScore: newScore,
                streak: newStreak,
                answerIndex,
              };
              return {
                ...p,
                score: newScore,
                streak: newStreak,
                lastAnswerIndex: answerIndex,
                lastAnswerQuestionIndex: activeIdx,
                isCorrect,
              };
            }
            return p;
          });

          if (!matched) {
            const scoreAdded = isCorrect ? calculateSpeedBonus(hostTimeLeft, maxTime, 0) : 0;
            const newStreak = isCorrect ? 1 : 0;
            roundResultsRef.current[playerId] = {
              isCorrect,
              scoreAdded,
              totalScore: scoreAdded,
              streak: newStreak,
              answerIndex,
            };
            updated.push({
              id: playerId,
              userId,
              name: name || 'Thí sinh',
              score: scoreAdded,
              streak: newStreak,
              lastAnswerIndex: answerIndex,
              lastAnswerQuestionIndex: activeIdx,
              isCorrect,
            });
          }
          return updated;
        });
      })
      .subscribe();

    return () => {
      clearTimers();
      supabase.removeChannel(channel);
      roomChannelRef.current = null;
    };
  }, [roomPin, user?.id, broadcastRoomState, handleRevealAnswer, scheduleAutoAdvanceAfterReveal, startQuestion]);

  const handleStartMatch = () => {
    if (participants.length === 0) {
      if (!confirm('Chưa có thí sinh nào vào phòng. Bạn có chắc chắn muốn bắt đầu thi đấu không?')) {
        return;
      }
    }
    startQuestion(0);
  };

  const handleNextQuestion = () => {
    clearTimers();
    const nextIdx = currentQIndexRef.current + 1;
    if (nextIdx < questionsRef.current.length) {
      startQuestion(nextIdx);
    } else {
      handleEndMatch();
    }
  };

  const handleToggleLock = async () => {
    const nextLocked = !isLocked;
    setIsLocked(nextLocked);
    isLockedRef.current = nextLocked;
    if (roomPin) {
      await updateQuizRoom(roomPin, { is_locked: nextLocked });
    }
  };

  const handleKickParticipant = (playerId: string) => {
    if (confirm('Bạn có chắc chắn muốn mời thí sinh này rời phòng thi?')) {
      roomChannelRef.current?.send({
        type: 'broadcast',
        event: 'kick_player',
        payload: { playerId },
      });
      setParticipants((prev) => prev.filter((p) => p.id !== playerId));
    }
  };

  const handleExportScoreboard = () => {
    const sorted = [...participants].sort((a, b) => b.score - a.score);
    const rows = sorted.map((p, idx) => ({
      'Hạng': idx + 1,
      'Tên Thí Sinh': p.name,
      'Nhân Vật Đại Diện': p.characterName || '',
      'Tổng Điểm': p.score,
      'Chuỗi Đúng Hiện Tại': p.streak,
      'Mã Phòng': roomPin,
      'Tên Đấu Trường': roomTitle,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Bang_Diem');
    XLSX.writeFile(wb, `Bang_Diem_Quiz_${roomPin || 'VERIDU'}.xlsx`);
  };

  const joinUrl =
    typeof window !== 'undefined' && roomPin
      ? `${window.location.origin}/quiz/room?pin=${roomPin}`
      : `https://www.cruxveritatis.org/quiz/room?pin=${roomPin}`;

  const handleCopyJoinLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(joinUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const sortedParticipants = [...participants].sort((a, b) => b.score - a.score);
  const totalAnsweredNow = answerCounts.reduce((a, b) => a + b, 0);
  const allOnlineAnswered =
    roomStatus === 'question_active' &&
    connectedPlayerCount > 0 &&
    answeredPlayerIds.length >= connectedPlayerCount;

  if (authChecked && (!user || !isQuizManagerUser(user))) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center p-4 pt-28 pb-20">
        <div className="max-w-md w-full p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] shadow-2xl text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-500 flex items-center justify-center">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="font-serif font-black text-2xl text-[var(--text-main)]">
            Khu Vực Dành Cho GLV &amp; Quản Trị
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] font-serif leading-relaxed">
            Bảng điều khiển tạo phòng thi trực tiếp yêu cầu tài khoản có vai trò <strong>Giáo Lý Viên</strong>,{' '}
            <strong>Giảng Viên</strong> hoặc <strong>Quản Trị Viên</strong>.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
            <Link
              href="/dang-nhap?redirect=/quiz/control"
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-serif font-bold text-xs hover:bg-amber-400 transition"
            >
              Đăng Nhập Tài Khoản GLV
            </Link>
            <Link
              href="/quiz"
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs font-serif font-bold text-[var(--text-muted)] hover:text-amber-500 transition"
            >
              Về Đấu Trường Quiz
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] selection:bg-amber-500 selection:text-slate-950 flex flex-col font-sans transition-colors duration-300 pt-24 sm:pt-28 md:pt-32 pb-20">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8 flex-1 w-full">
        {/* ── Top Bar ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border-card)]">
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/quiz" className="text-xs font-bold text-amber-500 hover:underline flex items-center gap-1">
              &larr; Về Đấu Trường Quiz
            </Link>
            <span className="text-slate-400">|</span>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
              <Radio className="w-3.5 h-3.5 animate-pulse" /> Bảng Điều Khiển Quản Trò (GLV)
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-amber-500 text-[var(--text-muted)] hover:text-amber-500 transition cursor-pointer"
              title={soundEnabled ? 'Tắt âm thanh hiệu ứng' : 'Bật âm thanh hiệu ứng'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <Link
              href="/admin/quiz-bank"
              className="px-3.5 py-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-amber-500 text-xs font-serif font-bold text-[var(--text-main)] flex items-center gap-1.5 transition"
            >
              <Database className="w-3.5 h-3.5 text-amber-500" />
              <span>Kho Câu Hỏi ({bankStats?.totalAll ?? 429})</span>
            </Link>

            {roomPin && (
              <>
                <div className="px-4 py-1.5 rounded-2xl bg-amber-500 text-slate-950 font-mono font-black text-sm tracking-widest shadow-md">
                  PIN: {roomPin}
                </div>
                <button
                  type="button"
                  onClick={handleToggleLock}
                  className={`px-3 py-1.5 rounded-xl border transition text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    isLocked
                      ? 'bg-red-500/20 text-red-400 border-red-500/50'
                      : 'bg-emerald-500/20 text-emerald-500 border-emerald-500/50'
                  }`}
                  title={isLocked ? 'Phòng đang khóa (chặn người mới)' : 'Phòng đang mở'}
                >
                  {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{isLocked ? 'Đã Khóa' : 'Đang Mở'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* ── STEP 1: SETUP WIZARD ── */}
        {roomStatus === 'setup' && (
          <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
            <div className="text-center space-y-2">
              <h1 className="font-serif font-black text-3xl sm:text-4xl text-[var(--text-main)]">
                Thiết Lập Phòng Thi Đấu Trực Tiếp
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] italic">
                Chế độ chống lộ đáp án &amp; chấm điểm tập trung tại máy Quản trò, hỗ trợ máy chiếu và quét QR.
              </p>
            </div>

            {/* ── Pre-created / Saved Rooms Ready to Host ── */}
            {(loadingManagedRooms || managedRooms.length > 0) && (
              <div className="glass-panel p-5 sm:p-6 rounded-3xl border border-emerald-500/25 bg-emerald-500/[0.03] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Radio className="w-4 h-4 text-emerald-500" />
                    <h2 className="font-serif font-bold text-sm sm:text-base text-[var(--text-main)]">
                      Phòng Đã Tạo Sẵn (Mở Điều Khiển Ngay)
                    </h2>
                  </div>
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                    {managedRooms.length} phòng gần đây
                  </span>
                </div>

                {loadingManagedRooms ? (
                  <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] py-2">
                    <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
                    <span>Đang tải danh sách phòng đã lưu...</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {managedRooms.slice(0, 6).map((rm) => (
                      <div
                        key={rm.roomPin}
                        className="p-4 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] hover:border-amber-500/40 transition flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 font-mono font-black text-xs tracking-widest">
                              PIN: {rm.roomPin}
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                                rm.status === 'waiting'
                                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                                  : 'bg-slate-500/10 text-[var(--text-muted)] border-[var(--border-card)]'
                              }`}
                            >
                              {rm.status === 'waiting' ? 'Sẵn sàng' : rm.status === 'ended' ? 'Đã kết thúc' : 'Đang mở'}
                            </span>
                          </div>
                          <h3 className="font-serif font-bold text-sm text-[var(--text-main)] leading-snug line-clamp-2">
                            {rm.title}
                          </h3>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {rm.totalQuestions} câu hỏi • {rm.timePerQuestionSeconds}s/câu •{' '}
                            {rm.progressionMode === 'auto_timer' ? 'Tự động' : 'Quản trò bấm'}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            disabled={resumingPin !== null}
                            onClick={() => handleResumeRoom(rm.roomPin)}
                            className="flex-1 py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-serif font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                          >
                            {resumingPin === rm.roomPin ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Play className="w-3.5 h-3.5 fill-current" />
                            )}
                            <span>Mở Bảng Điều Khiển</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteManagedRoom(rm.roomPin)}
                            className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-red-500/50 text-[var(--text-muted)] hover:text-red-500 transition cursor-pointer"
                            title="Xóa phòng thi này"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="glass-panel p-6 sm:p-10 rounded-3xl border border-amber-500/20 shadow-2xl space-y-8">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-amber-500 block">
                  1. Tên Phòng Thi / Đấu Trường:
                </label>
                <input
                  type="text"
                  value={roomTitle}
                  onChange={(e) => setRoomTitle(e.target.value)}
                  placeholder="Ví dụ: Rung Chuông Vàng Giáo Lý Xứ Đoàn Đức Mẹ..."
                  className="w-full px-4 py-3 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] text-sm text-[var(--text-main)] focus:outline-none focus:border-amber-500 font-serif font-bold transition"
                />
              </div>

              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-wider text-amber-500 block">
                  2. Nguồn Ngân Hàng Câu Hỏi:
                </label>

                <div className="flex rounded-2xl bg-[var(--bg-main)] p-1.5 border border-[var(--border-card)] max-w-md">
                  <button
                    type="button"
                    onClick={() => setSetupTab('bank')}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      setupTab === 'bank'
                        ? 'bg-amber-500 text-slate-950 shadow-md'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    <Database className="w-3.5 h-3.5" /> Kho VERIDU ({bankStats?.totalAll ?? 429})
                  </button>

                  <button
                    type="button"
                    onClick={() => setSetupTab('upload')}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      setupTab === 'upload'
                        ? 'bg-amber-500 text-slate-950 shadow-md'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" /> Tải Lên Excel / CSV
                  </button>
                </div>

                {setupTab === 'bank' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)]">
                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-[var(--text-muted)] block">Phân môn / Chủ đề:</span>
                      <select
                        value={bankCategory}
                        onChange={(e) => setBankCategory(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] text-xs font-bold text-[var(--text-main)] focus:outline-none focus:border-amber-500"
                      >
                        <option value="Tất cả">Tất Cả ({bankStats?.totalAll ?? 429} câu)</option>
                        <option value="Giáo Lý">Giáo Lý ({bankStats?.bySubject?.['Giáo Lý'] ?? 204})</option>
                        <option value="Cựu Ước">Cựu Ước ({bankStats?.bySubject?.['Cựu Ước'] ?? 60})</option>
                        <option value="Tân Ước">Tân Ước ({bankStats?.bySubject?.['Tân Ước'] ?? 60})</option>
                        <option value="Phụng Vụ">Phụng Vụ ({bankStats?.bySubject?.['Phụng Vụ'] ?? 55})</option>
                        <option value="Hành Các Thánh">Hành Các Thánh ({bankStats?.bySubject?.['Hành Các Thánh'] ?? 50})</option>
                        <option value="Kinh Thánh">Kinh Thánh (Cựu &amp; Tân Ước)</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-[var(--text-muted)] block">Độ khó:</span>
                      <select
                        value={bankDifficulty}
                        onChange={(e) => setBankDifficulty(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] text-xs font-bold text-[var(--text-main)] focus:outline-none focus:border-amber-500"
                      >
                        <option value="Tất cả">Mọi Độ Khó</option>
                        <option value="Dễ">Dễ ({bankStats?.byDifficulty?.['Dễ'] ?? 214})</option>
                        <option value="Trung Bình">Trung Bình ({bankStats?.byDifficulty?.['Trung Bình'] ?? 143})</option>
                        <option value="Khó">Khó ({bankStats?.byDifficulty?.['Khó'] ?? 72})</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-[var(--text-muted)] block">Khối lớp:</span>
                      <select
                        value={bankGrade}
                        onChange={(e) => setBankGrade(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] text-xs font-bold text-[var(--text-main)] focus:outline-none focus:border-amber-500"
                      >
                        <option value="Tất cả">Tất Cả Khối Lớp</option>
                        <option value="khai-tam">Khai Tâm ({bankStats?.byGrade?.['khai-tam'] ?? 89})</option>
                        <option value="xung-toi">Rước Lễ / Xưng Tội ({bankStats?.byGrade?.['xung-toi'] ?? 68})</option>
                        <option value="them-suc">Thêm Sức ({bankStats?.byGrade?.['them-suc'] ?? 103})</option>
                        <option value="song-dao">Sống Đạo ({bankStats?.byGrade?.['song-dao'] ?? 90})</option>
                        <option value="vao-doi">Vào Đời ({bankStats?.byGrade?.['vao-doi'] ?? 79})</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-[var(--text-muted)] block">Số câu hỏi:</span>
                      <select
                        value={bankQuantity}
                        onChange={(e) => setBankQuantity(Number(e.target.value))}
                        className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] text-xs font-bold text-[var(--text-main)] focus:outline-none focus:border-amber-500"
                      >
                        <option value={5}>5 Câu hỏi</option>
                        <option value={10}>10 Câu hỏi (Khuyên dùng)</option>
                        <option value={15}>15 Câu hỏi</option>
                        <option value={20}>20 Câu hỏi</option>
                        <option value={30}>30 Câu hỏi</option>
                        <option value={50}>50 Câu hỏi (Đại hội)</option>
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)] space-y-4">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="space-y-1 text-left">
                        <span className="text-xs font-bold text-[var(--text-main)]">
                          Tải lên tệp câu hỏi tự soạn (.xlsx / .xls / .csv)
                        </span>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          Hỗ trợ cả mẫu tiếng Việt (Câu hỏi, Đáp án A..D, Đáp án đúng) và mẫu Kho VERIDU (TieuDe, DapAnA..D, DapAnDung).
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={downloadSampleTemplate}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold border border-amber-500/30 transition whitespace-nowrap cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> Tải File Mẫu (.xlsx)
                      </button>
                    </div>

                    <input
                      type="file"
                      accept=".xlsx, .xls, .csv"
                      onChange={handleFileUpload}
                      className="block w-full text-xs text-[var(--text-main)] file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-amber-500 file:text-slate-950 hover:file:bg-amber-400 file:cursor-pointer cursor-pointer"
                    />

                    {uploadError && (
                      <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 font-medium">
                        {uploadError}
                      </div>
                    )}

                    {uploadedQuestions.length > 0 && (
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-500 font-bold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" /> Đã nạp thành công {uploadedQuestions.length} câu hỏi từ tệp.
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                    3. Cơ Chế Chuyển Câu:
                  </label>
                  <select
                    value={progressionMode}
                    onChange={(e) => setProgressionMode(e.target.value as 'host_manual' | 'auto_timer')}
                    className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs font-bold text-[var(--text-main)] focus:outline-none focus:border-amber-500"
                  >
                    <option value="host_manual">Quản trò bấm chuyển chủ động</option>
                    <option value="auto_timer">Tự động đếm giờ &amp; chuyển câu</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                    4. Thời Gian Trả Lời:
                  </label>
                  <select
                    value={timePerQuestion}
                    onChange={(e) => setTimePerQuestion(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs font-bold text-[var(--text-main)] focus:outline-none focus:border-amber-500"
                  >
                    <option value={10}>10 Giây (Rất nhanh)</option>
                    <option value={15}>15 Giây (Nhanh)</option>
                    <option value={20}>20 Giây (Tiêu chuẩn)</option>
                    <option value={30}>30 Giây (Suy ngẫm)</option>
                    <option value={60}>60 Giây (Chuyên sâu)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                    5. Giới Hạn Thí Sinh:
                  </label>
                  <select
                    value={maxParticipants}
                    onChange={(e) => setMaxParticipants(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-card)] text-xs font-bold text-[var(--text-main)] focus:outline-none focus:border-amber-500"
                  >
                    <option value={20}>20 Thí sinh (Lớp nhỏ)</option>
                    <option value={50}>50 Thí sinh (Tiêu chuẩn)</option>
                    <option value={100}>100 Thí sinh (Giáo xứ)</option>
                    <option value={200}>200 Thí sinh (Đại hội)</option>
                  </select>
                </div>
              </div>

              {setupError && (
                <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs text-red-500 font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{setupError}</span>
                </div>
              )}

              <button
                type="button"
                disabled={creatingRoom}
                onClick={handleCreateRoom}
                className="w-full py-4 rounded-2xl bg-amber-500 text-slate-950 font-serif font-bold text-base sm:text-lg flex items-center justify-center gap-2 hover:bg-amber-400 transition-all shadow-xl shadow-amber-500/20 disabled:opacity-50 cursor-pointer"
              >
                {creatingRoom ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Play className="w-5 h-5 fill-current" />
                    <span>KHỞI TẠO PHÒNG THI &amp; TẠO MÃ PIN &rarr;</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 2: LIVE HOST LOBBY (WAITING ROOM WITH QR CODE) ── */}
        {roomStatus === 'waiting' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-amber-500/20 via-[var(--bg-card)] to-amber-500/10 border-2 border-amber-500/50 shadow-2xl relative overflow-hidden">
              <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
                <div className="flex-1 text-center lg:text-left space-y-3">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400 block">
                    Mời Thí Sinh Truy Cập <strong className="underline font-mono">cruxveritatis.org/quiz</strong> &amp; Nhập Mã PIN:
                  </span>
                  <h1 className="font-mono font-black text-6xl sm:text-8xl text-amber-500 tracking-widest drop-shadow-lg">
                    {roomPin}
                  </h1>
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-[var(--text-muted)] font-semibold pt-1">
                    <span className="inline-flex items-center gap-1.5">
                      <VeriduScriptureIcon className="w-3.5 h-3.5 text-amber-500" />
                      Tổng số câu: <strong className="text-[var(--text-main)]">{questions.length}</strong>
                    </span>
                    <span>&bull;</span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      Mỗi câu: <strong className="text-[var(--text-main)]">{timePerQuestion}s</strong>
                    </span>
                    <span>&bull;</span>
                    <span className="inline-flex items-center gap-1.5">
                      <VeriduKeysIcon className="w-3.5 h-3.5 text-amber-500" />
                      Chế độ:{' '}
                      <strong className="text-[var(--text-main)]">
                        {progressionMode === 'host_manual' ? 'Quản trò bấm chuyển' : 'Tự động'}
                      </strong>
                    </span>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-2">
                    <button
                      type="button"
                      onClick={handleCopyJoinLink}
                      className="px-4 py-2 rounded-xl bg-[var(--bg-card)] border border-amber-500/40 hover:border-amber-500 text-xs font-bold text-[var(--text-main)] inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-amber-500" />}
                      <span>{copiedLink ? 'Đã sao chép đường dẫn phòng' : 'Sao chép liên kết vào nhanh'}</span>
                    </button>
                  </div>
                </div>

                {!qrFailed && (
                  <div className="p-4 rounded-2xl bg-white text-slate-900 shadow-xl flex flex-col items-center gap-2 shrink-0 border-2 border-amber-500/40">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=6&data=${encodeURIComponent(joinUrl)}`}
                      alt={`QR Phòng ${roomPin}`}
                      width={168}
                      height={168}
                      onError={() => setQrFailed(true)}
                      className="rounded-lg"
                    />
                    <span className="text-[11px] font-bold text-slate-700 inline-flex items-center gap-1">
                      <QrCode className="w-3.5 h-3.5 text-amber-600" /> Quét QR để vào phòng
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-serif font-black text-xl text-[var(--text-main)] flex items-center gap-2">
                  <Users className="w-5 h-5 text-amber-500" />
                  <span>
                    Danh Sách Thí Sinh Trong Phòng ({participants.length} / {maxParticipants})
                  </span>
                </h2>

                <button
                  type="button"
                  onClick={handleStartMatch}
                  className="px-8 py-3.5 rounded-2xl bg-amber-500 text-slate-950 font-serif font-black text-sm sm:text-base flex items-center gap-2 hover:bg-amber-400 transition shadow-xl shadow-amber-500/30 hover:scale-105 cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>BẮT ĐẦU THI ĐẤU &rarr;</span>
                </button>
              </div>

              {participants.length === 0 ? (
                <div className="py-16 text-center bg-[var(--bg-card)] rounded-3xl border border-[var(--border-card)] space-y-3">
                  <Clock className="w-10 h-10 text-amber-500 animate-spin mx-auto opacity-70" />
                  <p className="font-serif text-sm font-bold text-[var(--text-muted)]">
                    Đang đợi các thí sinh đăng nhập và tham gia phòng đấu...
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {participants.map((p) => (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-amber-500/60 shadow-md text-center space-y-2 group relative transition-all"
                    >
                      <div className="w-14 h-14 rounded-full mx-auto overflow-hidden border-2 border-amber-500/40 relative shadow-sm">
                        {p.avatarUrl ? (
                          <Image src={p.avatarUrl} alt={p.name} fill className="object-cover" />
                        ) : (
                          <div className="w-full h-full bg-amber-500/20 text-amber-500 font-black text-lg flex items-center justify-center">
                            {p.name.charAt(0)}
                          </div>
                        )}
                      </div>

                      <div className="space-y-0.5">
                        <span className="font-bold text-xs text-[var(--text-main)] block truncate">{p.name}</span>
                        {p.characterName && (
                          <span className="text-[10px] text-amber-500 font-semibold block truncate">
                            {p.characterName}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleKickParticipant(p.id)}
                        className="absolute top-1 right-1 p-1 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 opacity-0 group-hover:opacity-100 transition cursor-pointer"
                        title="Mời ra khỏi phòng"
                      >
                        <UserX className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── STEP 3: LIVE MATCH RUNNER (QUESTION ACTIVE / SHOWING ANSWER) ── */}
        {(roomStatus === 'question_active' || roomStatus === 'showing_answer') && questions[currentQIndex] && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)]">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-black px-3 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                  Câu {currentQIndex + 1} / {questions.length}
                </span>
                <span className="text-xs text-[var(--text-muted)] font-bold">
                  {questions[currentQIndex].category}
                </span>
                <span
                  className={`text-xs font-mono font-bold px-2.5 py-1 rounded-full border inline-flex items-center gap-1 ${
                    allOnlineAnswered
                      ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/40'
                      : 'bg-indigo-500/10 text-indigo-500 border-indigo-500/30'
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  Đã trả lời: {answeredPlayerIds.length}/{Math.max(connectedPlayerCount, participants.length)}
                  {allOnlineAnswered ? ' (Hoàn tất)' : ''}
                </span>
              </div>

              <div
                className={`flex items-center gap-2 px-5 py-2 rounded-2xl font-mono font-black text-xl shadow-inner ${
                  timeLeft <= 5
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'bg-[var(--bg-main)] text-amber-500 border border-amber-500/30'
                }`}
              >
                <Clock className="w-5 h-5" />
                <span>{timeLeft}s</span>
              </div>

              <div className="flex items-center gap-2">
                {roomStatus === 'question_active' ? (
                  <button
                    type="button"
                    onClick={handleRevealAnswer}
                    className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition shadow-md cursor-pointer ${
                      allOnlineAnswered
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                        : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" /> Công Bố Đáp Án
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleShowLeaderboard}
                      className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs flex items-center gap-1.5 hover:bg-indigo-500 transition shadow-md cursor-pointer"
                    >
                      <Trophy className="w-4 h-4" /> Bảng Xếp Hạng Top 5 &rarr;
                    </button>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 hover:bg-amber-400 transition shadow-md cursor-pointer"
                    >
                      <span>{currentQIndex + 1 < questions.length ? 'Câu Tiếp Theo' : 'Tổng Kết Trận'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="p-8 sm:p-12 rounded-3xl bg-[var(--bg-card)] border-2 border-amber-500/40 shadow-2xl text-center space-y-4">
              <h2 className="font-serif font-black text-2xl sm:text-4xl lg:text-5xl text-[var(--text-main)] leading-relaxed">
                {questions[currentQIndex].questionText}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {questions[currentQIndex].options.map((opt, idx) => {
                const isCorrect = idx === questions[currentQIndex].correctAnswerIndex;
                const isRevealed = roomStatus === 'showing_answer';
                const count = answerCounts[idx] || 0;
                const pct = totalAnsweredNow > 0 ? Math.round((count / totalAnsweredNow) * 100) : 0;

                let btnStyle = 'bg-[var(--bg-card)] border-[var(--border-card)] text-[var(--text-main)]';
                if (isRevealed) {
                  if (isCorrect) {
                    btnStyle =
                      'bg-emerald-600 text-white border-emerald-400 shadow-xl shadow-emerald-600/30 scale-[1.02] font-black';
                  } else {
                    btnStyle = 'bg-[var(--bg-card)] border-[var(--border-card)] opacity-55';
                  }
                }

                const letter = String.fromCharCode(65 + idx);

                return (
                  <div
                    key={idx}
                    className={`p-6 rounded-3xl border-2 transition-all space-y-3 ${btnStyle}`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-2xl font-black text-base flex items-center justify-center shrink-0 ${
                          isRevealed && isCorrect ? 'bg-white text-emerald-700' : 'bg-amber-500/20 text-amber-500'
                        }`}
                      >
                        {letter}
                      </div>
                      <span className="font-serif font-bold text-base sm:text-lg flex-1">{opt}</span>
                      {isRevealed && isCorrect && <CheckCircle2 className="w-6 h-6 text-white shrink-0" />}
                    </div>

                    {isRevealed && (
                      <div className="space-y-1 pt-1">
                        <div className="flex items-center justify-between text-[11px] font-mono font-bold">
                          <span>{count} thí sinh chọn</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-black/15 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isCorrect ? 'bg-white' : 'bg-amber-500/70'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {roomStatus === 'showing_answer' && (
              <div className="p-6 rounded-3xl bg-amber-500/10 border-2 border-amber-500/40 space-y-3 animate-fadeIn">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400">
                  <VeriduScriptureIcon className="w-4 h-4 text-amber-500" />
                  <span>Giải Thích &amp; Trích Dẫn Giáo Lý / Kinh Thánh</span>
                </div>
                {questions[currentQIndex].scriptureRef && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-600 dark:text-amber-400 font-mono text-xs font-bold">
                    {questions[currentQIndex].scriptureRef}
                  </span>
                )}
                {questions[currentQIndex].explanation && (
                  <p className="font-serif italic text-sm sm:text-base text-[var(--text-main)] leading-relaxed">
                    &ldquo;{questions[currentQIndex].explanation}&rdquo;
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── STEP 4: LIVE LEADERBOARD ── */}
        {roomStatus === 'leaderboard' && (
          <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-500 text-xs font-bold uppercase tracking-widest">
                <VeriduCrownIcon className="w-3.5 h-3.5" /> Bảng Xếp Hạng
              </div>
              <h2 className="font-serif font-black text-3xl sm:text-4xl text-[var(--text-main)]">
                Top 5 Sau Câu {currentQIndex + 1}
              </h2>
            </div>

            <div className="space-y-3">
              {sortedParticipants.slice(0, 5).map((p, idx) => (
                <div
                  key={p.id}
                  className={`p-4 sm:p-5 rounded-2xl border flex items-center justify-between gap-4 transition shadow-md ${
                    idx === 0
                      ? 'bg-gradient-to-r from-amber-500/20 via-[var(--bg-card)] to-amber-500/10 border-amber-500/60 shadow-amber-500/10'
                      : 'bg-[var(--bg-card)] border-[var(--border-card)]'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-9 h-9 rounded-xl font-black text-sm flex items-center justify-center ${
                        idx === 0
                          ? 'bg-amber-500 text-slate-950 shadow-md'
                          : 'bg-[var(--bg-main)] text-[var(--text-muted)] border border-[var(--border-card)]'
                      }`}
                    >
                      #{idx + 1}
                    </div>

                    <div className="w-12 h-12 rounded-full overflow-hidden border border-amber-500/30 relative shrink-0">
                      {p.avatarUrl ? (
                        <Image src={p.avatarUrl} alt={p.name} fill className="object-cover" />
                      ) : (
                        <div className="w-full h-full bg-amber-500/20 text-amber-500 font-bold flex items-center justify-center">
                          {p.name.charAt(0)}
                        </div>
                      )}
                    </div>

                    <div>
                      <span className="font-serif font-bold text-base text-[var(--text-main)] block">{p.name}</span>
                      {p.characterName && (
                        <span className="text-xs text-amber-500 font-semibold">{p.characterName}</span>
                      )}
                    </div>
                  </div>

                  <div className="text-right space-y-0.5">
                    <span className="font-mono font-black text-lg sm:text-xl text-amber-500">
                      {p.score.toLocaleString()} đ
                    </span>
                    {p.streak > 1 && (
                      <span className="text-[10px] font-bold text-orange-400 flex items-center justify-end gap-1">
                        <Flame className="w-3 h-3 fill-current" /> {p.streak} Chuỗi Đúng
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 flex justify-center">
              <button
                type="button"
                onClick={handleNextQuestion}
                className="px-8 py-4 rounded-2xl bg-amber-500 text-slate-950 font-serif font-black text-base flex items-center gap-2 hover:bg-amber-400 transition shadow-xl shadow-amber-500/20 cursor-pointer"
              >
                <span>{currentQIndex + 1 < questions.length ? 'Sang Câu Kế Tiếp' : 'Xem Bục Vinh Quang Tổng Kết'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 5: FINAL PODIUM & EXPORT EXCEL ── */}
        {roomStatus === 'ended' && (
          <div className="max-w-4xl mx-auto space-y-12 text-center animate-fadeIn py-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-500 text-xs font-bold uppercase tracking-widest">
                <VeriduCrownIcon className="w-4 h-4" /> Bục Vinh Quang Chung Cuộc
              </div>
              <h1 className="font-serif font-black text-3xl sm:text-5xl text-[var(--text-main)]">
                Chúc Mừng Các Chiến Binh Tri Thức!
              </h1>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-6 items-end max-w-2xl mx-auto pt-6">
              {sortedParticipants[1] ? (
                <div className="space-y-3">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full mx-auto overflow-hidden border-2 border-slate-300 relative shadow-lg">
                    {sortedParticipants[1].avatarUrl ? (
                      <Image src={sortedParticipants[1].avatarUrl} alt="" fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full bg-slate-200 text-slate-800 font-black flex items-center justify-center">
                        #2
                      </div>
                    )}
                  </div>
                  <div className="p-4 rounded-t-3xl bg-slate-400/20 border border-slate-400/30 h-36 flex flex-col justify-between">
                    <span className="text-xs font-bold truncate block">{sortedParticipants[1].name}</span>
                    <span className="font-mono font-black text-sm text-slate-300">
                      {sortedParticipants[1].score.toLocaleString()} đ
                    </span>
                    <span className="text-lg font-serif font-black">Hạng Nhì</span>
                  </div>
                </div>
              ) : (
                <div />
              )}

              {sortedParticipants[0] ? (
                <div className="space-y-3">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full mx-auto overflow-hidden border-4 border-amber-500 relative shadow-2xl scale-110">
                    {sortedParticipants[0].avatarUrl ? (
                      <Image src={sortedParticipants[0].avatarUrl} alt="" fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full bg-amber-500 text-slate-950 font-black flex items-center justify-center">
                        #1
                      </div>
                    )}
                  </div>
                  <div className="p-5 rounded-t-3xl bg-amber-500/20 border-2 border-amber-500/60 h-48 flex flex-col justify-between shadow-xl">
                    <span className="text-sm font-black truncate block text-amber-500">
                      {sortedParticipants[0].name}
                    </span>
                    <span className="font-mono font-black text-base text-amber-500">
                      {sortedParticipants[0].score.toLocaleString()} đ
                    </span>
                    <span className="text-xl font-serif font-black text-amber-500">Quán Quân</span>
                  </div>
                </div>
              ) : (
                <div className="col-span-3 text-sm text-[var(--text-muted)] italic">
                  Chưa có thí sinh ghi điểm trong phiên thi này.
                </div>
              )}

              {sortedParticipants[2] ? (
                <div className="space-y-3">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full mx-auto overflow-hidden border-2 border-amber-700 relative shadow-lg">
                    {sortedParticipants[2].avatarUrl ? (
                      <Image src={sortedParticipants[2].avatarUrl} alt="" fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full bg-amber-800 text-amber-100 font-black flex items-center justify-center">
                        #3
                      </div>
                    )}
                  </div>
                  <div className="p-4 rounded-t-3xl bg-amber-700/20 border border-amber-700/30 h-32 flex flex-col justify-between">
                    <span className="text-xs font-bold truncate block">{sortedParticipants[2].name}</span>
                    <span className="font-mono font-black text-sm text-amber-400">
                      {sortedParticipants[2].score.toLocaleString()} đ
                    </span>
                    <span className="text-base font-serif font-black">Hạng Ba</span>
                  </div>
                </div>
              ) : (
                <div />
              )}
            </div>

            <div className="pt-8 flex flex-wrap items-center justify-center gap-4">
              {sortedParticipants.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportScoreboard}
                  className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center gap-2 transition shadow-lg cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Xuất Bảng Điểm Excel (.xlsx)</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  clearTimers();
                  roomStatusRef.current = 'setup';
                  setRoomStatus('setup');
                  setRoomPin('');
                  setParticipants([]);
                  setConnectedPlayerCount(0);
                  setQuestions([]);
                  setIsLocked(false);
                }}
                className="px-6 py-3 rounded-2xl bg-amber-500 text-slate-950 font-bold text-sm flex items-center gap-2 hover:bg-amber-400 transition shadow-lg cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Tạo Phòng Thi Mới</span>
              </button>

              <Link
                href="/quiz"
                className="px-6 py-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] text-sm font-bold hover:border-amber-500 transition"
              >
                Về Trang Chủ Quiz
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
