import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check, ClipboardCheck, Volume2 } from 'lucide-react';
import { EXAM_QUESTIONS, ExamQuestion } from '../data/lessonData';
import { playTapSound } from '../utils/soundEffects';
import { speakText, stopSpeech } from '../utils/speech';

export interface ExamResultData {
  score: number;
  total: number;
  kpaBreakdown: {
    K: { correct: number; total: number };
    P: { correct: number; total: number };
    A: { correct: number; total: number };
  };
  completedAt: string;
}

interface ExamViewProps {
  onFinishExam: (result: ExamResultData) => void;
}

export function ExamView({ onFinishExam }: ExamViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [recordedAnswers, setRecordedAnswers] = useState<Record<string, string>>({});

  const currentQuestion: ExamQuestion = EXAM_QUESTIONS[currentIndex];
  const totalQuestions = EXAM_QUESTIONS.length;

  // Auto-read every question when presented
  useEffect(() => {
    speakText(`ข้อที่ ${currentIndex + 1} ${currentQuestion.question}`);
    return () => {
      stopSpeech();
    };
  }, [currentIndex, currentQuestion]);

  const handleSelectOption = (option: string) => {
    playTapSound();
    setSelectedAnswer(option);
  };

  const handleNext = () => {
    if (!selectedAnswer) return;
    playTapSound();
    stopSpeech();

    const updatedAnswers = {
      ...recordedAnswers,
      [currentQuestion.id]: selectedAnswer,
    };
    setRecordedAnswers(updatedAnswers);

    if (currentIndex + 1 < totalQuestions) {
      setSelectedAnswer(null);
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Calculate final score & KPA breakdown
      let score = 0;
      const kpaBreakdown = {
        K: { correct: 0, total: 0 },
        P: { correct: 0, total: 0 },
        A: { correct: 0, total: 0 },
      };

      EXAM_QUESTIONS.forEach((q) => {
        kpaBreakdown[q.kpa].total += 1;
        if (updatedAnswers[q.id] === q.correctAnswer) {
          score += 1;
          kpaBreakdown[q.kpa].correct += 1;
        }
      });

      const now = new Date();
      const formattedDate = now.toLocaleString('th-TH', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });

      onFinishExam({
        score,
        total: totalQuestions,
        kpaBreakdown,
        completedAt: formattedDate,
      });
    }
  };

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.07] bg-white px-5 py-3.5">
        <div className="flex items-center gap-2.5 text-sm font-semibold text-[#1D1D1F]">
          <ClipboardCheck className="h-4 w-4 text-[#0071E3]" aria-hidden="true" />
          <span>กิจกรรม 3 · แบบทดสอบเก็บคะแนน (10 ข้อ)</span>
        </div>
        <span className="text-xs font-medium text-[#6E6E73]">
          แสดงทีละข้อ · ไม่สามารถย้อนกลับได้
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl border border-black/[0.08] bg-white p-6 sm:p-9"
        >
          {/* Question Meta */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#6E6E73] sm:text-sm">
              <span className="tabular-nums font-semibold text-[#1D1D1F]">
                ข้อที่ {currentIndex + 1} / {totalQuestions}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentQuestion.kpaLabel}</span>
            </div>

            <button
              type="button"
              onClick={() => speakText(currentQuestion.question)}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2 text-xs font-medium text-[#1D1D1F] hover:bg-[#EAEAEF]"
            >
              <Volume2 className="h-4 w-4 text-[#0071E3]" aria-hidden="true" />
              <span>ฟังคำถาม</span>
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.06]">
            <div
              className="h-full rounded-full bg-[#0071E3] transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / totalQuestions) * 100}%` }}
            />
          </div>

          {/* Question Statement */}
          <h2 className="mt-6 text-xl font-bold leading-relaxed text-[#1D1D1F] sm:text-2xl">
            {currentQuestion.question}
          </h2>

          {/* Options with Dedicated Listen Buttons */}
          <div className="mt-7 space-y-3">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedAnswer === option;
              return (
                <div
                  key={option}
                  className={`flex items-center gap-2 rounded-2xl border p-2 transition-all ${
                    isSelected
                      ? 'border-[#0071E3] bg-[#0071E3]/[0.07]'
                      : 'border-black/[0.1] bg-[#FAFAFC] hover:border-[#0071E3]/40 hover:bg-[#F2F7FF]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectOption(option)}
                    className="flex min-h-[50px] flex-1 items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-base font-medium text-[#1D1D1F] sm:text-lg"
                  >
                    <span
                      className={`font-mono-num flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold shrink-0 ${
                        isSelected
                          ? 'bg-[#0071E3] text-white'
                          : 'bg-black/[0.06] text-[#1D1D1F]'
                      }`}
                    >
                      {isSelected ? <Check className="h-4 w-4" /> : idx + 1}
                    </span>
                    <span className="flex-1">{option}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => speakText(option)}
                    aria-label={`ฟังเสียงตัวเลือกที่ ${idx + 1}`}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-black/[0.08] bg-white text-[#0071E3] hover:bg-[#F5F5F7] shrink-0"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Next Button ONLY (No Back Button) */}
          <div className="mt-8 flex justify-end border-t border-black/[0.06] pt-5">
            <button
              type="button"
              disabled={!selectedAnswer}
              onClick={handleNext}
              className={`flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl px-8 py-3.5 text-base font-semibold transition-all sm:w-auto ${
                selectedAnswer
                  ? 'bg-[#0071E3] text-white hover:bg-[#0077ED] active:scale-[0.98]'
                  : 'cursor-not-allowed bg-black/[0.08] text-[#86868B]'
              }`}
            >
              <span>
                {currentIndex + 1 === totalQuestions ? 'ถัดไป · ส่งคำตอบ' : 'ถัดไป'}
              </span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
