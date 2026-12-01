import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeftRight,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  X,
  Compass,
  BookOpen,
} from 'lucide-react';
import {
  COMPARISON_MODES,
  CORE_COMPETENCIES,
  MEISTER_PRIVILEGES,
  ROLE_MODES,
} from '../data/curriculumData';
import SpotlightCard from './ui/SpotlightCard';
import { AnimatedMetricValue } from './ui/NumberTicker';

export default function OverviewSection({ roleMode }) {
  const [compareKey, setCompareKey] = useState('schoolType');
  const [selectedComp, setSelectedComp] = useState(null);
  const [selectedPriv, setSelectedPriv] = useState(null);

  const activeCompare = COMPARISON_MODES[compareKey];
  const roleLabel = ROLE_MODES[roleMode].shortLabel;

  return (
    <section id="overview" className="py-20 bg-[#F2F4F6]">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 space-y-16">
        {/* Part 1: Before/After & School Type Comparator */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#3182F6] mb-2">
                <ArrowLeftRight className="w-4 h-4" />
                STEP 1 · 3분 핵심 비교
              </span>
              <h2 className="text-[28px] sm:text-[36px] font-extrabold tracking-[-0.025em] text-[#191F28] leading-tight">
                뭐가 달라졌는지, 한눈에 비교해 보세요
              </h2>
              <p className="text-[15px] text-[#4E5968] mt-2">{activeCompare.subtitle}</p>
            </div>

            <div className="inline-flex p-1 bg-white rounded-2xl border border-[#E5E8EB] self-start">
              {Object.values(COMPARISON_MODES).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setCompareKey(mode.id)}
                  className={`px-4 py-2 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${
                    compareKey === mode.id
                      ? 'bg-[#191F28] text-white shadow-sm'
                      : 'text-[#6B7684] hover:text-[#191F28]'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeCompare.rows.map((row) => (
              <SpotlightCard
                key={row.metric}
                spotlightColor="rgba(49, 130, 246, 0.11)"
                borderColor="rgba(49, 130, 246, 0.36)"
                className="toss-card toss-card-hover p-6"
              >
                <div className="text-[16px] font-bold text-[#191F28] mb-5">{row.metric}</div>

                {/* Left bar */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-[13px] mb-1.5">
                    <span className="font-semibold text-[#6B7684]">{row.leftLabel}</span>
                    <span className="font-bold text-[#4E5968] tabular-nums">
                      <AnimatedMetricValue key={`${compareKey}-Lnum-${row.metric}`} text={row.leftDisplay} />
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-[#F2F4F6] overflow-hidden">
                    <motion.div
                      key={`${compareKey}-L-${row.metric}`}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${Math.max((row.leftValue / row.max) * 100, 6)}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-[#B0B8C1]"
                    />
                  </div>
                  <p className="text-[12px] text-[#8B95A1] mt-1">{row.leftNote}</p>
                </div>

                {/* Right bar (Meister / 2022 highlight) */}
                <div>
                  <div className="flex items-center justify-between text-[13px] mb-1.5">
                    <span className="font-bold text-[#3182F6]">{row.rightLabel}</span>
                    <span className="font-extrabold text-[#3182F6] tabular-nums">
                      <AnimatedMetricValue key={`${compareKey}-Rnum-${row.metric}`} text={row.rightDisplay} />
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-[#E8F3FF] overflow-hidden">
                    <motion.div
                      key={`${compareKey}-R-${row.metric}`}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${Math.max((row.rightValue / row.max) * 100, 8)}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-[#3182F6]"
                    />
                  </div>
                  <p className="text-[12px] text-[#333D4B] font-medium mt-1">{row.rightNote}</p>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>

        {/* Part 2: 2022 Vision & 6 Core Competencies */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#3182F6] mb-2">
                <Compass className="w-4 h-4" />
                총론 Ⅰ장 · 비전과 핵심역량
              </span>
              <h3 className="text-[24px] sm:text-[30px] font-extrabold tracking-tight text-[#191F28]">
                포용성과 창의성을 갖춘 주도적인 사람
              </h3>
              <p className="text-[14px] text-[#4E5968] mt-1.5">
                각 역량 카드를 누르면 <strong className="text-[#191F28]">{roleLabel}</strong> 관점의 마이스터고 적용 방법을 볼 수 있어요.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#E5E8EB] text-[12px] font-semibold text-[#4E5968]">
              <Sparkles className="w-3.5 h-3.5 text-[#3182F6]" />
              3대 기초소양: 언어 · 수리 · 디지털
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CORE_COMPETENCIES.map((comp) => (
              <SpotlightCard
                as="button"
                key={comp.id}
                type="button"
                onClick={() => setSelectedComp(comp)}
                spotlightColor={`${comp.color}1F`}
                borderColor={`${comp.color}66`}
                className="toss-card toss-card-hover p-6 text-left cursor-pointer group w-full"
              >
                <div className="flex items-center justify-between mb-3">
                  <span
                    className="px-3 py-1 rounded-full text-[12px] font-bold"
                    style={{ backgroundColor: comp.bg, color: comp.color }}
                  >
                    {comp.eng}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#B0B8C1] group-hover:text-[#3182F6] group-hover:translate-x-0.5 transition-all" />
                </div>
                <div className="text-[18px] font-bold text-[#191F28] mb-1.5">{comp.name}</div>
                <p className="text-[13.5px] text-[#4E5968] leading-relaxed mb-3">{comp.summary}</p>
                <div className="pt-3 border-t border-[#F2F4F6] text-[12.5px] font-medium text-[#3182F6]">
                  {comp.meisterApply[roleMode]}
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>

        {/* Part 3: Meister HS 6 Statutory Privileges */}
        <div>
          <div className="mb-7">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#00A862] mb-2">
              <ShieldCheck className="w-4 h-4" />
              총론 Ⅲ장 · 마이스터고 6대 법정 자율권 & 특례
            </span>
            <h3 className="text-[24px] sm:text-[30px] font-extrabold tracking-tight text-[#191F28]">
              마이스터고만 쓸 수 있는 교육과정 치트키 6가지
            </h3>
            <p className="text-[14px] text-[#4E5968] mt-1.5">
              총론에 명시된 법적 근거를 카드로 클릭해 현장 사례까지 바로 확인하세요.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {MEISTER_PRIVILEGES.map((priv, idx) => (
              <SpotlightCard
                as="button"
                key={priv.id}
                type="button"
                onClick={() => setSelectedPriv(priv)}
                spotlightColor="rgba(0, 196, 113, 0.12)"
                borderColor="rgba(0, 196, 113, 0.42)"
                className="toss-card toss-card-hover p-6 text-left cursor-pointer group w-full"
              >
                <div className="h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="px-2.5 py-1 rounded-lg bg-[#E8F3FF] text-[#1B64DA] text-[11.5px] font-bold">
                        {priv.badge}
                      </span>
                      <span className="text-[12px] font-semibold text-[#8B95A1]">{priv.code}</span>
                    </div>
                    <div className="text-[17px] font-bold text-[#191F28] mb-2 group-hover:text-[#3182F6] transition-colors">
                      0{idx + 1}. {priv.title}
                    </div>
                    <p className="text-[13.5px] text-[#4E5968] leading-relaxed">{priv.short}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#F2F4F6] flex items-center justify-between text-[12.5px] font-semibold text-[#6B7684] group-hover:text-[#3182F6]">
                    <span>자세한 근거와 예시 보기</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </div>

      {/* Toss Modal for Competency / Privilege Detail */}
      <AnimatePresence>
        {(selectedComp || selectedPriv) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setSelectedComp(null);
              setSelectedPriv(null);
            }}
            className="fixed inset-0 z-50 bg-[#191F28]/45 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-[28px] max-w-lg w-full p-7 shadow-2xl border border-[#E5E8EB]"
            >
              {selectedComp && (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className="px-3 py-1 rounded-full text-[12px] font-bold"
                      style={{ backgroundColor: selectedComp.bg, color: selectedComp.color }}
                    >
                      2022 핵심역량 · {selectedComp.eng}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedComp(null)}
                      className="p-2 rounded-full hover:bg-[#F2F4F6] text-[#6B7684] cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <h4 className="text-[22px] font-extrabold text-[#191F28] mb-2">{selectedComp.name}</h4>
                  <p className="text-[15px] text-[#4E5968] leading-relaxed mb-6">{selectedComp.summary}</p>
                  <div className="space-y-3">
                    {Object.entries(selectedComp.meisterApply).map(([rKey, text]) => (
                      <div
                        key={rKey}
                        className={`p-4 rounded-2xl border ${
                          rKey === roleMode
                            ? 'bg-[#E8F3FF]/60 border-[#3182F6]/30'
                            : 'bg-[#F9FAFB] border-[#E5E8EB]'
                        }`}
                      >
                        <div className="text-[12px] font-bold text-[#3182F6] mb-1">
                          {ROLE_MODES[rKey].label} 적용
                        </div>
                        <p className="text-[14px] text-[#333D4B] leading-snug">{text}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {selectedPriv && (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F3FF] text-[#1B64DA] text-[12px] font-bold">
                      <BookOpen className="w-3.5 h-3.5" />
                      {selectedPriv.code} · {selectedPriv.badge}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedPriv(null)}
                      className="p-2 rounded-full hover:bg-[#F2F4F6] text-[#6B7684] cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <h4 className="text-[22px] font-extrabold text-[#191F28] mb-3">{selectedPriv.title}</h4>
                  <p className="text-[15px] text-[#333D4B] leading-relaxed mb-5">{selectedPriv.detail}</p>
                  <div className="p-4 rounded-2xl bg-[#F2F4F6] text-[14px] text-[#333D4B] font-medium">
                    <span className="text-[#3182F6] font-bold block mb-1">현장 적용 예시</span>
                    {selectedPriv.example}
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
