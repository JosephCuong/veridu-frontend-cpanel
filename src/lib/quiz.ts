import { supabase } from './supabaseClient';
import type { UserProfile } from './auth';

export interface QuizQuestion {
  id: string;
  category: 'Cựu Ước' | 'Tân Ước' | 'Giáo Lý' | 'Phụng Vụ' | string;
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  scriptureRef?: string;
  difficulty?: string;
  gradeLevel?: string;
}

export type QuizRoomStatus =
  | 'waiting'
  | 'playing'
  | 'question_active'
  | 'showing_answer'
  | 'leaderboard'
  | 'finished'
  | 'ended';

export interface QuizRoom {
  id?: string;
  roomPin: string;
  title: string;
  hostId?: string | number;
  hostName: string;
  status: QuizRoomStatus;
  isLocked?: boolean;
  progressionMode: 'host_manual' | 'auto_timer';
  timePerQuestionSeconds: number;
  maxParticipants: number;
  currentQuestionIndex: number;
  totalQuestions?: number;
  questions: QuizQuestion[];
  leaderboard?: ParticipantState[];
  created_at?: string;
}

export interface QuizRoomMetadata {
  id?: string;
  roomPin: string;
  title: string;
  hostName: string;
  status: QuizRoomStatus;
  isLocked: boolean;
  progressionMode: 'host_manual' | 'auto_timer';
  timePerQuestionSeconds: number;
  maxParticipants: number;
  currentQuestionIndex: number;
  totalQuestions: number;
  leaderboard?: ParticipantState[];
  created_at?: string;
}

export interface ParticipantState {
  id: string;
  userId?: string;
  name: string;
  avatarUrl?: string;
  characterSlug?: string;
  characterName?: string;
  score: number;
  streak: number;
  lastAnswerIndex?: number | null;
  lastAnswerQuestionIndex?: number;
  lastAnswerTime?: number;
  isCorrect?: boolean;
  isFlagged?: boolean;
}

export interface BiblicalAvatar {
  id: string;
  name: string;
  title: string;
  testament: 'Cựu Ước' | 'Tân Ước';
  avatarUrl: string;
}

export const BIBLICAL_AVATARS: BiblicalAvatar[] = [
  {
    id: 'mo-se',
    name: 'Môsê',
    title: 'Người Ban Luật',
    testament: 'Cựu Ước',
    avatarUrl: 'https://images.unsplash.com/photo-1544717302-de2939b7ef71?q=80&w=400&auto=format&fit=crop',
  },
  {
    id: 'ap-ra-ham',
    name: 'Áp-ra-ham',
    title: 'Cha Các Kẻ Tin',
    testament: 'Cựu Ước',
    avatarUrl: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?q=80&w=400&auto=format&fit=crop',
  },
  {
    id: 'vua-da-vit',
    name: 'Vua Đavít',
    title: 'Dũng Tướng Thánh Vịnh',
    testament: 'Cựu Ước',
    avatarUrl: 'https://images.unsplash.com/photo-1548625361-9c8eb25c56df?q=80&w=400&auto=format&fit=crop',
  },
  {
    id: 'vua-sa-lo-mon',
    name: 'Vua Salômôn',
    title: 'Bậc Thầy Khôn Ngoan',
    testament: 'Cựu Ước',
    avatarUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=400&auto=format&fit=crop',
  },
  {
    id: 'tien-tri-e-li-a',
    name: 'Tiên tri Ê-li-a',
    title: 'Ngọn Lửa Đức Tin',
    testament: 'Cựu Ước',
    avatarUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=400&auto=format&fit=crop',
  },
  {
    id: 'tien-tri-i-sai-a',
    name: 'Tiên tri Isaia',
    title: 'Ngôn Sứ Cứu Chuộc',
    testament: 'Cựu Ước',
    avatarUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?q=80&w=400&auto=format&fit=crop',
  },
  {
    id: 'duc-maria',
    name: 'Đức Maria',
    title: 'Nữ Vương Hoà Bình',
    testament: 'Tân Ước',
    avatarUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=400&auto=format&fit=crop',
  },
  {
    id: 'thanh-giu-se',
    name: 'Thánh Giuse',
    title: 'Đấng Công Chính',
    testament: 'Tân Ước',
    avatarUrl: 'https://images.unsplash.com/photo-1549471013-3364d7220b75?q=80&w=400&auto=format&fit=crop',
  },
  {
    id: 'thanh-gioan-tay-gia',
    name: 'Gioan Tẩy Giả',
    title: 'Tiếng Kêu Hoang Địa',
    testament: 'Tân Ước',
    avatarUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=400&auto=format&fit=crop',
  },
  {
    id: 'thanh-phe-ro',
    name: 'Thánh Phêrô',
    title: 'Tảng Đá Đức Tin',
    testament: 'Tân Ước',
    avatarUrl: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?q=80&w=400&auto=format&fit=crop',
  },
  {
    id: 'thanh-phao-lo',
    name: 'Thánh Phaolô',
    title: 'Tông Đồ Dân Ngoại',
    testament: 'Tân Ước',
    avatarUrl: 'https://images.unsplash.com/photo-1519817650390-64a93db51149?q=80&w=400&auto=format&fit=crop',
  },
  {
    id: 'a-dam-va-e-va',
    name: 'A-đam & E-va',
    title: 'Khởi Nguyên Nhân Loại',
    testament: 'Cựu Ước',
    avatarUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=400&auto=format&fit=crop',
  },
];

export const MAX_SCORE_PER_QUESTION = 2000;

export function isQuizManagerUser(user: UserProfile | null | undefined): boolean {
  if (!user?.role) return false;
  const r = user.role.toLowerCase();
  return (
    r === 'admin' ||
    r.includes('quản trị') ||
    r === 'super_admin' ||
    r === 'catechist' ||
    r.includes('giáo lý') ||
    r === 'instructor' ||
    r.includes('giảng viên')
  );
}

export function isAdminUser(user: UserProfile | null | undefined): boolean {
  if (!user?.role) return false;
  const r = user.role.toLowerCase();
  return r === 'admin' || r.includes('quản trị') || r === 'super_admin';
}

export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function shuffleQuestionOptions(q: QuizQuestion): QuizQuestion {
  if (!Array.isArray(q.options) || q.options.length < 2) return q;
  const indexed = q.options.map((text, idx) => ({
    text,
    isCorrect: idx === q.correctAnswerIndex,
  }));
  const shuffled = shuffleArray(indexed);
  const newCorrectIdx = Math.max(0, shuffled.findIndex((item) => item.isCorrect));
  return {
    ...q,
    options: shuffled.map((item) => item.text),
    correctAnswerIndex: newCorrectIdx,
  };
}

interface QuizPoolCacheEntry {
  timestamp: number;
  data: QuizQuestion[];
}
const quizPoolCache = new Map<string, QuizPoolCacheEntry>();
const QUIZ_CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes pool cache

export interface FetchQuizOptions {
  difficulty?: string;
  gradeLevel?: string;
  shuffle?: boolean;
  shuffleOptions?: boolean;
}

export async function fetchQuizQuestions(
  category?: string,
  limit: number = 10,
  extra: FetchQuizOptions = {}
): Promise<QuizQuestion[]> {
  const { difficulty, gradeLevel, shuffle = true, shuffleOptions = true } = extra;
  const normCategory = category && category !== 'all' && category !== 'Tất cả' ? category.trim() : '';
  const normDiff = difficulty && difficulty !== 'all' && difficulty !== 'Tất cả' ? difficulty.trim() : '';
  const normGrade = gradeLevel && gradeLevel !== 'all' && gradeLevel !== 'Tất cả' ? gradeLevel.trim() : '';
  const poolKey = `${normCategory || 'all'}__${normDiff || 'all'}__${normGrade || 'all'}`;

  let pool: QuizQuestion[] | null = null;
  const cached = quizPoolCache.get(poolKey);
  if (cached && Date.now() - cached.timestamp < QUIZ_CACHE_TTL_MS) {
    pool = cached.data;
  }

  if (!pool) {
    try {
      let bankQuery = supabase
        .from('catechism_quiz_bank')
        .select('id, title, subject, difficulty, grade_level, options, answer_index, explanation, hint, bible_book')
        .eq('status', 'published')
        .limit(500);

      if (normCategory) {
        if (normCategory === 'Kinh Thánh') {
          bankQuery = bankQuery.in('subject', ['Kinh Thánh', 'Cựu Ước', 'Tân Ước']);
        } else {
          bankQuery = bankQuery.eq('subject', normCategory);
        }
      }
      if (normDiff) {
        bankQuery = bankQuery.eq('difficulty', normDiff);
      }
      if (normGrade) {
        bankQuery = bankQuery.eq('grade_level', normGrade);
      }

      const { data: bankData, error: bankError } = await bankQuery;

      if (!bankError && bankData && bankData.length > 0) {
        pool = bankData
          .filter((item: any) => item.title && Array.isArray(item.options) && item.options.length >= 2)
          .map((item: any) => ({
            id: item.id.toString(),
            category: item.subject || 'Giáo Lý',
            questionText: item.title,
            options: item.options,
            correctAnswerIndex: typeof item.answer_index === 'number' ? item.answer_index : 0,
            explanation: item.explanation || '',
            scriptureRef: item.hint || item.bible_book || '',
            difficulty: item.difficulty || 'Trung Bình',
            gradeLevel: item.grade_level || 'song-dao',
          }));
        quizPoolCache.set(poolKey, { timestamp: Date.now(), data: pool });
      } else {
        pool = [];
      }
    } catch (e) {
      console.error('Lỗi khi tải câu hỏi quiz từ Supabase:', e);
      pool = [];
    }
  }

  if (!pool || pool.length === 0) return [];

  const ordered = shuffle ? shuffleArray(pool) : [...pool];
  const sliced = ordered.slice(0, Math.min(limit, ordered.length));
  return shuffleOptions ? sliced.map(shuffleQuestionOptions) : sliced;
}

export async function createQuizRoom(room: {
  roomPin: string;
  title: string;
  hostId?: string | number;
  hostName: string;
  progressionMode: 'host_manual' | 'auto_timer';
  timePerQuestionSeconds: number;
  maxParticipants: number;
  questions: QuizQuestion[];
}): Promise<{ room: QuizRoom | null; error?: string }> {
  try {
    const res = await fetch('/api/quiz/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(room),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      return { room: null, error: data.error || 'Không thể khởi tạo phòng thi.' };
    }
    return { room: data.room as QuizRoom };
  } catch (err: any) {
    console.error('Lỗi khi tạo phòng thi quiz:', err);
    return { room: null, error: err?.message || 'Lỗi kết nối máy chủ.' };
  }
}

export async function fetchQuizRoomByPin(
  roomPin: string
): Promise<{ room: QuizRoomMetadata | null; error?: string }> {
  try {
    const cleanPin = roomPin.replace(/\D/g, '').slice(0, 6);
    if (cleanPin.length !== 6) {
      return { room: null, error: 'Mã PIN phòng thi phải gồm đúng 6 chữ số.' };
    }
    const res = await fetch(`/api/quiz/rooms?pin=${encodeURIComponent(cleanPin)}`, {
      cache: 'no-store',
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      return { room: null, error: data.error || 'Không tìm thấy phòng thi với mã PIN này.' };
    }
    return { room: data.room as QuizRoomMetadata };
  } catch (err: any) {
    console.error('Lỗi khi tải thông tin phòng thi:', err);
    return { room: null, error: 'Không thể kết nối kiểm tra phòng thi.' };
  }
}

export async function updateQuizRoom(
  roomPin: string,
  updates: Partial<{
    status: QuizRoomStatus;
    current_question_index: number;
    is_locked: boolean;
    leaderboard: ParticipantState[];
  }>
): Promise<boolean> {
  try {
    const res = await fetch('/api/quiz/rooms', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ roomPin, ...updates }),
    });
    const data = await res.json();
    return Boolean(res.ok && data.success);
  } catch (err) {
    console.error('Lỗi khi cập nhật phòng thi:', err);
    return false;
  }
}

export async function recordQuizAttempt(attempt: {
  userId?: string | number;
  userName: string;
  characterAvatar?: string;
  title: string;
  score: number;
  total: number;
  percentage: number;
  category?: string;
  roomCode?: string;
}): Promise<boolean> {
  try {
    const res = await fetch('/api/quiz/attempts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(attempt),
    });
    return res.ok;
  } catch (e) {
    console.error('Lỗi khi lưu kết quả quiz:', e);
    return false;
  }
}

export function calculateSpeedBonus(timeLeft: number, maxTime: number = 20, streak: number = 0): number {
  const baseScore = 1000;
  const safeMax = Math.max(1, maxTime);
  const timeRatio = Math.min(1, Math.max(0, timeLeft / safeMax));
  const speedBonus = Math.round(500 * timeRatio);
  const streakBonus = Math.min(500, Math.max(0, streak) * 100);
  return baseScore + speedBonus + streakBonus;
}
