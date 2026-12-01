import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SlidersHorizontal,
  CheckCircle2,
  AlertCircle,
  Plus,
  Minus,
  Trash2,
  RotateCcw,
  Download,
  Printer,
  Search,
  X,
  Sparkles,
  Building,
} from 'lucide-react';
import { DEPARTMENT_PRESETS, SUBJECT_CATALOG } from '../data/curriculumData';
import SpotlightCard from './ui/SpotlightCard';
import NumberTicker from './ui/NumberTicker';

const TERM_LABELS = ['1학년 1학기', '1학년 2학기', '2학년 1학기', '2학년 2학기', '3학년 1학기', '3학년 2학기'];

const BUCKET_META = {
  kme: { label: '국·수·영', min: 24, color: '#3182F6', bg: '#E8F3FF' },
  history: { label: '한국사', min: 6, color: '#2563EB', bg: '#DBEAFE' },
  socSci: { label: '사회·과학', min: 12, color: '#0EA5E9', bg: '#E0F2FE' },
  pe: { label: '체육', min: 8, color: '#14B8A6', bg: '#CCFBF1' },
  art: { label: '예술', min: 6, color: '#EC4899', bg: '#FCE7F3' },
  techLib: { label: '기가·정보·교양', min: 8, color: '#8B5CF6', bg: '#EDE9FE' },
  spec: { label: '전문교과', min: 80, color: '#00A862', bg: '#E6F9F0' },
};

function clonePreset(presetId) {
  const p = DEPARTMENT_PRESETS[presetId];
  return {
    presetId,
    schoolName: '한국마이스터고등학교',
    deptName: p.name,
    creativePerTerm: [...p.creativePerTerm],
    semesters: p.semesters.map((term) => term.map((s) => ({ ...s }))),
  };
}

export default function CurriculumDesigner({ onNotify }) {
  const [plan, setPlan] = useState(() => {
    try {
      const saved = localStorage.getItem('meister_curriculum_plan_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return clonePreset('aisw');
  });

  const [addingTermIdx, setAddingTermIdx] = useState(null);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogFilter, setCatalogFilter] = useState('all');
  const [customName, setCustomName] = useState('');
  const [customBucket, setCustomBucket] = useState('spec');
  const [customCredits, setCustomCredits] = useState(6);

  useEffect(() => {
    try {
      localStorage.setItem('meister_curriculum_plan_v1', JSON.stringify(plan));
    } catch {
      // ignore storage errors
    }
  }, [plan]);

  const handleSelectPreset = (presetId) => {
    setPlan((prev) => ({
      ...clonePreset(presetId),
      schoolName: prev.schoolName || '한국마이스터고등학교',
    }));
    onNotify?.(`${DEPARTMENT_PRESETS[presetId].name} 표준 192학점 프리셋을 불러왔습니다.`);
  };

  const updateSubjectCredits = (termIdx, subjectId, delta) => {
    setPlan((prev) => {
      const nextSemesters = prev.semesters.map((term, idx) => {
        if (idx !== termIdx) return term;
        return term.map((sub) => {
          if (sub.id !== subjectId) return sub;
          const nextCredits = Math.max(1, Math.min(16, sub.credits + delta));
          return { ...sub, credits: nextCredits };
        });
      });
      return { ...prev, semesters: nextSemesters };
    });
  };

  const removeSubject = (termIdx, subjectId) => {
    setPlan((prev) => ({
      ...prev,
      semesters: prev.semesters.map((term, idx) =>
        idx === termIdx ? term.filter((s) => s.id !== subjectId) : term
      ),
    }));
  };

  const updateCreative = (termIdx, delta) => {
    setPlan((prev) => {
      const next = [...prev.creativePerTerm];
      next[termIdx] = Math.max(0, Math.min(8, next[termIdx] + delta));
      return { ...prev, creativePerTerm: next };
    });
  };

  const addCatalogSubject = (item) => {
    if (addingTermIdx === null) return;
    const newItem = {
      id: `${item.code}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: item.name,
      bucket: item.bucket,
      type: item.type,
      credits: item.defaultCredits,
    };
    setPlan((prev) => ({
      ...prev,
      semesters: prev.semesters.map((term, idx) =>
        idx === addingTermIdx ? [...term, newItem] : term
      ),
    }));
    onNotify?.(`${TERM_LABELS[addingTermIdx]}에 「${item.name}」(${item.defaultCredits}학점)을 추가했습니다.`);
    setAddingTermIdx(null);
  };

  const addCustomSubject = (e) => {
    e.preventDefault();
    if (!customName.trim() || addingTermIdx === null) return;
    const newItem = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      bucket: customBucket,
      type: customBucket === 'spec' ? '전문·산학맞춤(고시외)' : '보통·학교자율',
      credits: Number(customCredits) || 4,
    };
    setPlan((prev) => ({
      ...prev,
      semesters: prev.semesters.map((term, idx) =>
        idx === addingTermIdx ? [...term, newItem] : term
      ),
    }));
    onNotify?.(`${TERM_LABELS[addingTermIdx]}에 신설 과목 「${newItem.name}」을 추가했습니다.`);
    setCustomName('');
    setAddingTermIdx(null);
  };

  // Real-time 2022 curriculum compliance validation
  const stats = useMemo(() => {
    const buckets = {
      kme: 0,
      history: 0,
      socSci: 0,
      pe: 0,
      art: 0,
      techLib: 0,
      spec: 0,
    };
    const termSubjectTotals = plan.semesters.map((term) =>
      term.reduce((acc, s) => {
        buckets[s.bucket] = (buckets[s.bucket] || 0) + s.credits;
        return acc + s.credits;
      }, 0)
    );
    const totalSubject = termSubjectTotals.reduce((a, b) => a + b, 0);
    const totalCreative = plan.creativePerTerm.reduce((a, b) => a + b, 0);
    const grandTotal = totalSubject + totalCreative;
    const commonTotal =
      buckets.kme + buckets.history + buckets.socSci + buckets.pe + buckets.art + buckets.techLib;

    const checks = [
      { key: 'grand', label: '총 이수 학점 (≥192)', current: grandTotal, target: 192, pass: grandTotal >= 192 },
      { key: 'subject', label: '교과(군) 합계 (≥174)', current: totalSubject, target: 174, pass: totalSubject >= 174 },
      { key: 'creative', label: '창의적 체험활동 (≥18)', current: totalCreative, target: 18, pass: totalCreative >= 18 },
      { key: 'common', label: '보통교과 소계 (≥64)', current: commonTotal, target: 64, pass: commonTotal >= 64 },
      { key: 'spec', label: '전문교과 필수 (≥80)', current: buckets.spec, target: 80, pass: buckets.spec >= 80 },
    ];

    const subChecks = ['kme', 'history', 'socSci', 'pe', 'art', 'techLib'].map((k) => ({
      key: k,
      label: BUCKET_META[k].label,
      current: buckets[k],
      target: BUCKET_META[k].min,
      pass: buckets[k] >= BUCKET_META[k].min,
    }));

    const allPass = checks.every((c) => c.pass) && subChecks.every((c) => c.pass);

    return {
      buckets,
      termSubjectTotals,
      totalSubject,
      totalCreative,
      grandTotal,
      commonTotal,
      checks,
      subChecks,
      allPass,
    };
  }, [plan]);

  const exportCsv = () => {
    const rows = [
      ['학교명', '학과명', '학기', '구분', '교과영역', '과목명', '학점'],
    ];
    plan.semesters.forEach((term, idx) => {
      term.forEach((sub) => {
        rows.push([
          plan.schoolName,
          plan.deptName,
          TERM_LABELS[idx],
          sub.type,
          BUCKET_META[sub.bucket]?.label || sub.bucket,
          sub.name,
          String(sub.credits),
        ]);
      });
      rows.push([
        plan.schoolName,
        plan.deptName,
        TERM_LABELS[idx],
        '창의적 체험활동',
        '창체',
        '자율·동아리·진로 활동',
        String(plan.creativePerTerm[idx]),
      ]);
    });
    rows.push([]);
    rows.push(['요약', '교과 총합', String(stats.totalSubject), '창체 총합', String(stats.totalCreative), '총 이수 학점', String(stats.grandTotal)]);

    const csvContent =
      '\uFEFF' +
      rows
        .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${plan.schoolName}_${plan.deptName.replace(/\s+/g, '')}_3개년편제표.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.('설계한 3개년 편제표를 엑셀 호환 CSV 파일로 다운로드했습니다.');
  };

  const filteredCatalog = SUBJECT_CATALOG.filter((item) => {
    const matchesSearch =
      !catalogSearch ||
      item.name.includes(catalogSearch) ||
      item.type.includes(catalogSearch);
    const matchesFilter =
      catalogFilter === 'all' ||
      (catalogFilter === 'common' && item.bucket !== 'spec') ||
      (catalogFilter === 'spec' && item.bucket === 'spec');
    return matchesSearch && matchesFilter;
  });

  const activePreset = DEPARTMENT_PRESETS[plan.presetId] || DEPARTMENT_PRESETS.aisw;

  return (
    <section id="designer" className="py-20 bg-[#F2F4F6]">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#3182F6] mb-2">
              <SlidersHorizontal className="w-4 h-4" />
              STEP 3 · 인터랙티브 3개년 교육과정 설계 스튜디오
            </span>
            <h2 className="text-[28px] sm:text-[36px] font-extrabold tracking-[-0.025em] text-[#191F28] leading-tight">
              과목을 넣고 빼며, 192학점을 직접 설계하세요
            </h2>
            <p className="text-[15px] text-[#4E5968] mt-2">
              대표 학과 프리셋을 고른 뒤 학점을 조정하면 2022 개정 총론 법정 기준 충족 여부를 실시간으로 검증해 드립니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[13.5px] toss-btn-primary cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>엑셀(CSV) 내보내기</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[13.5px] bg-white border border-[#E5E8EB] text-[#333D4B] hover:bg-[#F9FAFB] rounded-2xl font-semibold cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>인쇄 · PDF 저장</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectPreset(plan.presetId)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-[13px] text-[#6B7684] hover:text-[#191F28] hover:bg-white rounded-2xl font-semibold cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>초기화</span>
            </button>
          </div>
        </div>

        {/* Preset Selector + School/Dept Name Editor */}
        <div className="toss-card p-5 sm:p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#F2F4F6]">
            <div>
              <div className="text-[12.5px] font-bold text-[#6B7684] mb-2">대표 마이스터고 학과 프리셋</div>
              <div className="flex flex-wrap gap-2">
                {Object.values(DEPARTMENT_PRESETS).map((preset) => {
                  const isActive = plan.presetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset.id)}
                      className={`px-4 py-2.5 rounded-2xl text-[13.5px] font-bold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#3182F6] text-white shadow-sm'
                          : 'bg-[#F2F4F6] text-[#4E5968] hover:bg-[#E5E8EB]'
                      }`}
                    >
                      {preset.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="flex items-center gap-2 bg-[#F2F4F6] rounded-xl px-3.5 py-2">
                <Building className="w-4 h-4 text-[#6B7684] shrink-0" />
                <input
                  type="text"
                  value={plan.schoolName}
                  onChange={(e) => setPlan((p) => ({ ...p, schoolName: e.target.value }))}
                  aria-label="학교명"
                  className="bg-transparent text-[13.5px] font-semibold text-[#191F28] outline-none w-36 sm:w-40"
                />
              </div>
              <div className="flex items-center gap-2 bg-[#F2F4F6] rounded-xl px-3.5 py-2">
                <Sparkles className="w-4 h-4 text-[#3182F6] shrink-0" />
                <input
                  type="text"
                  value={plan.deptName}
                  onChange={(e) => setPlan((p) => ({ ...p, deptName: e.target.value }))}
                  aria-label="학과명"
                  className="bg-transparent text-[13.5px] font-semibold text-[#191F28] outline-none w-36 sm:w-40"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-2 text-[13px]">
            <div className="text-[#4E5968]">
              <span className="font-bold text-[#191F28]">인력 양성 유형:</span> {activePreset.talentType}
            </div>
            <span className="px-3 py-1 rounded-full bg-[#E8F3FF] text-[#1B64DA] font-semibold text-[12px]">
              {activePreset.badge} · {activePreset.tagline}
            </span>
          </div>
        </div>

        {/* Live Legal Compliance Dashboard */}
        <div
          className={`toss-card p-6 mb-6 border-2 transition-colors ${
            stats.allPass ? 'border-[#00C471]/40 bg-white' : 'border-[#F59E0B]/50 bg-white'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                  stats.allPass ? 'bg-[#E6F9F0] text-[#00A862]' : 'bg-[#FEF3C7] text-[#D97706]'
                }`}
              >
                {stats.allPass ? <CheckCircle2 className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
              </div>
              <div>
                <div className="text-[18px] font-extrabold text-[#191F28]">
                  {stats.allPass
                    ? '2022 개정 총론 마이스터고 법정 기준을 모두 충족했어요!'
                    : '아직 충족하지 못한 필수 이수 기준이 있어요'}
                </div>
                <div className="text-[13px] text-[#6B7684]">
                  {stats.totalSubject > 174
                    ? `교과(군) ${stats.totalSubject}학점 편성 중 (마이스터고는 전문교과에 한해 174학점 초과 이수 허용)`
                    : '각 학기 카드에서 과목 학점을 +/- 하거나 새 과목을 추가해 실시간으로 맞춰보세요.'}
                </div>
              </div>
            </div>

            <div className="flex items-baseline gap-1.5 bg-[#F2F4F6] px-5 py-3 rounded-2xl self-start md:self-auto">
              <span className="text-[13px] font-semibold text-[#6B7684]">총 이수</span>
              <span
                className={`text-[28px] font-extrabold tabular-nums ${
                  stats.grandTotal >= 192 ? 'text-[#3182F6]' : 'text-[#F04452]'
                }`}
              >
                <NumberTicker value={stats.grandTotal} durationStiffness={240} damping={28} />
              </span>
              <span className="text-[14px] font-bold text-[#6B7684]">/ 192학점</span>
            </div>
          </div>

          {/* Primary 5 checks */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-4">
            {stats.checks.map((c) => (
              <SpotlightCard
                key={c.key}
                spotlightColor={c.pass ? 'rgba(0, 196, 113, 0.12)' : 'rgba(240, 68, 82, 0.14)'}
                borderColor={c.pass ? 'rgba(0, 196, 113, 0.36)' : 'rgba(240, 68, 82, 0.42)'}
                className={`p-3.5 rounded-2xl border ${
                  c.pass
                    ? 'bg-[#F9FAFB] border-[#E5E8EB]'
                    : 'bg-[#FFEBEE]/60 border-[#F04452]/30'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[11.5px] font-semibold text-[#6B7684] truncate">{c.label}</span>
                  {c.pass ? (
                    <CheckCircle2 className="w-4 h-4 text-[#00A862] shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-[#F04452] shrink-0" />
                  )}
                </div>
                <div className="text-[19px] font-extrabold tabular-nums text-[#191F28]">
                  <NumberTicker value={c.current} durationStiffness={240} damping={28} />
                  <span className="text-[12px] font-medium text-[#8B95A1] ml-0.5">/{c.target}</span>
                </div>
              </SpotlightCard>
            ))}
          </div>

          {/* Fine-grained 6 Common Subject Bucket Checks */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#F2F4F6]">
            <span className="text-[12px] font-bold text-[#6B7684] mr-1">보통교과 세부 검증:</span>
            {stats.subChecks.map((sc) => (
              <span
                key={sc.key}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold tabular-nums ${
                  sc.pass
                    ? 'bg-[#E6F9F0] text-[#00874E]'
                    : 'bg-[#FFEBEE] text-[#D32F2F]'
                }`}
              >
                {sc.label} {sc.current}/{sc.target}
              </span>
            ))}
          </div>
        </div>

        {/* 6-Semester Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plan.semesters.map((termSubjects, termIdx) => {
            const subTotal = stats.termSubjectTotals[termIdx];
            const creative = plan.creativePerTerm[termIdx];
            const termGrand = subTotal + creative;
            const balanced = termGrand >= 28 && termGrand <= 35;

            return (
              <SpotlightCard
                key={TERM_LABELS[termIdx]}
                spotlightColor="rgba(49, 130, 246, 0.08)"
                borderColor="rgba(49, 130, 246, 0.28)"
                className="toss-card p-5 print-break-inside-avoid"
              >
                <div className="h-full flex flex-col justify-between">
                  <div>
                    {/* Term Header */}
                    <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-[#F2F4F6]">
                      <div>
                        <span className="text-[16px] font-extrabold text-[#191F28]">{TERM_LABELS[termIdx]}</span>
                        <div className="text-[11.5px] text-[#8B95A1] mt-0.5">
                          교과 {subTotal} + 창체 {creative}
                        </div>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-[13px] font-extrabold tabular-nums ${
                          balanced
                            ? 'bg-[#E8F3FF] text-[#1B64DA]'
                            : 'bg-[#FEF3C7] text-[#B45309]'
                        }`}
                      >
                        <NumberTicker value={termGrand} suffix="학점" durationStiffness={240} damping={28} />
                      </span>
                    </div>

                  {/* Subject Rows */}
                  <div className="space-y-2 mb-4">
                    {termSubjects.map((sub) => {
                      const meta = BUCKET_META[sub.bucket] || BUCKET_META.spec;
                      return (
                        <div
                          key={sub.id}
                          className="group flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F9FAFB] hover:bg-[#F2F4F6] transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: meta.color }}
                              />
                              <span className="text-[13.5px] font-bold text-[#191F28] truncate">
                                {sub.name}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#8B95A1] pl-3.5 truncate">{sub.type}</div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              aria-label={`${sub.name} 학점 감소`}
                              onClick={() => updateSubjectCredits(termIdx, sub.id, -1)}
                              className="w-6 h-6 rounded-lg bg-white border border-[#E5E8EB] flex items-center justify-center text-[#4E5968] hover:border-[#3182F6] hover:text-[#3182F6] cursor-pointer no-print"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center text-[13.5px] font-extrabold text-[#191F28] tabular-nums">
                              {sub.credits}
                            </span>
                            <button
                              type="button"
                              aria-label={`${sub.name} 학점 증가`}
                              onClick={() => updateSubjectCredits(termIdx, sub.id, 1)}
                              className="w-6 h-6 rounded-lg bg-white border border-[#E5E8EB] flex items-center justify-center text-[#4E5968] hover:border-[#3182F6] hover:text-[#3182F6] cursor-pointer no-print"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              aria-label={`${sub.name} 삭제`}
                              onClick={() => removeSubject(termIdx, sub.id)}
                              className="w-6 h-6 rounded-lg flex items-center justify-center text-[#B0B8C1] hover:text-[#F04452] hover:bg-[#FFEBEE] cursor-pointer ml-0.5 no-print"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Term Footer: Creative Activity + Add Subject */}
                <div className="pt-3 border-t border-[#F2F4F6] space-y-2.5">
                  <div className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-[#FEF3C7]/50">
                    <span className="text-[12.5px] font-bold text-[#92400E]">창의적 체험활동</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={`${TERM_LABELS[termIdx]} 창의적 체험활동 학점 감소`}
                        onClick={() => updateCreative(termIdx, -1)}
                        className="w-6 h-6 rounded-lg bg-white border border-[#F59E0B]/30 flex items-center justify-center text-[#B45309] cursor-pointer no-print"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-[13px] font-extrabold text-[#92400E] tabular-nums">
                        {creative}
                      </span>
                      <button
                        type="button"
                        aria-label={`${TERM_LABELS[termIdx]} 창의적 체험활동 학점 증가`}
                        onClick={() => updateCreative(termIdx, 1)}
                        className="w-6 h-6 rounded-lg bg-white border border-[#F59E0B]/30 flex items-center justify-center text-[#B45309] cursor-pointer no-print"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setAddingTermIdx(termIdx);
                      setCatalogSearch('');
                    }}
                    className="w-full py-2.5 rounded-xl border border-dashed border-[#D1D6DB] hover:border-[#3182F6] hover:bg-[#E8F3FF]/40 text-[13px] font-bold text-[#4E5968] hover:text-[#3182F6] flex items-center justify-center gap-1.5 transition-all cursor-pointer no-print"
                  >
                    <Plus className="w-4 h-4" />
                    <span>과목 추가 (2022 고시 · 산학 신설)</span>
                  </button>
                </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </div>

      {/* Toss Modal Sheet: Add Subject from 2022 Catalog or Create Custom Industry Subject */}
      <AnimatePresence>
        {addingTermIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAddingTermIdx(null)}
            className="fixed inset-0 z-50 bg-[#191F28]/45 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-[28px] max-w-xl w-full max-h-[86vh] flex flex-col shadow-2xl border border-[#E5E8EB] overflow-hidden"
            >
              <div className="p-6 pb-4 border-b border-[#F2F4F6] flex items-center justify-between">
                <div>
                  <span className="text-[12px] font-bold text-[#3182F6]">{TERM_LABELS[addingTermIdx]}</span>
                  <h4 className="text-[20px] font-extrabold text-[#191F28]">과목 선택 또는 산학맞춤 과목 신설</h4>
                </div>
                <button
                  type="button"
                  onClick={() => setAddingTermIdx(null)}
                  className="p-2 rounded-full hover:bg-[#F2F4F6] text-[#6B7684] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-5">
                {/* Custom Industry Subject Creator */}
                <form onSubmit={addCustomSubject} className="p-4 rounded-2xl bg-[#E8F3FF]/50 border border-[#3182F6]/20 space-y-3">
                  <div className="text-[13px] font-bold text-[#1B64DA] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    산학맞춤형 고시 외 신설 과목 직접 만들기 (총론 Ⅲ-4-차)
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="예: 생성형 AI 에이전트 실무, HBM 공정 제어"
                      className="flex-1 px-3.5 py-2.5 text-[13.5px] bg-white rounded-xl border border-[#E5E8EB] focus:border-[#3182F6] outline-none"
                    />
                    <select
                      value={customBucket}
                      onChange={(e) => setCustomBucket(e.target.value)}
                      className="px-3 py-2.5 text-[13px] font-semibold bg-white rounded-xl border border-[#E5E8EB] outline-none"
                    >
                      <option value="spec">전문교과</option>
                      <option value="kme">국·수·영</option>
                      <option value="socSci">사회·과학</option>
                      <option value="techLib">교양·정보</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={customCredits}
                      onChange={(e) => setCustomCredits(e.target.value)}
                      className="w-16 px-3 py-2.5 text-[13.5px] font-bold text-center bg-white rounded-xl border border-[#E5E8EB] outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 text-[13px] toss-btn-primary cursor-pointer shrink-0"
                    >
                      신설 추가
                    </button>
                  </div>
                </form>

                {/* Official 2022 Catalog Filter & Search */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#8B95A1] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={catalogSearch}
                      onChange={(e) => setCatalogSearch(e.target.value)}
                      placeholder="2022 고시 과목 검색 (예: 반도체, 인공지능, 직무)"
                      className="w-full pl-9 pr-3.5 py-2.5 text-[13.5px] bg-[#F2F4F6] rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-[#3182F6]/30"
                    />
                  </div>
                  <div className="inline-flex p-1 bg-[#F2F4F6] rounded-xl">
                    {[
                      { id: 'all', label: '전체' },
                      { id: 'spec', label: '전문교과' },
                      { id: 'common', label: '보통교과' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCatalogFilter(tab.id)}
                        className={`px-3 py-1.5 rounded-lg text-[12.5px] font-bold cursor-pointer ${
                          catalogFilter === tab.id ? 'bg-white text-[#191F28] shadow-xs' : 'text-[#6B7684]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Subject List */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredCatalog.map((item) => {
                    const meta = BUCKET_META[item.bucket] || BUCKET_META.spec;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => addCatalogSubject(item)}
                        className="p-3.5 rounded-2xl border border-[#E5E8EB] hover:border-[#3182F6] hover:bg-[#E8F3FF]/30 text-left flex items-center justify-between gap-2 transition-all cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-[14px] font-bold text-[#191F28] truncate">{item.name}</div>
                          <div className="text-[11.5px] text-[#6B7684]">{item.type}</div>
                        </div>
                        <span
                          className="shrink-0 px-2.5 py-1 rounded-lg text-[12px] font-extrabold tabular-nums"
                          style={{ backgroundColor: meta.bg, color: meta.color }}
                        >
                          +{item.defaultCredits}학점
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
