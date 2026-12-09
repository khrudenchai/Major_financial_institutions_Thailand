import { useEffect } from 'react';
import { motion } from 'motion/react';
import { Award, Camera, RotateCcw, CheckCircle2 } from 'lucide-react';
import { COURSE_TITLE, StudentInfo } from '../data/lessonData';
import { playCorrectSound, playTapSound } from '../utils/soundEffects';
import { ExamResultData } from './ExamView';

interface SummaryCardViewProps {
  student: StudentInfo;
  result: ExamResultData;
  onTriggerConfetti: () => void;
  onReStudy: () => void;
}

export function SummaryCardView({
  student,
  result,
  onTriggerConfetti,
  onReStudy,
}: SummaryCardViewProps) {
  useEffect(() => {
    if (result.score >= Math.ceil(result.total * 0.5)) {
      playCorrectSound();
      onTriggerConfetti();
    }
  }, [result.score, result.total, onTriggerConfetti]);

  const passed = result.score >= Math.ceil(result.total * 0.6);

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      {/* Main Screenshot-Ready Score Summary Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-3xl border border-black/[0.1] bg-white shadow-sm"
      >
        {/* Top Clean Header Strip */}
        <div className="border-b border-black/[0.06] bg-[#FAFAFC] px-6 py-5 sm:px-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0071E3]/10 text-[#0071E3]">
                <Award className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#6E6E73]">
                  การ์ดสรุปคะแนนผลการเรียนรู้
                </p>
                <h1 className="text-lg font-bold text-[#1D1D1F] sm:text-xl">
                  สถาบันการเงินที่สำคัญในประเทศไทย
                </h1>
              </div>
            </div>

            <span className="font-mono-num text-xs font-medium text-[#6E6E73]">
              {result.completedAt}
            </span>
          </div>
        </div>

        {/* Card Body */}
        <div className="space-y-6 p-6 sm:p-8">
          {/* Subject / Topic */}
          <div className="rounded-2xl border border-black/[0.06] bg-[#F5F5F7]/70 px-4 py-3.5">
            <p className="text-xs font-medium text-[#6E6E73]">รายวิชาและเรื่องที่เรียน</p>
            <p className="mt-1 text-sm font-semibold leading-relaxed text-[#1D1D1F] sm:text-base">
              {COURSE_TITLE}
            </p>
          </div>

          {/* Student Information Grid */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-black/[0.06] bg-[#FAFAFC] p-4 sm:col-span-2">
              <p className="text-xs font-medium text-[#6E6E73]">ชื่อ - นามสกุล</p>
              <p className="mt-1 text-base font-bold text-[#1D1D1F] sm:text-lg">
                {student.fullName}
              </p>
            </div>
            <div className="rounded-2xl border border-black/[0.06] bg-[#FAFAFC] p-4">
              <p className="text-xs font-medium text-[#6E6E73]">ชั้น / เลขที่</p>
              <p className="mt-1 text-base font-bold text-[#1D1D1F] tabular-nums sm:text-lg">
                {student.classroom} · เลขที่ {student.studentNumber}
              </p>
            </div>
          </div>

          {/* Total Score Showcase */}
          <div className="rounded-2xl border border-[#0071E3]/20 bg-[#F4F8FF] p-6 text-center">
            <p className="text-sm font-medium text-[#6E6E73]">คะแนนแบบทดสอบเก็บคะแนน</p>
            <p className="font-mono-num mt-1.5 text-5xl font-bold tracking-tight text-[#0071E3]">
              {result.score}{' '}
              <span className="text-2xl font-semibold text-[#6E6E73]">
                / {result.total} คะแนน
              </span>
            </p>
            <p className="mt-2.5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D1D1F]">
              <CheckCircle2
                className={`h-4 w-4 ${passed ? 'text-[#1D7F37]' : 'text-[#0071E3]'}`}
                aria-hidden="true"
              />
              <span>
                {passed
                  ? 'ผ่านเกณฑ์การประเมินผลเรียบร้อยแล้ว'
                  : 'บันทึกผลคะแนนเรียบร้อยแล้ว สามารถเรียนซ้ำเพื่อทบทวนและทำแบบทดสอบใหม่ได้'}
              </span>
            </p>
          </div>

          {/* KPA Breakdown */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            {(
              [
                { key: 'K', label: 'ความรู้ (K)' },
                { key: 'P', label: 'ทักษะ (P)' },
                { key: 'A', label: 'เจตคติ (A)' },
              ] as const
            ).map(({ key, label }) => {
              const item = result.kpaBreakdown[key];
              return (
                <div
                  key={key}
                  className="rounded-xl border border-black/[0.06] bg-[#FAFAFC] p-3"
                >
                  <p className="text-xs font-medium text-[#6E6E73]">{label}</p>
                  <p className="font-mono-num mt-1 text-base font-bold text-[#1D1D1F] sm:text-lg">
                    {item.correct}/{item.total}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Screenshot Instruction for D-Classroom */}
          <div className="flex items-start gap-3 rounded-2xl border border-[#FF9F0A]/30 bg-[#FF9F0A]/[0.08] p-4">
            <Camera className="mt-0.5 h-5 w-5 text-[#B25E00] shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-[#1D1D1F]">
                คำแนะนำการส่งงาน
              </p>
              <p className="mt-0.5 text-sm leading-relaxed text-[#3A3A3C]">
                ให้นักเรียนถ่ายภาพหน้าจอ “การ์ดสรุปคะแนน” นี้ เพื่อนำไปส่งครูผู้สอนในระบบ{' '}
                <span className="font-semibold text-[#1D1D1F]">D-Classroom</span>
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ONLY Re-Study Button (Strictly NO "Retake Quiz" shortcut button) */}
      <div className="flex flex-col items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => {
            playTapSound();
            onReStudy();
          }}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#1D1D1F] px-8 py-3.5 text-base font-semibold text-white transition-all hover:bg-[#323236] active:scale-[0.98] sm:w-auto"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>เรียนซ้ำอีกรอบ</span>
        </button>
        <p className="text-center text-xs text-[#6E6E73]">
          หากต้องการทำแบบทดสอบใหม่อีกครั้ง จะต้องกด “เรียนซ้ำอีกรอบ” เพื่อทบทวนบทเรียนให้ครบทุกขั้นตอนก่อน
        </p>
      </div>
    </section>
  );
}
