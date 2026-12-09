import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import {
  BANK_INSTITUTIONS,
  NON_BANK_INSTITUTIONS,
} from '../data/lessonData';

interface ContentHingePanelProps {
  defaultOpen?: boolean;
}

export function ContentHingePanel({ defaultOpen = false }: ContentHingePanelProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [activeGroup, setActiveGroup] = useState<'bank' | 'nonbank'>('bank');

  return (
    <div className="rounded-2xl border border-black/[0.08] bg-white">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex min-h-[48px] w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-black/[0.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3]"
      >
        <span className="flex items-center gap-2.5 text-sm font-semibold text-[#1D1D1F] sm:text-base">
          <BookOpen className="h-4 w-4 text-[#0071E3] shrink-0" aria-hidden="true" />
          <span>บานพับ “เนื้อหา” · สรุปสาระสำคัญเพื่อทบทวน</span>
        </span>
        <span className="flex items-center gap-1.5 text-xs font-medium text-[#0071E3] whitespace-nowrap shrink-0">
          <span>{isOpen ? 'พับเก็บ' : 'เปิดดูเนื้อหา'}</span>
          {isOpen ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </span>
      </button>

      {isOpen && (
        <div className="border-t border-black/[0.06] px-5 pb-5 pt-4">
          <div className="mb-4 flex gap-1.5 rounded-xl bg-[#F5F5F7] p-1">
            <button
              type="button"
              onClick={() => setActiveGroup('bank')}
              className={`min-h-[40px] flex-1 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm ${
                activeGroup === 'bank'
                  ? 'bg-white text-[#1D1D1F] shadow-sm'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F]'
              }`}
            >
              ประเภทธนาคาร (6)
            </button>
            <button
              type="button"
              onClick={() => setActiveGroup('nonbank')}
              className={`min-h-[40px] flex-1 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm ${
                activeGroup === 'nonbank'
                  ? 'bg-white text-[#1D1D1F] shadow-sm'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F]'
              }`}
            >
              มิใช่ธนาคาร (8)
            </button>
          </div>

          {activeGroup === 'bank' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {BANK_INSTITUTIONS.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-black/[0.06] bg-[#FAFAFC] p-3.5"
                >
                  <p className="text-sm font-semibold text-[#1D1D1F]">{item.title}</p>
                  <p className="mt-0.5 text-xs text-[#6E6E73]">{item.accentTag}</p>
                  <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[#3A3A3C]">
                    {item.keyPoints.slice(0, 2).map((pt, i) => (
                      <li key={i}>• {pt}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {activeGroup === 'nonbank' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {NON_BANK_INSTITUTIONS.map((item) => (
                <div
                  key={item.name}
                  className="rounded-xl border border-black/[0.06] bg-[#FAFAFC] p-3.5"
                >
                  <p className="text-sm font-semibold text-[#1D1D1F]">{item.name}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#3A3A3C]">{item.summary}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
