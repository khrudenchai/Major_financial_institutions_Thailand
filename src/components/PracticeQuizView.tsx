import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  FILL_BLANK_QUESTIONS,
  FillBlankQuestion,
  MULTIPLE_CHOICE_QUESTIONS,
  MultipleChoiceQuestion,
  shuffleArray,
  TRUE_FALSE_QUESTIONS,
  TrueFalseQuestion,
} from '../data/lessonData';
import { playCorrectSound, playTapSound, playWrongSound } from '../utils/soundEffects';
import { speakText, stopSpeech } from '../utils/speech';
import { ContentHingePanel } from './ContentHingePanel';

interface PracticeQuizViewProps {
  onTriggerConfetti: () => void;
  onCompleteActivity2: () => void;
}

type QuizPhase = 'tf' | 'mc' | 'fb';

interface ShuffledMC extends MultipleChoiceQuestion {
  shuffledOptions: string[];
}

interface ShuffledFB extends FillBlankQuestion {
  shuffledOptions: string[];
}

function buildShuffledTF(): TrueFalseQuestion[] {
  return shuffleArray(TRUE_FALSE_QUESTIONS);
}

function buildShuffledMC(): ShuffledMC[] {
  return shuffleArray(MULTIPLE_CHOICE_QUESTIONS).map((q) => ({
    ...q,
    shuffledOptions: shuffleArray(q.options),
  }));
}

function buildShuffledFB(): ShuffledFB[] {
  return shuffleArray(FILL_BLANK_QUESTIONS).map((q) => ({
    ...q,
    shuffledOptions: shuffleArray(q.options),
  }));
}

export function PracticeQuizView({
  onTriggerConfetti,
  onCompleteActivity2,
}: PracticeQuizViewProps) {
  const [phase, setPhase] = useState<QuizPhase>('tf');

  const [tfList, setTfList] = useState<TrueFalseQuestion[]>(() => buildShuffledTF());
  const [mcList, setMcList] = useState<ShuffledMC[]>(() => buildShuffledMC());
  const [fbList, setFbList] = useState<ShuffledFB[]>(() => buildShuffledFB());

  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showSummary, setShowSummary] = useState(false);

  // Selected answer for current question
  const [selectedTF, setSelectedTF] = useState<boolean | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const totalInPhase =
    phase === 'tf' ? tfList.length : phase === 'mc' ? mcList.length : fbList.length;

  const currentTF = phase === 'tf' ? tfList[questionIndex] : null;
  const currentMC = phase === 'mc' ? mcList[questionIndex] : null;
  const currentFB = phase === 'fb' ? fbList[questionIndex] : null;

  const isAnswered =
    phase === 'tf' ? selectedTF !== null : selectedOption !== null;

  const isCorrect =
    phase === 'tf'
      ? currentTF !== null && selectedTF === currentTF.answer
      : phase === 'mc'
      ? currentMC !== null && selectedOption === currentMC.correctAnswer
      : currentFB !== null && selectedOption === currentFB.correctAnswer;

  // Auto-read instruction / question whenever question changes
  useEffect(() => {
    if (showSummary) {
      stopSpeech();
      return;
    }

    if (phase === 'tf' && currentTF) {
      speakText(
        `ข้อที่ ${questionIndex + 1} คำถามถูกหรือผิด ${currentTF.statement}`
      );
    } else if (phase === 'mc' && currentMC) {
      speakText(`ข้อที่ ${questionIndex + 1} ${currentMC.question}`);
    } else if (phase === 'fb' && currentFB) {
      speakText(
        `ข้อที่ ${questionIndex + 1} จงเติมคำในช่องว่างให้ถูกต้อง ${currentFB.beforeBlank} ช่องว่าง ${currentFB.afterBlank}`
      );
    }

    return () => {
      stopSpeech();
    };
  }, [phase, questionIndex, showSummary, currentTF, currentMC, currentFB]);

  const handleAnswerTF = (choice: boolean) => {
    if (selectedTF !== null || !currentTF) return;
    stopSpeech();
    setSelectedTF(choice);
    if (choice === currentTF.answer) {
      setScore((prev) => prev + 1);
      playCorrectSound();
      onTriggerConfetti();
    } else {
      playWrongSound();
    }
  };

  const handleAnswerOption = (option: string) => {
    if (selectedOption !== null) return;
    stopSpeech();
    setSelectedOption(option);

    const correct =
      phase === 'mc'
        ? option === currentMC?.correctAnswer
        : option === currentFB?.correctAnswer;

    if (correct) {
      setScore((prev) => prev + 1);
      playCorrectSound();
      onTriggerConfetti();
    } else {
      playWrongSound();
    }
  };

  const handleNextQuestion = () => {
    playTapSound();
    stopSpeech();
    setSelectedTF(null);
    setSelectedOption(null);

    if (questionIndex + 1 < totalInPhase) {
      setQuestionIndex((prev) => prev + 1);
    } else {
      setShowSummary(true);
    }
  };

  const handleRetryPhase = () => {
    playTapSound();
    stopSpeech();
    if (phase === 'tf') setTfList(buildShuffledTF());
    if (phase === 'mc') setMcList(buildShuffledMC());
    if (phase === 'fb') setFbList(buildShuffledFB());
    setQuestionIndex(0);
    setScore(0);
    setSelectedTF(null);
    setSelectedOption(null);
    setShowSummary(false);
  };

  const handleAdvancePhase = () => {
    playTapSound();
    stopSpeech();
    setSelectedTF(null);
    setSelectedOption(null);
    setQuestionIndex(0);
    setScore(0);
    setShowSummary(false);

    if (phase === 'tf') {
      setMcList(buildShuffledMC());
      setPhase('mc');
    } else if (phase === 'mc') {
      setFbList(buildShuffledFB());
      setPhase('fb');
    } else {
      onCompleteActivity2();
    }
  };

  const phaseTitle =
    phase === 'tf'
      ? 'กิจกรรม 2.1 · แบบทดสอบ ถูก / ผิด (7 ข้อ)'
      : phase === 'mc'
      ? 'กิจกรรม 2.2 · แบบทดสอบปรนัย 4 ตัวเลือก (5 ข้อ)'
      : 'กิจกรรม 2.3 · แบบทดสอบเติมคำในช่องว่าง (3 ข้อ)';

  const currentPromptText =
    phase === 'tf'
      ? currentTF?.statement || ''
      : phase === 'mc'
      ? currentMC?.question || ''
      : `${currentFB?.beforeBlank || ''} ช่องว่าง ${currentFB?.afterBlank || ''}`;

  const currentExplanation =
    phase === 'tf'
      ? currentTF?.explanation
      : phase === 'mc'
      ? currentMC?.explanation
      : currentFB?.explanation;

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      {/* Collapsible Content Hinge ("บานพับเนื้อหา") */}
      <ContentHingePanel defaultOpen={false} />

      {showSummary ? (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl border border-black/[0.08] bg-white p-6 text-center sm:p-10"
        >
          <p className="text-xs font-medium text-[#6E6E73]">{phaseTitle}</p>
          <h2 className="mt-2 text-2xl font-bold text-[#1D1D1F] sm:text-3xl">
            สรุปผลคะแนนกิจกรรมฝึกทักษะ
          </h2>

          <div className="mx-auto mt-6 max-w-xs rounded-2xl border border-black/[0.07] bg-[#FAFAFC] p-6">
            <p className="text-sm font-medium text-[#6E6E73]">คะแนนที่ได้</p>
            <p className="font-mono-num mt-1 text-4xl font-bold text-[#0071E3] sm:text-5xl">
              {score} / {totalInPhase}
            </p>
            <p className="mt-2 text-sm font-medium text-[#1D1D1F]">
              {score === totalInPhase
                ? 'ยอดเยี่ยมมาก ตอบถูกครบทุกข้อ'
                : score >= Math.ceil(totalInPhase * 0.6)
                ? 'ทำได้ดีมาก พร้อมไปต่อแล้ว'
                : 'ลองทบทวนและทำใหม่อีกครั้งได้นะ'}
            </p>
          </div>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleRetryPhase}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-black/[0.12] bg-[#F5F5F7] px-6 py-3 text-sm font-semibold text-[#1D1D1F] transition-all hover:bg-[#EAEAEF] active:scale-[0.98]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>ทำใหม่อีกครั้ง</span>
            </button>

            <button
              type="button"
              onClick={handleAdvancePhase}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0071E3] px-8 py-3 text-base font-semibold text-white transition-all hover:bg-[#0077ED] active:scale-[0.98]"
            >
              <span>
                {phase === 'fb' ? 'ถัดไป · เข้าสู่แบบทดสอบเก็บคะแนน' : 'ถัดไป'}
              </span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={`${phase}-${questionIndex}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl border border-black/[0.08] bg-white p-6 sm:p-9"
          >
            {/* Question Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[#6E6E73] sm:text-sm">
                <span>{phaseTitle}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-semibold text-[#1D1D1F]">
                  ข้อที่ {questionIndex + 1} / {totalInPhase}
                </span>
              </div>

              <button
                type="button"
                onClick={() => speakText(currentPromptText)}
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
                style={{ width: `${((questionIndex + 1) / totalInPhase) * 100}%` }}
              />
            </div>

            {/* Large Readable Question Area */}
            <div className="mt-6">
              {phase === 'fb' && currentFB ? (
                <h2 className="text-xl font-bold leading-relaxed text-[#1D1D1F] sm:text-2xl">
                  <span>{currentFB.beforeBlank}</span>
                  <span
                    className={`mx-1.5 inline-block rounded-xl border px-3.5 py-0.5 text-lg font-bold sm:text-xl ${
                      selectedOption
                        ? isCorrect
                          ? 'border-[#34C759] bg-[#34C759]/12 text-[#1D7F37]'
                          : 'border-[#FF3B30] bg-[#FF3B30]/10 text-[#D70015]'
                        : 'border-dashed border-[#0071E3] bg-[#0071E3]/[0.05] text-[#0071E3]'
                    }`}
                  >
                    {selectedOption || '__________'}
                  </span>
                  <span>{currentFB.afterBlank}</span>
                </h2>
              ) : (
                <h2 className="text-xl font-bold leading-relaxed text-[#1D1D1F] sm:text-2xl">
                  {phase === 'tf' ? currentTF?.statement : currentMC?.question}
                </h2>
              )}
            </div>

            {/* Options Area */}
            {phase === 'tf' && currentTF && (
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {[
                  { value: true, label: 'ถูก' },
                  { value: false, label: 'ผิด' },
                ].map((item) => {
                  const chosen = selectedTF === item.value;
                  const rightChoice = currentTF.answer === item.value;

                  let styleClass =
                    'border-black/[0.1] bg-[#FAFAFC] text-[#1D1D1F] hover:border-[#0071E3]/50 hover:bg-[#F2F7FF]';
                  if (isAnswered) {
                    if (rightChoice) {
                      styleClass = 'border-[#34C759] bg-[#34C759]/12 text-[#145A28]';
                    } else if (chosen) {
                      styleClass = 'border-[#FF3B30] bg-[#FF3B30]/10 text-[#B40012]';
                    } else {
                      styleClass = 'border-black/[0.06] bg-[#FAFAFC] text-[#86868B]';
                    }
                  }

                  return (
                    <div
                      key={item.label}
                      className={`flex items-center gap-2 rounded-2xl border p-2 transition-colors ${styleClass}`}
                    >
                      <button
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleAnswerTF(item.value)}
                        className="flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-lg font-bold"
                      >
                        {isAnswered && rightChoice && (
                          <CheckCircle2 className="h-5 w-5 text-[#1D7F37]" aria-hidden="true" />
                        )}
                        {isAnswered && chosen && !rightChoice && (
                          <XCircle className="h-5 w-5 text-[#D70015]" aria-hidden="true" />
                        )}
                        <span>{item.label}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => speakText(item.label)}
                        aria-label={`ฟังเสียงตัวเลือก ${item.label}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-black/[0.08] bg-white text-[#0071E3] hover:bg-[#F5F5F7]"
                      >
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {(phase === 'mc' || phase === 'fb') && (
              <div className="mt-7 space-y-3">
                {(phase === 'mc'
                  ? currentMC?.shuffledOptions || []
                  : currentFB?.shuffledOptions || []
                ).map((option, idx) => {
                  const correctVal =
                    phase === 'mc' ? currentMC?.correctAnswer : currentFB?.correctAnswer;
                  const chosen = selectedOption === option;
                  const rightChoice = option === correctVal;

                  let styleClass =
                    'border-black/[0.1] bg-[#FAFAFC] text-[#1D1D1F] hover:border-[#0071E3]/50 hover:bg-[#F2F7FF]';
                  if (isAnswered) {
                    if (rightChoice) {
                      styleClass = 'border-[#34C759] bg-[#34C759]/12 text-[#145A28]';
                    } else if (chosen) {
                      styleClass = 'border-[#FF3B30] bg-[#FF3B30]/10 text-[#B40012]';
                    } else {
                      styleClass = 'border-black/[0.06] bg-[#FAFAFC] text-[#86868B]';
                    }
                  }

                  return (
                    <div
                      key={option}
                      className={`flex items-center gap-2 rounded-2xl border p-2 transition-colors ${styleClass}`}
                    >
                      <button
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleAnswerOption(option)}
                        className="flex min-h-[50px] flex-1 items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-base font-medium sm:text-lg"
                      >
                        <span className="font-mono-num flex h-7 w-7 items-center justify-center rounded-lg bg-black/[0.06] text-xs font-bold text-[#1D1D1F] shrink-0">
                          {idx + 1}
                        </span>
                        <span className="flex-1">{option}</span>
                        {isAnswered && rightChoice && (
                          <CheckCircle2 className="h-5 w-5 text-[#1D7F37] shrink-0" aria-hidden="true" />
                        )}
                        {isAnswered && chosen && !rightChoice && (
                          <XCircle className="h-5 w-5 text-[#D70015] shrink-0" aria-hidden="true" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => speakText(option)}
                        aria-label={`ฟังเสียงตัวเลือก ${option}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-black/[0.08] bg-white text-[#0071E3] hover:bg-[#F5F5F7] shrink-0"
                      >
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Instant Feedback & Next Button */}
            {isAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="mt-6 space-y-4 border-t border-black/[0.07] pt-5"
              >
                <div
                  className={`rounded-2xl border p-4 ${
                    isCorrect
                      ? 'border-[#34C759]/30 bg-[#34C759]/[0.08] text-[#145A28]'
                      : 'border-[#FF3B30]/25 bg-[#FF3B30]/[0.06] text-[#8E000E]'
                  }`}
                >
                  <p className="flex items-center gap-2 text-sm font-bold sm:text-base">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                        <span>ถูกต้อง! เก่งมาก</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                        <span>ยังไม่ถูกต้อง ลองดูคำอธิบายเพิ่มเติมนะ</span>
                      </>
                    )}
                  </p>
                  {currentExplanation && (
                    <p className="mt-1.5 text-sm leading-relaxed">{currentExplanation}</p>
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#0071E3] px-7 py-3 text-base font-semibold text-white transition-all hover:bg-[#0077ED] active:scale-[0.98] sm:w-auto"
                  >
                    <span>
                      {questionIndex + 1 === totalInPhase ? 'ดูสรุปคะแนน' : 'ข้อถัดไป'}
                    </span>
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </section>
  );
}
