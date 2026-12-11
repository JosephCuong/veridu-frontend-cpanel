'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Check, HelpCircle, Lock, RefreshCw, RotateCw } from 'lucide-react';
import { VeriduCrownIcon, VeriduScrollIcon } from '@/components/icons/VeriduIcons';
import { QuizSectionConfig, SectionProgressState } from '@/types/lms';

export interface RawQuizQuestion {
  id?: number | string;
  question?: string;
  q?: string;
  options: string[];
  correctAnswerIndex?: number;
  correct_index?: number;
  correct?: number;
  explanation?: string;
  explain?: string;
}

interface NormalizedQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

function shuffleQuestionOptions(questions: RawQuizQuestion[], shouldShuffle: boolean): NormalizedQuestion[] {
  return questions.map((raw) => {
    const baseOpts = Array.isArray(raw.options) ? raw.options : [];
    const baseCorrect = raw.correctAnswerIndex ?? raw.correct_index ?? raw.correct ?? 0;

    const indexed = baseOpts.map((text, idx) => ({ text, isCorrect: idx === baseCorrect }));
    if (shouldShuffle && indexed.length > 1) {
      for (let i = indexed.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = indexed[i];
        indexed[i] = indexed[j];
        indexed[j] = tmp;
      }
    }

    const newCorrectIdx = Math.max(
      0,
      indexed.findIndex((item) => item.isCorrect)
    );

    return {
      question: raw.question || raw.q || '',
      options: indexed.map((item) => item.text),
      correctIndex: newCorrectIdx,
      explanation: raw.explanation || raw.explain || '',
    };
  });
}

interface QuizArenaStageProps {
  sectionId: number | string;
  quizData?: RawQuizQuestion[];
  config?: QuizSectionConfig;
  initialState?: SectionProgressState;
  isAlreadyCompleted?: boolean;
  onGateChange: (ready: boolean, statePatch?: Partial<SectionProgressState>) => void;
  onCompleteAndNext?: () => void;
}

export default function QuizArenaStage({
  sectionId,
  quizData = [],
  config,
  initialState,
  isAlreadyCompleted = false,
  onGateChange,
  onCompleteAndNext,
}: QuizArenaStageProps) {
  const passingThreshold = config?.passingThreshold || 80;
  const shuffleOnRetry = config?.shuffleOptionsOnRetry !== false;
  const flashcards = config?.flashcards || [];

  const [modeTab, setModeTab] = useState<'quiz' | 'flashcards'>('quiz');
  const [attemptCount, setAttemptCount] = useState(initialState?.quizAttempts || 0);
  const [questions, setQuestions] = useState<NormalizedQuestion[]>(() =>
    shuffleQuestionOptions(quizData, false)
  );
  const [qIndex, setQIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [flippedCardIdx, setFlippedCardIdx] = useState<Record<number, boolean>>({});

  // Reset cleanly when section changes
  useEffect(() => {
    setQuestions(shuffleQuestionOptions(quizData, false));
    setQIndex(0);
    setSelectedAnswers({});
    setFinished(false);
    setScore(0);
    setModeTab('quiz');
    setFlippedCardIdx({});
  }, [sectionId, quizData]);

  const totalQ = questions.length || 1;
  const percent = Math.round((score / totalQ) * 100);
  const isPassed = useMemo(() => {
    if (isAlreadyCompleted) return true;
    if (!finished) return false;
    return percent >= passingThreshold;
  }, [isAlreadyCompleted, finished, percent, passingThreshold]);

  useEffect(() => {
    onGateChange(isPassed, {
      quizBestScore: Math.max(initialState?.quizBestScore || 0, finished ? percent : 0),
      quizAttempts: attemptCount,
    });
  }, [isPassed, finished, percent, attemptCount, initialState?.quizBestScore, onGateChange]);

  const handleRetry = () => {
    setAttemptCount((c) => c + 1);
    setQuestions(shuffleQuestionOptions(quizData, shuffleOnRetry));
    setQIndex(0);
    setSelectedAnswers({});
    setFinished(false);
    setScore(0);
  };

  if (!quizData || quizData.length === 0) {
    return (
      <div className="p-10 rounded-2xl bg-[var(--bg-main)] text-center space-y-3 border border-[var(--border-card)]">
        <HelpCircle className="w-12 h-12 text-amber-500/50 mx-auto" />
        <p className="font-serif text-sm text-[var(--text-muted)]">
          Chưa có câu hỏi trắc nghiệm cho phần này.
        </p>
      </div>
    );
  }

  const currentQ = questions[qIndex] || questions[0];
  const selectedAnswer = selectedAnswers[qIndex];
  const isCurrentAnswered = selectedAnswer !== undefined;

  return (
    <div className="space-y-5">
      {/* Mode Switcher if Flashcards exist */}
      {flashcards.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex p-1 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-card)]">
            <button
              type="button"
              onClick={() => setModeTab('quiz')}
              className={`px-4 py-1.5 rounded-xl text-xs font-serif font-bold transition flex items-center gap-1.5 cursor-pointer ${
                modeTab === 'quiz'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <VeriduCrownIcon className="w-3.5 h-3.5" />
              <span>Ôn Tập Trắc Nghiệm ({quizData.length} câu)</span>
            </button>
            <button
              type="button"
              onClick={() => setModeTab('flashcards')}
              className={`px-4 py-1.5 rounded-xl text-xs font-serif font-bold transition flex items-center gap-1.5 cursor-pointer ${
                modeTab === 'flashcards'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <VeriduScrollIcon className="w-3.5 h-3.5" />
              <span>Thẻ Ghi Nhớ ({flashcards.length})</span>
            </button>
          </div>
          {attemptCount > 0 && shuffleOnRetry && (
            <span className="text-[11px] font-mono text-purple-400">
              Lượt thử #{attemptCount + 1} • Đã xáo trộn phương án A–D
            </span>
          )}
        </div>
      )}

      {/* FLASHCARDS TAB */}
      {modeTab === 'flashcards' && flashcards.length > 0 && (
        <div className="space-y-4">
          <p className="text-xs font-serif italic text-[var(--text-muted)]">
            Chạm vào từng thẻ để lật xem giải nghĩa từ khóa Giáo lý trước khi bước vào Đấu Trường Quiz:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {flashcards.map((card, idx) => {
              const isFlipped = Boolean(flippedCardIdx[idx]);
              return (
                <button
                  key={card.id || idx}
                  type="button"
                  onClick={() =>
                    setFlippedCardIdx((prev) => ({ ...prev, [idx]: !prev[idx] }))
                  }
                  className={`min-h-[175px] p-5 rounded-3xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                    isFlipped
                      ? 'bg-purple-950/70 border-amber-400/60 text-stone-100 shadow-lg'
                      : 'bg-[var(--bg-main)] border-[var(--border-card)] hover:border-purple-500/50 text-[var(--text-main)]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-amber-500 font-bold">
                    <span>{isFlipped ? 'GIẢI NGHĨA' : `THẺ #${idx + 1}`}</span>
                    <RotateCw className="w-3.5 h-3.5" />
                  </div>

                  <div className="my-3">
                    {isFlipped ? (
                      <p className="font-serif text-xs sm:text-sm leading-relaxed text-purple-100">
                        {card.definition}
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        <h4 className="font-serif font-black text-base sm:text-lg text-amber-500">
                          {card.term}
                        </h4>
                        {card.hint && (
                          <p className="text-[11px] font-serif italic text-[var(--text-muted)]">
                            {card.hint}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="text-[10px] font-serif text-[var(--text-muted)]">
                    {isFlipped ? 'Chạm để úp thẻ' : 'Chạm để lật xem nghĩa'}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setModeTab('quiz')}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-serif font-bold text-xs cursor-pointer"
            >
              Sẵn Sàng Vào Đấu Trường Quiz →
            </button>
          </div>
        </div>
      )}

      {/* QUIZ TAB */}
      {modeTab === 'quiz' && (
        <>
          {finished ? (
            <div
              className={`p-6 sm:p-8 rounded-3xl border text-center space-y-4 shadow-2xl transition-all ${
                percent >= passingThreshold
                  ? 'bg-emerald-950/40 border-emerald-500/60'
                  : 'bg-rose-950/40 border-rose-500/60'
              }`}
            >
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto text-2xl font-bold shadow-md ${
                  percent >= passingThreshold
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-rose-500 text-white'
                }`}
              >
                {percent >= passingThreshold ? (
                  <Check className="w-8 h-8 stroke-[3]" />
                ) : (
                  <Lock className="w-8 h-8" />
                )}
              </div>

              <div className="space-y-1">
                <h3
                  className={`font-serif font-black text-xl sm:text-2xl ${
                    percent >= passingThreshold ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {percent >= passingThreshold
                    ? `Xuất Sắc! Đạt ${percent}% (${score}/${totalQ} Câu Đúng)`
                    : `Chưa Đạt Điểm Sàn (${percent}% — ${score}/${totalQ} Câu)`}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto font-serif">
                  {percent >= passingThreshold
                    ? `Bạn đã vượt qua chuẩn kiến thức (≥ ${passingThreshold}%). Chặng tiếp theo đã được mở khóa!`
                    : `Cần đạt tối thiểu ${passingThreshold}% (đúng ít nhất ${Math.ceil(
                        (passingThreshold / 100) * totalQ
                      )}/${totalQ} câu). Nhấn "Làm Lại Quiz" — các phương án A–D sẽ được xáo trộn mới!`}
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-3 pt-3">
                <button
                  type="button"
                  onClick={handleRetry}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Làm Lại Bài Quiz (Xáo Trộn)</span>
                </button>

                {percent >= passingThreshold && onCompleteAndNext && (
                  <button
                    type="button"
                    onClick={onCompleteAndNext}
                    className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition flex items-center gap-2 cursor-pointer"
                  >
                    <VeriduCrownIcon className="w-4 h-4" />
                    <span>Hoàn Thành &amp; Sang Chặng Tiếp Theo ✓</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6 bg-[var(--bg-main)]/70 p-5 sm:p-7 rounded-3xl border border-[var(--border-card)] shadow-inner">
              <div className="flex items-center justify-between text-xs font-serif border-b border-[var(--border-card)]/50 pb-3">
                <span className="text-amber-500 font-mono font-bold text-sm">
                  Câu {qIndex + 1} / {totalQ}
                </span>
                <span className="text-[var(--text-muted)] text-[11px]">
                  Điểm sàn đỗ: ≥ {passingThreshold}%
                </span>
              </div>

              <h4 className="font-serif font-black text-base sm:text-lg text-[var(--text-main)] leading-relaxed">
                {currentQ.question}
              </h4>

              <div className="space-y-2.5">
                {currentQ.options.map((opt, optIdx) => {
                  const isSelected = selectedAnswer === optIdx;
                  const isCorrect = optIdx === currentQ.correctIndex;
                  const char = String.fromCharCode(65 + optIdx);

                  let optStyle =
                    'bg-[var(--bg-card)] border-[var(--border-card)] text-[var(--text-main)] hover:border-amber-500/50 hover:bg-amber-500/5';
                  if (isCurrentAnswered) {
                    if (isCorrect) {
                      optStyle =
                        'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold ring-1 ring-emerald-500/40';
                    } else if (isSelected && !isCorrect) {
                      optStyle = 'bg-rose-500/20 border-rose-500 text-rose-300 line-through';
                    } else {
                      optStyle = 'opacity-40 border-transparent';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isCurrentAnswered}
                      onClick={() => {
                        const isRight = optIdx === currentQ.correctIndex;
                        setSelectedAnswers((prev) => ({ ...prev, [qIndex]: optIdx }));
                        if (isRight) setScore((prev) => prev + 1);
                      }}
                      className={`w-full p-3.5 rounded-2xl border text-left text-xs sm:text-sm font-serif transition-all flex items-start gap-3 cursor-pointer ${optStyle}`}
                    >
                      <span className="w-6 h-6 rounded-full bg-slate-800/90 border border-slate-700 flex items-center justify-center font-mono font-bold text-xs shrink-0 text-amber-400">
                        {char}
                      </span>
                      <span className="flex-1 leading-relaxed">{opt}</span>
                      {isCurrentAnswered && isCorrect && (
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isCurrentAnswered && (
                <div
                  className={`p-4 rounded-2xl text-xs sm:text-sm font-serif leading-relaxed border animate-in fade-in duration-200 ${
                    selectedAnswer === currentQ.correctIndex
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                  }`}
                >
                  <div className="font-bold mb-1 flex items-center gap-1.5">
                    {selectedAnswer === currentQ.correctIndex ? (
                      <>
                        <span>✓</span>
                        <span>Chính xác!</span>
                      </>
                    ) : (
                      <>
                        <span>✗</span>
                        <span>Chưa chính xác — Phản hồi sư phạm:</span>
                      </>
                    )}
                  </div>
                  <div>{currentQ.explanation}</div>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-[var(--border-card)]/50">
                <span className="text-[11px] text-[var(--text-muted)] font-serif italic">
                  {isCurrentAnswered
                    ? 'Nhấn để tiếp tục câu kế tiếp'
                    : 'Chọn đáp án để xem giải thích sư phạm'}
                </span>

                <button
                  type="button"
                  disabled={!isCurrentAnswered}
                  onClick={() => {
                    if (qIndex < totalQ - 1) {
                      setQIndex((prev) => prev + 1);
                    } else {
                      setFinished(true);
                    }
                  }}
                  className={`px-5 py-2.5 rounded-xl font-serif font-bold text-xs transition flex items-center gap-1.5 cursor-pointer ${
                    isCurrentAnswered
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                      : 'bg-slate-800 text-slate-500 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <span>{qIndex < totalQ - 1 ? 'Câu Kế Tiếp →' : 'Xem Kết Quả Khảo Hạch ✓'}</span>
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
