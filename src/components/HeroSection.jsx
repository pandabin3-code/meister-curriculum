import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Download,
  Play,
  GraduationCap,
  Briefcase,
  Building2,
  Lightbulb,
  CheckCircle2,
} from 'lucide-react';
import { ROLE_MODES } from '../data/curriculumData';

const ROLE_ICONS = {
  teacher: Briefcase,
  student: GraduationCap,
  industry: Building2,
};

export default function HeroSection({ roleMode, setRoleMode, onNotify }) {
  const active = ROLE_MODES[roleMode];

  return (
    <section id="top" className="relative overflow-hidden bg-gradient-to-b from-[#F9FAFB] via-white to-white pt-10 pb-20 sm:pt-16 sm:pb-24">
      {/* Subtle Toss ambient light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full bg-[#3182F6]/[0.07] blur-3xl"
      />

      <div className="relative max-w-5xl mx-auto px-5 sm:px-6 text-center">
        {/* Official Citation Pill */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E8F3FF] text-[#1B64DA] text-[13px] font-semibold mb-7"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>교육부 고시 제2022-33호 · 산업수요 맞춤형 고등학교(마이스터고) 기준 반영</span>
        </motion.div>

        {/* Toss Segmented Role Switcher */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex p-1.5 bg-[#F2F4F6] rounded-2xl border border-[#E5E8EB]/80 shadow-inner">
            {Object.values(ROLE_MODES).map((role) => {
              const Icon = ROLE_ICONS[role.id];
              const isSelected = roleMode === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setRoleMode(role.id)}
                  className={`relative flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-[14px] font-semibold transition-colors cursor-pointer ${
                    isSelected ? 'text-[#191F28]' : 'text-[#6B7684] hover:text-[#333D4B]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="role-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-white rounded-xl shadow-[0_2px_10px_rgba(0,27,55,0.08)]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <Icon className={`w-4 h-4 ${isSelected ? 'text-[#3182F6]' : 'text-[#8B95A1]'}`} />
                    <span>{role.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Role Headline */}
        <AnimatePresence mode="wait">
          <motion.div
            key={roleMode}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-[14px] font-bold text-[#3182F6] tracking-tight mb-3">{active.badge}</p>
            <h1 className="text-[34px] sm:text-[50px] font-extrabold tracking-[-0.03em] text-[#191F28] leading-[1.2] mb-5">
              {active.heroTitle[0]}
              <br />
              <span className="text-[#3182F6]">{active.heroTitle[1]}</span>
            </h1>
            <p className="max-w-2xl mx-auto text-[16px] sm:text-[18px] text-[#4E5968] leading-[1.65] font-normal mb-9">
              {active.heroSubtitle}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Primary Action CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-14">
          <a
            href="#designer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 text-[16px] toss-btn-primary"
          >
            <span>3개년 교육과정 직접 설계하기</span>
            <ArrowRight className="w-5 h-5" />
          </a>
          <a
            href="./downloads/meister-curriculum-guide-2022.pdf"
            download="마이스터고_맞춤형_교육과정_안내서_2022.pdf"
            onClick={() => onNotify?.('마이스터고 맞춤형 교육과정 안내서 PDF 다운로드를 시작합니다.')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 text-[16px] toss-btn-secondary"
          >
            <Download className="w-4 h-4 text-[#3182F6]" />
            <span>안내서 PDF 다운로드</span>
          </a>
          <a
            href="./presentation.html"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 text-[16px] rounded-[16px] font-semibold border border-[#3182F6]/25 bg-[#E8F3FF]/60 text-[#1B64DA] hover:bg-[#E8F3FF] transition-all active:scale-[0.97]"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>모션 발표자료 실행</span>
          </a>
        </div>

        {/* 3 Toss KPI Highlight Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 text-left">
          {active.highlights.map((item, idx) => (
            <motion.div
              key={`${roleMode}-${idx}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06, duration: 0.35 }}
              className="toss-card toss-card-hover p-6"
            >
              <div className="text-[13px] font-semibold text-[#6B7684] mb-1.5">{item.label}</div>
              <div className="text-[28px] font-extrabold tracking-tight text-[#191F28] tabular-nums mb-1.5">
                {item.value}
              </div>
              <div className="text-[14px] text-[#4E5968] leading-snug">{item.desc}</div>
            </motion.div>
          ))}
        </div>

        {/* Role-specific Tip Callout */}
        <div className="toss-card bg-[#F9FAFB] border-[#E5E8EB] p-5 sm:p-6 text-left flex items-start gap-4">
          <div className="w-10 h-10 rounded-2xl bg-[#E8F3FF] text-[#3182F6] flex items-center justify-center shrink-0 mt-0.5">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[15px] font-bold text-[#191F28] mb-1">{active.tipTitle}</div>
            <p className="text-[14px] text-[#4E5968] leading-relaxed">{active.tipBody}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
