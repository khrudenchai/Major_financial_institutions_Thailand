import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, GraduationCap, Target, Volume2 } from 'lucide-react';
import {
  HIDDEN_AUDIO_PROMPTS,
  LEARNING_OBJECTIVES_KPA,
  StudentInfo,
} from '../data/lessonData';
import { playTapSound } from '../utils/soundEffects';
import { speakText, stopSpeech } from '../utils/speech';

interface WelcomeRevealViewProps {
  student: StudentInfo;
  onEnterLesson: () => void;
}

export function WelcomeRevealView({ student, onEnterLesson }: WelcomeRevealViewProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const objectivesRef = useRef<HTMLDivElement | null>(null);

  // Step 1: Auto-read hidden welcome greeting immediately
  useEffect(() => {
    speakText(HIDDEN_AUDIO_PROMPTS.welcome);
    return () => {
      stopSpeech();
    };
  }, []);

  // Step 2: Scroll newly revealed objectives card into view and auto-read KPA
  useEffect(() => {
    if (step === 2) {
      speakText(LEARNING_OBJECTIVES_KPA.ttsText);
      const timer = setTimeout(() => {
        objectivesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [step]);

  const handleRevealObjectives = () => {
    playTapSound();
    stopSpeech();
    setStep(2);
  };

  const handleStartActivity1 = () => {
    playTapSound();
    stopSpeech();
    onEnterLesson();
  };

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      {/* Revealed Block 1: Welcome Card */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: step === 2 ? 0.72 : 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl border border-black/[0.08] bg-white p-6 sm:p-10"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0071E3]/10 text-[#0071E3] shrink-0">
            <GraduationCap className="h-6 w-6" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={() => speakText(HIDDEN_AUDIO_PROMPTS.welcome)}
            aria-label="ฟังเสียงต้อนรับอีกครั้ง"
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2 text-xs font-medium text-[#1D1D1F] transition-colors hover:bg-[#EAEAEF]"
          >
            <Volume2 className="h-4 w-4 text-[#0071E3]" aria-hidden="true" />
            <span>ฟังเสียง</span>
          </button>
        </div>

        <p className="mt-5 text-xs font-medium text-[#6E6E73]">
          ข้อมูลผู้เรียนที่ลงทะเบียน
        </p>

        <h1 className="mt-2 text-2xl font-bold leading-snug text-[#1D1D1F] text-balance sm:text-3xl">
          ยินดีต้อนรับ {student.fullName}
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm font-medium text-[#424245] sm:text-base">
          <span>ชั้น {student.classroom}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">เลขที่ {student.studentNumber}</span>
          <span aria-hidden="true">·</span>
          <span>เรื่อง สถาบันการเงินที่สำคัญในประเทศไทย</span>
        </div>

        {step === 1 && (
          <div className="mt-8 flex justify-end">
            <button
              type="button"
              onClick={handleRevealObjectives}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#0071E3] px-7 py-3 text-base font-semibold text-white transition-all duration-150 hover:bg-[#0077ED] active:scale-[0.98] sm:w-auto"
            >
              <span>ถัดไป</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </motion.div>

      {/* Revealed Block 2: K-P-A Learning Objectives */}
      {step >= 2 && (
        <motion.div
          ref={objectivesRef}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="scroll-mt-24 rounded-3xl border border-black/[0.08] bg-white p-6 sm:p-10"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#34C759]/12 text-[#1D7F37] shrink-0">
                <Target className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#6E6E73]">
                  {LEARNING_OBJECTIVES_KPA.topic}
                </p>
                <h2 className="text-xl font-bold text-[#1D1D1F] sm:text-2xl">
                  จุดประสงค์การเรียนรู้ (K · P · A)
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => speakText(LEARNING_OBJECTIVES_KPA.ttsText)}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2 text-xs font-medium text-[#1D1D1F] transition-colors hover:bg-[#EAEAEF]"
            >
              <Volume2 className="h-4 w-4 text-[#0071E3]" aria-hidden="true" />
              <span>ฟังจุดประสงค์</span>
            </button>
          </div>

          <div className="mt-6 space-y-3.5">
            {LEARNING_OBJECTIVES_KPA.items.map((item) => (
              <div
                key={item.code}
                className="rounded-2xl border border-black/[0.06] bg-[#FAFAFC] p-4 sm:p-5"
              >
                <div className="flex items-start gap-3.5">
                  <span className="font-display flex h-9 w-9 items-center justify-center rounded-xl bg-[#0071E3] text-sm font-bold text-white shrink-0">
                    {item.code}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-[#1D1D1F]">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#3A3A3C] sm:text-base">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-end">
            <button
              type="button"
              onClick={handleStartActivity1}
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#0071E3] px-8 py-3.5 text-base font-semibold text-white transition-all duration-150 hover:bg-[#0077ED] active:scale-[0.98] sm:w-auto"
            >
              <span>ถัดไป · เข้าสู่หน้าบทเรียน</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      )}
    </section>
  );
}
