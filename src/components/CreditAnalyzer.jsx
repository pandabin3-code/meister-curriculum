import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  PieChart,
  Search,
  CheckCircle2,
  AlertTriangle,
  Sliders,
  Layers,
  Info,
} from 'lucide-react';
import { CREDIT_BLOCKS, SPECIALIZED_17_GROUPS } from '../data/curriculumData';
import SpotlightCard from './ui/SpotlightCard';
import NumberTicker from './ui/NumberTicker';

export default function CreditAnalyzer() {
  const [selectedBlockId, setSelectedBlockId] = useState('common');
  const [groupQuery, setGroupQuery] = useState('');
  const [showAll17, setShowAll17] = useState(false);

  // Interactive Credit Completion Simulator (출석률 2/3 ≈ 66.7%, 학업성취율 40%)
  const [attendance, setAttendance] = useState(85);
  const [achievement, setAchievement] = useState(72);

  const attendancePass = attendance >= 67;
  const achievementPass = achievement >= 40;
  const isPass = attendancePass && achievementPass;

  const activeBlock = CREDIT_BLOCKS.find((b) => b.id === selectedBlockId) || CREDIT_BLOCKS[0];

  const filteredGroups = SPECIALIZED_17_GROUPS.filter(
    (g) =>
      g.group.includes(groupQuery) ||
      g.majors.includes(groupQuery) ||
      g.sample.includes(groupQuery)
  );
  const visibleGroups = showAll17 || groupQuery ? filteredGroups : filteredGroups.slice(0, 6);

  return (
    <section id="analyzer" className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 space-y-14">
        {/* Header */}
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#3182F6] mb-2">
            <PieChart className="w-4 h-4" />
            STEP 2 · 192학점 구조 인터랙티브 분석기
          </span>
          <h2 className="text-[28px] sm:text-[36px] font-extrabold tracking-[-0.025em] text-[#191F28] leading-tight">
            192학점, 조각마다 클릭해서 뜯어보세요
          </h2>
          <p className="text-[15px] text-[#4E5968] mt-2">
            아래 막대의 각 영역(보통교과 64 · 전문교과 80 · 자율이수 30 · 창체 18)을 누르면 총론 세부 배당 규칙이 즉시 펼쳐집니다.
          </p>
        </div>

        {/* Interactive Stacked Bar + Detail Panel */}
        <div className="toss-card p-6 sm:p-8 bg-[#F9FAFB]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <div className="text-[13px] font-semibold text-[#6B7684]">마이스터고 3개년 총 이수 학점</div>
              <div className="text-[32px] font-extrabold text-[#191F28] tabular-nums">
                <NumberTicker value={192} />
                <span className="text-[18px] font-bold text-[#6B7684] ml-1">학점</span>
                <span className="text-[14px] font-medium text-[#8B95A1] ml-3">1학점 = 50분 × 16회</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {CREDIT_BLOCKS.map((block) => (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => setSelectedBlockId(block.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${
                    selectedBlockId === block.id
                      ? 'bg-[#191F28] text-white shadow-sm'
                      : 'bg-white text-[#4E5968] border border-[#E5E8EB] hover:border-[#3182F6]'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: block.color }} />
                  <span>{block.name}</span>
                  <span className="tabular-nums opacity-85">{block.credits}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Clickable Stacked Bar */}
          <div className="flex h-14 sm:h-16 rounded-2xl overflow-hidden gap-1.5 mb-7 p-1.5 bg-white border border-[#E5E8EB]">
            {CREDIT_BLOCKS.map((block) => {
              const widthPct = (block.credits / 192) * 100;
              const isSelected = selectedBlockId === block.id;
              return (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => setSelectedBlockId(block.id)}
                  style={{ width: `${widthPct}%`, backgroundColor: block.color }}
                  className={`relative rounded-xl text-white font-bold flex flex-col items-center justify-center transition-all cursor-pointer ${
                    isSelected
                      ? 'ring-4 ring-[#191F28]/15 scale-[1.01] z-10'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  <span className="text-[13px] sm:text-[15px] tabular-nums leading-none">{block.credits}</span>
                  <span className="hidden sm:inline text-[11px] font-medium opacity-90 mt-0.5 truncate px-1">
                    {block.name.replace(' 필수', '')}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Drill-down Detail Card */}
          <motion.div
            key={activeBlock.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="bg-white rounded-[20px] p-6 border border-[#E5E8EB]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2.5">
                <span
                  className="px-3 py-1 rounded-full text-[13px] font-bold"
                  style={{ backgroundColor: activeBlock.softBg, color: activeBlock.color }}
                >
                  {activeBlock.name} · {activeBlock.credits}학점 ({activeBlock.ratio})
                </span>
                <span className="text-[12px] text-[#8B95A1] font-medium">{activeBlock.ruleRef}</span>
              </div>
            </div>
            <h3 className="text-[19px] font-bold text-[#191F28] mb-5">{activeBlock.headline}</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {activeBlock.subItems.map((sub) => (
                <div
                  key={sub.name}
                  className="p-4 rounded-2xl bg-[#F9FAFB] border border-[#E5E8EB]/80 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="text-[14.5px] font-bold text-[#191F28] mb-1">{sub.name}</div>
                    <p className="text-[13px] text-[#4E5968] leading-relaxed">{sub.note}</p>
                  </div>
                  <span
                    className="shrink-0 px-2.5 py-1 rounded-xl text-[13px] font-extrabold tabular-nums"
                    style={{ backgroundColor: activeBlock.softBg, color: activeBlock.color }}
                  >
                    <NumberTicker value={sub.credits} suffix="학점" />
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Bottom 2-Col: Credit Attainment Simulator + 17 Specialized Groups Explorer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 5 cols: Credit Attainment Simulator */}
          <SpotlightCard
            spotlightColor={isPass ? 'rgba(0, 196, 113, 0.11)' : 'rgba(240, 68, 82, 0.10)'}
            borderColor={isPass ? 'rgba(0, 196, 113, 0.36)' : 'rgba(240, 68, 82, 0.35)'}
            className="lg:col-span-5 toss-card p-6 sm:p-7"
          >
            <div className="h-full flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#3182F6] mb-2">
                  <Sliders className="w-4 h-4" />
                  고교학점제 이수 기준 시뮬레이터
                </div>
                <h3 className="text-[20px] font-extrabold text-[#191F28] mb-1.5">
                  학점 이수(P) vs 미이수(I) 체험
                </h3>
                <p className="text-[13.5px] text-[#4E5968] mb-6">
                  출석률과 학업성취율 슬라이더를 움직여 이수 인정 기준을 확인해 보세요.
                </p>

                {/* Slider 1: Attendance */}
                <div className="mb-5">
                  <div className="flex justify-between text-[14px] font-semibold mb-2">
                    <span className="text-[#333D4B]">과목 출석률 (기준: 2/3 이상 ≈ 67%)</span>
                    <span className={`tabular-nums font-bold ${attendancePass ? 'text-[#3182F6]' : 'text-[#F04452]'}`}>
                      <NumberTicker value={attendance} suffix="%" durationStiffness={280} damping={30} />
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={attendance}
                    onChange={(e) => setAttendance(Number(e.target.value))}
                    className="w-full accent-[#3182F6] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-[#8B95A1] mt-1">
                    <span>0%</span>
                    <span className="text-[#3182F6] font-semibold">기준선 67% (2/3)</span>
                    <span>100%</span>
                  </div>
                </div>

                {/* Slider 2: Achievement */}
                <div className="mb-6">
                  <div className="flex justify-between text-[14px] font-semibold mb-2">
                    <span className="text-[#333D4B]">학업성취율 (기준: 40% 이상)</span>
                    <span className={`tabular-nums font-bold ${achievementPass ? 'text-[#00A862]' : 'text-[#F04452]'}`}>
                      <NumberTicker value={achievement} suffix="%" durationStiffness={280} damping={30} />
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={achievement}
                    onChange={(e) => setAchievement(Number(e.target.value))}
                    className="w-full accent-[#00C471] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-[#8B95A1] mt-1">
                    <span>0%</span>
                    <span className="text-[#00A862] font-semibold">기준선 40%</span>
                    <span>100%</span>
                  </div>
                </div>
              </div>

              {/* Result Status Card */}
              <div
                className={`p-5 rounded-2xl border transition-colors ${
                  isPass
                    ? 'bg-[#E6F9F0] border-[#00C471]/30'
                    : 'bg-[#FFEBEE] border-[#F04452]/30'
                }`}
              >
                <div className="flex items-center gap-2.5 mb-2">
                  {isPass ? (
                    <CheckCircle2 className="w-6 h-6 text-[#00A862]" />
                  ) : (
                    <AlertTriangle className="w-6 h-6 text-[#F04452]" />
                  )}
                  <span className={`text-[17px] font-extrabold ${isPass ? 'text-[#00874E]' : 'text-[#D32F2F]'}`}>
                    {isPass ? '학점 취득 인정 (이수 · Pass)' : '미이수(I) 위험 · 보장지도 대상'}
                  </span>
                </div>
                <p className="text-[13px] text-[#333D4B] leading-relaxed">
                  {isPass
                    ? '출석률 2/3 이상과 학업성취율 40% 이상을 모두 충족해 해당 과목의 학점을 정상 취득합니다.'
                    : !attendancePass && !achievementPass
                    ? '출석률과 학업성취율이 모두 기준 미만입니다. 학교의 최소 성취수준 보장지도(예방·보충 지도)와 출석 관리가 필요합니다.'
                    : !attendancePass
                    ? '학업성취율은 충족했으나 출석률(2/3 이상)이 부족합니다. 결석 관리 및 보충 이수 절차를 확인하세요.'
                    : '출석률은 충족했으나 학업성취율 40% 미만입니다. 총론 Ⅲ-2-카에 따라 학교가 제공하는 최소 성취수준 보장지도(보충 지도)를 이수하면 학점을 취득할 수 있어요.'}
                </p>
              </div>
            </div>
          </SpotlightCard>

          {/* Right 7 cols: Searchable 17 Specialized Subject Groups */}
          <SpotlightCard
            spotlightColor="rgba(49, 130, 246, 0.09)"
            borderColor="rgba(49, 130, 246, 0.30)"
            className="lg:col-span-7 toss-card p-6 sm:p-7"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#00A862] mb-1">
                  <Layers className="w-4 h-4" />
                  총론 &lt;표 7&gt; 전문교과 17개 교과(군) 탐색기
                </div>
                <h3 className="text-[20px] font-extrabold text-[#191F28]">
                  우리 학과는 어떤 전문교과군일까?
                </h3>
              </div>

              <div className="relative w-full sm:w-56">
                <Search className="w-4 h-4 text-[#8B95A1] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={groupQuery}
                  onChange={(e) => setGroupQuery(e.target.value)}
                  placeholder="학과·과목 검색 (예: 반도체)"
                  className="w-full pl-9 pr-3.5 py-2.5 text-[13px] bg-[#F2F4F6] rounded-xl border border-transparent focus:border-[#3182F6] focus:bg-white outline-none transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 max-h-[360px] overflow-y-auto pr-1">
              {visibleGroups.map((item) => (
                <div
                  key={item.group}
                  className="p-4 rounded-2xl bg-[#F9FAFB] border border-[#E5E8EB]/80 hover:border-[#3182F6]/40 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[14.5px] font-bold text-[#191F28]">{item.group}</span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white text-[#6B7684] border border-[#E5E8EB]">
                      전문교과군
                    </span>
                  </div>
                  <div className="text-[12px] font-semibold text-[#3182F6] mb-1.5">{item.majors}</div>
                  <p className="text-[12px] text-[#6B7684] leading-relaxed">{item.sample}</p>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#F2F4F6]">
              <span className="inline-flex items-center gap-1.5 text-[12px] text-[#6B7684]">
                <Info className="w-3.5 h-3.5 text-[#3182F6]" />
                2개 이상 전문교과(군) 교차 편성 가능 (총론 Ⅲ-4-가-(2))
              </span>
              {!groupQuery && (
                <button
                  type="button"
                  onClick={() => setShowAll17((v) => !v)}
                  className="text-[13px] font-bold text-[#3182F6] hover:underline cursor-pointer"
                >
                  {showAll17 ? '간략히 보기' : `17개 교과군 모두 보기 (${SPECIALIZED_17_GROUPS.length})`}
                </button>
              )}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
