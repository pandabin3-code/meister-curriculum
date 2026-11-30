import React from 'react';
import { Sparkles, Play, Download, Layers } from 'lucide-react';
import { ROLE_MODES } from '../data/curriculumData';

export default function Navbar({ roleMode }) {
  const activeRole = ROLE_MODES[roleMode];

  return (
    <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-xl border-b border-[#E5E8EB]/80 no-print">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-[12px] bg-[#3182F6] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform shrink-0">
            <Layers className="w-5 h-5" strokeWidth={2.2} />
          </div>
          <div className="flex flex-col whitespace-nowrap">
            <span className="text-[16px] font-bold tracking-tight text-[#191F28] leading-tight">
              마이스터 교육과정 랩
            </span>
            <span className="text-[11px] font-medium text-[#6B7684] leading-tight">
              2022 개정 총론 · {activeRole.shortLabel}
            </span>
          </div>
        </a>

        <nav className="hidden lg:flex items-center gap-1 text-[14px] font-medium text-[#4E5968] whitespace-nowrap">
          <a href="#video" className="px-3 py-2 rounded-xl hover:bg-[#F2F4F6] hover:text-[#191F28] transition-colors">
            모션 영상
          </a>
          <a href="#overview" className="px-3 py-2 rounded-xl hover:bg-[#F2F4F6] hover:text-[#191F28] transition-colors">
            총론 핵심
          </a>
          <a href="#analyzer" className="px-3 py-2 rounded-xl hover:bg-[#F2F4F6] hover:text-[#191F28] transition-colors">
            192학점 분석기
          </a>
          <a href="#designer" className="px-3 py-2 rounded-xl hover:bg-[#F2F4F6] hover:text-[#191F28] transition-colors">
            3개년 설계 스튜디오
          </a>
          <a href="#quiz" className="px-3 py-2 rounded-xl hover:bg-[#F2F4F6] hover:text-[#191F28] transition-colors">
            O/X 퀴즈·체크
          </a>
          <a href="#downloads" className="px-3 py-2 rounded-xl hover:bg-[#F2F4F6] hover:text-[#191F28] transition-colors">
            안내서 다운로드
          </a>
        </nav>

        <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
          <a
            href="./downloads/meister-curriculum-guide-2022.pdf"
            download="마이스터고_맞춤형_교육과정_안내서_2022.pdf"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold text-[#333D4B] bg-[#F2F4F6] hover:bg-[#E5E8EB] rounded-xl transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            PDF 안내서
          </a>
          <a
            href="./presentation.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold text-white bg-[#3182F6] hover:bg-[#1B64DA] rounded-xl shadow-sm transition-all active:scale-[0.97]"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>모션 발표자료</span>
            <Sparkles className="w-3.5 h-3.5 opacity-90" />
          </a>
        </div>
      </div>
    </header>
  );
}
