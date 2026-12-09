import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { FLASHCARDS } from '../data/lessonData';
import { playCorrectSound, playTapSound } from '../utils/soundEffects';
import { speakText, stopSpeech } from '../utils/speech';

interface FlashCardViewProps {
  onBackHome: () => void;
  onTriggerConfetti: () => void;
}

export function FlashCardView({ onBackHome, onTriggerConfetti }: FlashCardViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);

  const card = FLASHCARDS[currentIndex];
  const isMastered = masteredIds.includes(card.id);

  const handleFlip = () => {
    playTapSound();
    stopSpeech();
    setIsFlipped((prev) => !prev);
  };

  const handlePrev = () => {
    playTapSound();
    stopSpeech();
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev === 0 ? FLASHCARDS.length - 1 : prev - 1));
  };

  const handleNext = () => {
    playTapSound();
    stopSpeech();
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev === FLASHCARDS.length - 1 ? 0 : prev + 1));
  };

  const handleMarkMastered = () => {
    stopSpeech();
    if (!isMastered) {
      const updated = [...masteredIds, card.id];
      setMasteredIds(updated);
      playCorrectSound();
      if (updated.length === FLASHCARDS.length) {
        onTriggerConfetti();
      }
    } else {
      playTapSound();
    }

    // Advance to next card smoothly
    setTimeout(() => {
      setIsFlipped(false);
      setCurrentIndex((prev) => (prev === FLASHCARDS.length - 1 ? 0 : prev + 1));
    }, 180);
  };

  const handleListenCard = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isFlipped) {
      speakText(`${card.frontTitle} ${card.frontHint}`);
    } else {
      speakText(`${card.frontTitle} ${card.backSummary} ${card.backBullets.join(' ')}`);
    }
  };

  const handleResetProgress = () => {
    playTapSound();
    stopSpeech();
    setMasteredIds([]);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  return (
    <section className="mx-auto max-w-3xl space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopSpeech();
            onBackHome();
          }}
          className="flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#1D1D1F] transition-colors hover:bg-black/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>กลับหน้าแรก</span>
        </button>

        <div className="flex items-center gap-3 text-xs font-medium text-[#6E6E73] sm:text-sm">
          <span className="tabular-nums">
            การ์ดที่ {currentIndex + 1} / {FLASHCARDS.length}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums text-[#1D1D1F]">
            จำได้แล้ว {masteredIds.length} / {FLASHCARDS.length} ใบ
          </span>
        </div>
      </div>

      {/* Progress Hairline */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/[0.07]">
        <div
          className="h-full rounded-full bg-[#34C759] transition-all duration-300"
          style={{ width: `${(masteredIds.length / FLASHCARDS.length) * 100}%` }}
        />
      </div>

      {/* 3D Flip Card */}
      <div className="perspective-1200">
        <div
          role="button"
          tabIndex={0}
          onClick={handleFlip}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleFlip();
            }
          }}
          aria-label="กดเพื่อพลิกดูเนื้อหาด้านหน้าและด้านหลัง"
          className={`relative min-h-[340px] w-full cursor-pointer transition-transform duration-500 transform-style-3d sm:min-h-[370px] ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Front Face */}
          <div className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-black/[0.08] bg-white p-6 backface-hidden sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[#6E6E73]">
                <span>{card.category}</span>
                <span aria-hidden="true">·</span>
                <span>ด้านหน้า</span>
                {isMastered && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#1D7F37] font-semibold">เข้าใจแล้ว</span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={handleListenCard}
                aria-label="ฟังเสียงอ่านด้านหน้า"
                className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2 text-xs font-medium text-[#1D1D1F] transition-colors hover:bg-[#EAEAEF]"
              >
                <Volume2 className="h-4 w-4 text-[#0071E3]" aria-hidden="true" />
                <span>ฟังเสียง</span>
              </button>
            </div>

            <div className="my-auto py-6 text-center">
              <h2 className="text-2xl font-bold leading-snug text-[#1D1D1F] text-balance sm:text-3xl">
                {card.frontTitle}
              </h2>
              <p className="mt-3 text-sm text-[#6E6E73] sm:text-base">{card.frontHint}</p>
            </div>

            <p className="text-center text-xs font-medium text-[#0071E3]">
              แตะที่การ์ดเพื่อพลิกดูคำอธิบาย
            </p>
          </div>

          {/* Back Face */}
          <div className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-[#0071E3]/25 bg-[#F8FAFF] p-6 backface-hidden rotate-y-180 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[#0071E3]">
                <span>{card.frontTitle}</span>
                <span aria-hidden="true">·</span>
                <span>ด้านหลัง</span>
              </div>

              <button
                type="button"
                onClick={handleListenCard}
                aria-label="ฟังเสียงอ่านด้านหลัง"
                className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#0071E3]/20 bg-white px-3.5 py-2 text-xs font-medium text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
              >
                <Volume2 className="h-4 w-4 text-[#0071E3]" aria-hidden="true" />
                <span>ฟังคำอธิบาย</span>
              </button>
            </div>

            <div className="my-auto space-y-4 py-4">
              <p className="text-base font-semibold leading-relaxed text-[#1D1D1F] sm:text-lg">
                {card.backSummary}
              </p>
              <ul className="space-y-2 text-sm leading-relaxed text-[#3A3A3C] sm:text-base">
                {card.backBullets.map((bullet, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#0071E3] shrink-0" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-center text-xs font-medium text-[#6E6E73]">
              แตะที่การ์ดเพื่อพลิกกลับด้านหน้า
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <button
          type="button"
          onClick={handlePrev}
          className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-black/[0.1] bg-white px-4 py-3 text-sm font-semibold text-[#1D1D1F] transition-all hover:bg-[#FAFAFC] active:scale-[0.98]"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>ก่อนหน้า</span>
        </button>

        <button
          type="button"
          onClick={handleMarkMastered}
          className="col-span-2 flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#34C759] px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-[#2EB850] active:scale-[0.98] sm:col-span-2"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>{isMastered ? 'เข้าใจแล้ว (ไปใบถัดไป)' : 'จำได้แล้ว / เข้าใจแล้ว'}</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-black/[0.1] bg-white px-4 py-3 text-sm font-semibold text-[#1D1D1F] transition-all hover:bg-[#FAFAFC] active:scale-[0.98]"
        >
          <span>ถัดไป</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {masteredIds.length > 0 && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={handleResetProgress}
            className="flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>เริ่มทบทวน FlashCard ใหม่ทั้งหมด</span>
          </button>
        </div>
      )}
    </section>
  );
}
