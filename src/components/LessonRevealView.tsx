import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  Check,
  Landmark,
  PlayCircle,
  Square,
  Volume2,
} from 'lucide-react';
import {
  BANK_INSTITUTIONS,
  HIDDEN_AUDIO_PROMPTS,
  NON_BANK_MEDIA,
} from '../data/lessonData';
import { playTapSound } from '../utils/soundEffects';
import { speakText, stopSpeech } from '../utils/speech';
import { SmartImage } from './SmartImage';

interface LessonRevealViewProps {
  onCompleteActivity1: () => void;
}

export function LessonRevealView({ onCompleteActivity1 }: LessonRevealViewProps) {
  const [revealStage, setRevealStage] = useState<1 | 2 | 3 | 4>(1);
  const [activeBankId, setActiveBankId] = useState<string>(BANK_INSTITUTIONS[0].id);
  const [visitedBankIds, setVisitedBankIds] = useState<string[]>([BANK_INSTITUTIONS[0].id]);
  const [speakingBankId, setSpeakingBankId] = useState<string | null>(null);
  const [youtubeAutoplayUnlocked, setYoutubeAutoplayUnlocked] = useState(false);

  const stage2Ref = useRef<HTMLDivElement | null>(null);
  const stage3Ref = useRef<HTMLDivElement | null>(null);
  const stage4Ref = useRef<HTMLDivElement | null>(null);

  const activeBank =
    BANK_INSTITUTIONS.find((item) => item.id === activeBankId) || BANK_INSTITUTIONS[0];

  // Auto-read prompt on each stage reveal
  useEffect(() => {
    if (revealStage === 1) {
      speakText(HIDDEN_AUDIO_PROMPTS.introTwoGroups);
    } else if (revealStage === 2) {
      speakText(HIDDEN_AUDIO_PROMPTS.bankGroupIntro);
      setTimeout(() => {
        stage2Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    } else if (revealStage === 3) {
      speakText(HIDDEN_AUDIO_PROMPTS.nonBankGroupIntro);
      setTimeout(() => {
        stage3Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    } else if (revealStage === 4) {
      stopSpeech();
      setTimeout(() => {
        stage4Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }

    return () => {
      stopSpeech();
    };
  }, [revealStage]);

  const handleSelectBankTab = (id: string) => {
    playTapSound();
    stopSpeech();
    setSpeakingBankId(null);
    setActiveBankId(id);
    if (!visitedBankIds.includes(id)) {
      setVisitedBankIds((prev) => [...prev, id]);
    }
  };

  const handleToggleBankAudio = (id: string, script: string) => {
    if (speakingBankId === id) {
      stopSpeech();
      setSpeakingBankId(null);
      return;
    }
    setSpeakingBankId(id);
    speakText(script, {
      onEnd: () => {
        setSpeakingBankId((current) => (current === id ? null : current));
      },
    });
  };

  const handleAdvanceToStage2 = () => {
    playTapSound();
    stopSpeech();
    setRevealStage(2);
  };

  const handleAdvanceToStage3 = () => {
    playTapSound();
    stopSpeech();
    setSpeakingBankId(null);
    setRevealStage(3);
  };

  const handleAdvanceToStage4 = () => {
    playTapSound();
    stopSpeech();
    // User gesture unlocks YouTube autoplay
    setYoutubeAutoplayUnlocked(true);
    setRevealStage(4);
  };

  const handleFinishLesson = () => {
    playTapSound();
    stopSpeech();
    onCompleteActivity1();
  };

  return (
    <section className="mx-auto max-w-4xl space-y-8">
      {/* Stage 1: Intro 2 Major Groups */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: revealStage > 1 ? 0.78 : 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl border border-black/[0.08] bg-white p-6 sm:p-10"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-medium text-[#6E6E73]">
            กิจกรรมที่ 1 · รู้จักสถาบันการเงินที่สำคัญในประเทศไทย
          </p>
          <button
            type="button"
            onClick={() => speakText(HIDDEN_AUDIO_PROMPTS.introTwoGroups)}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2 text-xs font-medium text-[#1D1D1F] hover:bg-[#EAEAEF]"
          >
            <Volume2 className="h-4 w-4 text-[#0071E3]" aria-hidden="true" />
            <span>ฟังเสียงแนะนำ</span>
          </button>
        </div>

        <h1 className="mt-3 text-2xl font-bold leading-tight text-[#1D1D1F] text-balance sm:text-4xl">
          สถาบันการเงินที่สำคัญในประเทศไทยที่ควรรู้จัก
        </h1>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-[#F8FAFF] p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0071E3]/12 text-[#0071E3]">
              <Landmark className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-xl font-bold leading-snug text-[#1D1D1F] sm:text-2xl">
              สถาบันการเงินประเภทธนาคาร
            </h2>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-[#FAFAFC] p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#5E5CE6]/12 text-[#5E5CE6]">
              <Building2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-xl font-bold leading-snug text-[#1D1D1F] sm:text-2xl">
              สถาบันการเงินประเภทมิใช่ธนาคาร
            </h2>
          </div>
        </div>

        {revealStage === 1 && (
          <div className="mt-8 flex justify-end">
            <button
              type="button"
              onClick={handleAdvanceToStage2}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#0071E3] px-7 py-3 text-base font-semibold text-white transition-all hover:bg-[#0077ED] active:scale-[0.98] sm:w-auto"
            >
              <span>ถัดไป</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </motion.div>

      {/* Stage 2: Banking Institutions + 6 Tabs (Zoomable Image + Listen Button ONLY, zero narration text displayed) */}
      {revealStage >= 2 && (
        <motion.div
          ref={stage2Ref}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: revealStage > 2 ? 0.85 : 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="scroll-mt-24 space-y-5"
        >
          <div className="rounded-3xl border border-black/[0.08] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium text-[#6E6E73]">
                กลุ่มที่ 1 · กดเลือกดูภาพและฟังคำอธิบายครบทั้ง 6 สถาบันการเงิน
              </p>
              <button
                type="button"
                onClick={() => speakText(HIDDEN_AUDIO_PROMPTS.bankGroupIntro)}
                className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2 text-xs font-medium text-[#1D1D1F] hover:bg-[#EAEAEF]"
              >
                <Volume2 className="h-4 w-4 text-[#0071E3]" aria-hidden="true" />
                <span>ฟังคำแนะนำ</span>
              </button>
            </div>

            <h2 className="mt-2 text-2xl font-bold text-[#1D1D1F] text-balance sm:text-3xl">
              กลุ่มสถาบันการเงินประเภทธนาคาร
            </h2>

            {/* 6 Interactive Tabs */}
            <div
              role="tablist"
              aria-label="สถาบันการเงินประเภทธนาคาร 6 แห่ง"
              className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
            >
              {BANK_INSTITUTIONS.map((bank) => {
                const isActive = bank.id === activeBank.id;
                const isVisited = visitedBankIds.includes(bank.id);
                return (
                  <button
                    key={bank.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => handleSelectBankTab(bank.id)}
                    className={`flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                      isActive
                        ? 'border-[#0071E3] bg-[#0071E3] text-white shadow-sm'
                        : 'border-black/[0.08] bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#EAEAEF]'
                    }`}
                  >
                    {isVisited && !isActive && (
                      <Check className="h-3.5 w-3.5 text-[#1D7F37] shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate">{bank.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Panel Content: Clean Title + Zoomable Image + Listen Button (NO reading script text shown) */}
            <div
              role="tabpanel"
              className="mt-6 rounded-2xl border border-black/[0.07] bg-[#FAFAFC] p-5 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
                <div>
                  <p className="text-xs font-medium text-[#0071E3]">
                    {activeBank.englishName}
                  </p>
                  <h3 className="mt-0.5 text-xl font-bold text-[#1D1D1F] sm:text-2xl">
                    {activeBank.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleToggleBankAudio(activeBank.id, activeBank.narrationScript)
                  }
                  className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-all active:scale-[0.98] sm:w-auto ${
                    speakingBankId === activeBank.id
                      ? 'bg-[#1D1D1F] text-white'
                      : 'bg-[#0071E3] text-white hover:bg-[#0077ED]'
                  }`}
                >
                  {speakingBankId === activeBank.id ? (
                    <>
                      <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                      <span>หยุดฟังคำอธิบาย</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      <span>ฟังคำอธิบาย</span>
                    </>
                  )}
                </button>
              </div>

              <SmartImage
                key={activeBank.id}
                primaryUrl={activeBank.imageUrl}
                driveFileId={activeBank.driveFileId}
                alt={activeBank.title}
                title={activeBank.title}
                subtitle={activeBank.englishName}
                zoomable={true}
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium text-[#6E6E73] tabular-nums">
                เปิดศึกษาแล้ว {visitedBankIds.length} / {BANK_INSTITUTIONS.length} สถาบัน
              </p>

              {revealStage === 2 && (
                <button
                  type="button"
                  onClick={handleAdvanceToStage3}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#0071E3] px-7 py-3 text-base font-semibold text-white transition-all hover:bg-[#0077ED] active:scale-[0.98] sm:w-auto"
                >
                  <span>ถัดไป</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Stage 3: Non-Banking Group Intro Card */}
      {revealStage >= 3 && (
        <motion.div
          ref={stage3Ref}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: revealStage > 3 ? 0.8 : 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="scroll-mt-24 rounded-3xl border border-black/[0.08] bg-white p-6 sm:p-10"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium text-[#6E6E73]">
              กลุ่มที่ 2 · สถาบันการเงินที่ไม่ใช่ธนาคาร
            </p>
            <button
              type="button"
              onClick={() => speakText(HIDDEN_AUDIO_PROMPTS.nonBankGroupIntro)}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2 text-xs font-medium text-[#1D1D1F] hover:bg-[#EAEAEF]"
            >
              <Volume2 className="h-4 w-4 text-[#0071E3]" aria-hidden="true" />
              <span>ฟังคำแนะนำ</span>
            </button>
          </div>

          <h2 className="mt-2 text-2xl font-bold text-[#1D1D1F] text-balance sm:text-3xl">
            กลุ่มสถาบันการเงินประเภทมิใช่ธนาคาร
          </h2>

          {revealStage === 3 && (
            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={handleAdvanceToStage4}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#0071E3] px-7 py-3 text-base font-semibold text-white transition-all hover:bg-[#0077ED] active:scale-[0.98] sm:w-auto"
              >
                <PlayCircle className="h-5 w-5" aria-hidden="true" />
                <span>ถัดไป</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </motion.div>
      )}

      {/* Stage 4: YouTube Autoplay (Top) + Zoomable Illustration FNI_07 (Bottom) ONLY */}
      {revealStage >= 4 && (
        <motion.div
          ref={stage4Ref}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="scroll-mt-24 space-y-6 rounded-3xl border border-black/[0.08] bg-white p-6 sm:p-10"
        >
          <div>
            <p className="text-xs font-medium text-[#6E6E73]">
              ศึกษาจากวิดีโอและภาพประกอบ · กดที่ภาพเพื่อขยายดูรายละเอียดเต็มจอได้
            </p>
            <h3 className="mt-1 text-xl font-bold text-[#1D1D1F] sm:text-2xl">
              {NON_BANK_MEDIA.title}
            </h3>
          </div>

          {/* YouTube Video on TOP */}
          <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-black">
            <div className="relative aspect-video w-full">
              <iframe
                src={`https://www.youtube.com/embed/${NON_BANK_MEDIA.youtubeId}?autoplay=${
                  youtubeAutoplayUnlocked ? 1 : 0
                }&rel=0&playsinline=1`}
                title={NON_BANK_MEDIA.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              />
            </div>
          </div>

          {/* Zoomable Illustration Image BELOW YouTube */}
          <SmartImage
            primaryUrl={NON_BANK_MEDIA.imageUrl}
            driveFileId={NON_BANK_MEDIA.driveFileId}
            alt="ภาพประกอบสถาบันการเงินประเภทมิใช่ธนาคาร"
            title="สถาบันการเงินประเภทมิใช่ธนาคาร"
            subtitle="กดที่ภาพเพื่อขยายเต็มจอและซูมดูรายละเอียด"
            zoomable={true}
          />

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={handleFinishLesson}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#0071E3] px-8 py-3.5 text-base font-semibold text-white transition-all hover:bg-[#0077ED] active:scale-[0.98] sm:w-auto"
            >
              <span>ถัดไป · เข้าสู่กิจกรรมตอบคำถาม</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      )}
    </section>
  );
}
