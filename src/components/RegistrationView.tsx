import { FormEvent, useState } from 'react';
import { ArrowRight, Layers, Landmark } from 'lucide-react';
import { COURSE_TITLE, StudentInfo } from '../data/lessonData';

interface RegistrationViewProps {
  initialStudent: StudentInfo;
  onStartLesson: (info: StudentInfo) => void;
  onOpenFlashCards: () => void;
}

export function RegistrationView({
  initialStudent,
  onStartLesson,
  onOpenFlashCards,
}: RegistrationViewProps) {
  const [fullName, setFullName] = useState(initialStudent.fullName);
  const [classroom, setClassroom] = useState(initialStudent.classroom);
  const [studentNumber, setStudentNumber] = useState(initialStudent.studentNumber);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedClass = classroom.trim();
    const trimmedNum = studentNumber.trim();

    if (!trimmedName || !trimmedClass || !trimmedNum) {
      setErrorMsg('กรุณากรอกชื่อ - นามสกุล ชั้น และเลขที่ให้ครบถ้วนก่อนเริ่มเรียน');
      return;
    }

    setErrorMsg('');
    onStartLesson({
      fullName: trimmedName,
      classroom: trimmedClass,
      studentNumber: trimmedNum,
    });
  };

  return (
    <section className="mx-auto max-w-4xl">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Left / Top Course Presentation */}
        <div className="flex flex-col justify-between rounded-3xl border border-black/[0.07] bg-white p-6 sm:p-8 lg:col-span-6">
          <div>
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0071E3]/10 text-[#0071E3]">
              <Landmark className="h-6 w-6" aria-hidden="true" />
            </div>

            <p className="text-xs font-medium text-[#6E6E73]">
              บทเรียนออนไลน์รูปแบบ Inline Checkpoint
            </p>

            <h1 className="mt-2.5 text-xl font-bold leading-snug text-[#1D1D1F] text-balance sm:text-2xl">
              {COURSE_TITLE}
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-[#424245] sm:text-base">
              เรียนรู้ความสำคัญและบทบาทของสถาบันการเงินประเภทธนาคารและมิใช่ธนาคารในประเทศไทย
              พร้อมเสียงบรรยายอัตโนมัติ กิจกรรมฝึกคิด และแบบทดสอบวัดความเข้าใจ
            </p>
          </div>

          <div className="mt-8 border-t border-black/[0.06] pt-5">
            <p className="text-xs font-medium text-[#6E6E73]">
              ทบทวนคำศัพท์และสาระสำคัญล่วงหน้า
            </p>
            <button
              type="button"
              onClick={onOpenFlashCards}
              className="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-5 py-3 text-sm font-semibold text-[#1D1D1F] transition-all duration-150 hover:bg-[#EAEAEF] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3]"
            >
              <Layers className="h-4 w-4 text-[#0071E3]" aria-hidden="true" />
              <span>FlashCard - ทบทวนเนื้อหา</span>
            </button>
          </div>
        </div>

        {/* Right / Bottom Student Registration Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col justify-between rounded-3xl border border-black/[0.07] bg-white p-6 sm:p-8 lg:col-span-6"
        >
          <div>
            <h2 className="text-lg font-bold text-[#1D1D1F] sm:text-xl">
              ลงทะเบียนเข้าเรียน
            </h2>
            <p className="mt-1 text-sm text-[#6E6E73]">
              ข้อมูลของผู้เรียนจะนำไปแสดงบนการ์ดสรุปคะแนนเมื่อจบการเรียน
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="student-fullname"
                  className="block text-sm font-medium text-[#1D1D1F]"
                >
                  ชื่อ - นามสกุล
                </label>
                <input
                  id="student-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="เช่น เด็กหญิงรักเรียน ใจดี"
                  autoComplete="name"
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-black/[0.12] bg-[#FAFAFC] px-4 py-2.5 text-base text-[#1D1D1F] placeholder:text-[#86868B] transition-colors focus:border-[#0071E3] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="student-class"
                    className="block text-sm font-medium text-[#1D1D1F]"
                  >
                    ชั้น
                  </label>
                  <input
                    id="student-class"
                    type="text"
                    value={classroom}
                    onChange={(e) => {
                      setClassroom(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="เช่น ม.1/1"
                    className="mt-1.5 min-h-[48px] w-full rounded-xl border border-black/[0.12] bg-[#FAFAFC] px-4 py-2.5 text-base text-[#1D1D1F] placeholder:text-[#86868B] transition-colors focus:border-[#0071E3] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="student-number"
                    className="block text-sm font-medium text-[#1D1D1F]"
                  >
                    เลขที่
                  </label>
                  <input
                    id="student-number"
                    type="text"
                    inputMode="numeric"
                    value={studentNumber}
                    onChange={(e) => {
                      setStudentNumber(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="เช่น 12"
                    className="mt-1.5 min-h-[48px] w-full rounded-xl border border-black/[0.12] bg-[#FAFAFC] px-4 py-2.5 text-base text-[#1D1D1F] placeholder:text-[#86868B] tabular-nums transition-colors focus:border-[#0071E3] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-[#FF3B30]/25 bg-[#FF3B30]/[0.06] px-4 py-2.5 text-sm font-medium text-[#D70015]"
              >
                {errorMsg}
              </p>
            )}
          </div>

          <div className="mt-7">
            <button
              type="submit"
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#0071E3] px-6 py-3.5 text-base font-semibold text-white transition-all duration-150 hover:bg-[#0077ED] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3]"
            >
              <span>เริ่มเรียน</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
            <p className="mt-2.5 text-center text-xs text-[#86868B]">
              การกดปุ่ม “เริ่มเรียน” จะเปิดใช้งานเสียงบรรยายอัตโนมัติของบทเรียน
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
