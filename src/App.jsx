import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Layers, Play, Download } from 'lucide-react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import VideoShowcase from './components/VideoShowcase';
import OverviewSection from './components/OverviewSection';
import CreditAnalyzer from './components/CreditAnalyzer';
import CurriculumDesigner from './components/CurriculumDesigner';
import QuizAndChecklist from './components/QuizAndChecklist';
import DownloadHub from './components/DownloadHub';

export default function App() {
  const [roleMode, setRoleMode] = useState('teacher');
  const [toast, setToast] = useState(null);

  const handleNotify = useCallback((message) => {
    setToast(message);
    window.clearTimeout(window.__meisterToastTimer);
    window.__meisterToastTimer = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#191F28]">
      <Navbar roleMode={roleMode} />

      <main className="flex-1">
        <HeroSection roleMode={roleMode} setRoleMode={setRoleMode} onNotify={handleNotify} />
        <VideoShowcase roleMode={roleMode} onNotify={handleNotify} />
        <OverviewSection roleMode={roleMode} />
        <CreditAnalyzer />
        <CurriculumDesigner onNotify={handleNotify} />
        <QuizAndChecklist roleMode={roleMode} />
        <DownloadHub onNotify={handleNotify} />
      </main>

      <footer className="bg-white border-t border-[#E5E8EB] py-12 no-print">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-[#3182F6] text-white flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
              <span className="text-[15px] font-bold text-[#191F28]">마이스터 교육과정 랩</span>
            </div>
            <p className="text-[13px] text-[#6B7684] leading-relaxed">
              교육부 고시 제2022-33호 『초·중등학교 교육과정 총론』 및 『2022 개정 교육과정 총론 시안 개발 연구 보고서』 기반으로 제작되었습니다.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="./downloads/meister-curriculum-guide-2022.pdf"
              download="마이스터고_맞춤형_교육과정_안내서_2022.pdf"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F2F4F6] text-[13px] font-semibold text-[#333D4B] hover:bg-[#E5E8EB]"
            >
              <Download className="w-3.5 h-3.5" />
              PDF 안내서
            </a>
            <a
              href="./presentation.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E8F3FF] text-[13px] font-semibold text-[#1B64DA] hover:bg-[#D6E8FF]"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              모션 발표자료
            </a>
          </div>
        </div>
      </footer>

      {/* Toss Floating Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3.5 rounded-2xl bg-[#191F28] text-white text-[14px] font-semibold shadow-2xl flex items-center gap-2.5 max-w-[92vw] no-print"
          >
            <CheckCircle2 className="w-4 h-4 text-[#00C471] shrink-0" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
