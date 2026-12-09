import { useCallback, useState } from 'react';
import { ConfettiBurst } from './components/ConfettiBurst';
import { ExamResultData, ExamView } from './components/ExamView';
import { FlashCardView } from './components/FlashCardView';
import { LessonRevealView } from './components/LessonRevealView';
import { PracticeQuizView } from './components/PracticeQuizView';
import { RegistrationView } from './components/RegistrationView';
import { SummaryCardView } from './components/SummaryCardView';
import { TopBar } from './components/TopBar';
import { WelcomeRevealView } from './components/WelcomeRevealView';
import { StudentInfo } from './data/lessonData';
import { setSoundMuted, unlockAudioContext } from './utils/soundEffects';
import { stopSpeech, unlockWebSpeech } from './utils/speech';

type AppStage =
  | 'register'
  | 'flashcard'
  | 'welcome'
  | 'lesson'
  | 'practice'
  | 'exam'
  | 'summary';

const STAGE_LABELS: Record<AppStage, string> = {
  register: 'หน้าลงทะเบียนเข้าเรียน',
  flashcard: 'FlashCard · ทบทวนเนื้อหา',
  welcome: 'หน้าต้อนรับ & จุดประสงค์การเรียนรู้',
  lesson: 'กิจกรรม 1 · รู้จักสถาบันการเงิน',
  practice: 'กิจกรรม 2 · ทบทวนและฝึกตอบคำถาม',
  exam: 'กิจกรรม 3 · แบบทดสอบเก็บคะแนน',
  summary: 'สรุปผลคะแนนการเรียนรู้',
};

export default function App() {
  const [stage, setStage] = useState<AppStage>('register');
  const [student, setStudent] = useState<StudentInfo>({
    fullName: '',
    classroom: '',
    studentNumber: '',
  });
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [confettiKey, setConfettiKey] = useState(0);
  const [examResult, setExamResult] = useState<ExamResultData | null>(null);
  const [lessonCycleKey, setLessonCycleKey] = useState(0);

  const triggerConfetti = useCallback(() => {
    setConfettiKey((prev) => prev + 1);
  }, []);

  const handleToggleSound = useCallback(() => {
    void unlockAudioContext();
    setSoundEnabled((prev) => {
      const next = !prev;
      setSoundMuted(!next);
      if (!next) {
        stopSpeech();
      }
      return next;
    });
  }, []);

  const handleStartLesson = (info: StudentInfo) => {
    // Unlock both Web Audio API and Web Speech API on the user's "เริ่มเรียน" click
    void unlockAudioContext();
    unlockWebSpeech();
    setStudent(info);
    setStage('welcome');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenFlashCards = () => {
    void unlockAudioContext();
    unlockWebSpeech();
    setStage('flashcard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnterLesson = () => {
    setStage('lesson');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteActivity1 = () => {
    setStage('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteActivity2 = () => {
    setStage('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishExam = (result: ExamResultData) => {
    setExamResult(result);
    setStage('summary');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Re-study resets the learning cycle from Activity 1 (student must complete Activity 1 & 2 again before unlocking Exam)
  const handleReStudy = () => {
    stopSpeech();
    setExamResult(null);
    setLessonCycleKey((prev) => prev + 1);
    setStage('lesson');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
      <TopBar
        stageLabel={STAGE_LABELS[stage]}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
      />

      <ConfettiBurst triggerKey={confettiKey} />

      <main className="safe-main-pad mx-auto max-w-5xl px-4 sm:px-6">
        {stage === 'register' && (
          <RegistrationView
            initialStudent={student}
            onStartLesson={handleStartLesson}
            onOpenFlashCards={handleOpenFlashCards}
          />
        )}

        {stage === 'flashcard' && (
          <FlashCardView
            onBackHome={() => setStage('register')}
            onTriggerConfetti={triggerConfetti}
          />
        )}

        {stage === 'welcome' && (
          <WelcomeRevealView
            key={`welcome-${lessonCycleKey}`}
            student={student}
            onEnterLesson={handleEnterLesson}
          />
        )}

        {stage === 'lesson' && (
          <LessonRevealView
            key={`lesson-${lessonCycleKey}`}
            onCompleteActivity1={handleCompleteActivity1}
          />
        )}

        {stage === 'practice' && (
          <PracticeQuizView
            key={`practice-${lessonCycleKey}`}
            onTriggerConfetti={triggerConfetti}
            onCompleteActivity2={handleCompleteActivity2}
          />
        )}

        {stage === 'exam' && (
          <ExamView
            key={`exam-${lessonCycleKey}`}
            onFinishExam={handleFinishExam}
          />
        )}

        {stage === 'summary' && examResult && (
          <SummaryCardView
            student={student}
            result={examResult}
            onTriggerConfetti={triggerConfetti}
            onReStudy={handleReStudy}
          />
        )}
      </main>
    </div>
  );
}
