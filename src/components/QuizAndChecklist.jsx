import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ClipboardCheck,
  Award,
} from 'lucide-react';
import { QUIZ_QUESTIONS, ROLE_MODES } from '../data/curriculumData';

export default function QuizAndChecklist({ roleMode }) {
  const [answers, setAnswers] = useState({});
  const [checkedItems, setCheckedItems] = useState({});

  const role = ROLE_MODES[roleMode];
  const answeredCount = Object.keys(answers).length;
  const correctCount = QUIZ_QUESTIONS.filter(
    (q) => answers[q.id] !== undefined && answers[q.id] === q.answer
  ).length;

  const toggleCheck = (id) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const roleCheckedCount = role.checklist.filter((c) => checkedItems[c.id]).length;
  const progressPct = Math.round((roleCheckedCount / role.checklist.length) * 100);

  return (
    <section id="quiz" className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left 7 cols: O/X Interactive Quiz */}
          <div className="lg:col-span-7">
            <div className="flex items-end justify-between gap-3 mb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#3182F6] mb-2">
                  <HelpCircle className="w-4 h-4" />
                  STEP 4 · 총론 실수 방지 O/X 퀴즈
                </span>
                <h2 className="text-[26px] sm:text-[30px] font-extrabold tracking-tight text-[#191F28]">
                  처음 보면 헷갈리는 5가지 포인트
                </h2>
              </div>
              {answeredCount > 0 && (
                <button
                  type="button"
                  onClick={() => setAnswers({})}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F2F4F6] text-[12.5px] font-bold text-[#4E5968] hover:text-[#191F28] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  다시 풀기
                </button>
              )}
            </div>

            <div className="space-y-3.5">
              {QUIZ_QUESTIONS.map((q, idx) => {
                const picked = answers[q.id];
                const isAnswered = picked !== undefined;
                const isCorrect = isAnswered && picked === q.answer;

                return (
                  <div key={q.id} className="toss-card p-5 bg-[#F9FAFB]">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <span className="text-[12px] font-bold text-[#3182F6]">Q{idx + 1} · {q.ref}</span>
                        <p className="text-[15px] font-bold text-[#191F28] leading-snug mt-1">
                          {q.statement}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setAnswers((p) => ({ ...p, [q.id]: true }))}
                          className={`w-11 h-11 rounded-2xl font-extrabold text-[16px] transition-all cursor-pointer ${
                            picked === true
                              ? isCorrect
                                ? 'bg-[#00C471] text-white shadow-sm'
                                : 'bg-[#F04452] text-white shadow-sm'
                              : 'bg-white border border-[#E5E8EB] text-[#333D4B] hover:border-[#3182F6] hover:text-[#3182F6]'
                          }`}
                        >
                          O
                        </button>
                        <button
                          type="button"
                          onClick={() => setAnswers((p) => ({ ...p, [q.id]: false }))}
                          className={`w-11 h-11 rounded-2xl font-extrabold text-[16px] transition-all cursor-pointer ${
                            picked === false
                              ? isCorrect
                                ? 'bg-[#00C471] text-white shadow-sm'
                                : 'bg-[#F04452] text-white shadow-sm'
                              : 'bg-white border border-[#E5E8EB] text-[#333D4B] hover:border-[#3182F6] hover:text-[#3182F6]'
                          }`}
                        >
                          X
                        </button>
                      </div>
                    </div>

                    {isAnswered && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`mt-3.5 p-3.5 rounded-2xl text-[13px] leading-relaxed flex items-start gap-2.5 ${
                          isCorrect
                            ? 'bg-[#E6F9F0] text-[#006B3D]'
                            : 'bg-[#FFEBEE] text-[#B71C1C]'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        )}
                        <span>{q.explanation}</span>
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>

            {answeredCount === QUIZ_QUESTIONS.length && (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-4 p-5 rounded-[22px] bg-[#191F28] text-white flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#3182F6] flex items-center justify-center">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-[16px] font-extrabold">
                      총론 이해도 {correctCount} / {QUIZ_QUESTIONS.length}점 달성!
                    </div>
                    <div className="text-[13px] text-[#B0B8C1]">
                      {correctCount === QUIZ_QUESTIONS.length
                        ? '완벽합니다! 이제 마이스터고 교육과정 총론 마스터이시네요.'
                        : '틀린 문항의 해설을 확인하고 PDF 안내서에서 한 번 더 복습해 보세요.'}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Right 5 cols: Role-specific Interactive Checklist */}
          <div className="lg:col-span-5">
            <div className="toss-card p-6 sm:p-7 bg-[#F9FAFB] sticky top-24">
              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#00A862] mb-2">
                <ClipboardCheck className="w-4 h-4" />
                {role.label} 맞춤형 실행 체크리스트
              </span>
              <h3 className="text-[22px] font-extrabold text-[#191F28] mb-2">
                지금 바로 점검해 볼 6단계
              </h3>
              <p className="text-[13.5px] text-[#4E5968] mb-5">
                상단에서 역할 모드를 바꾸면 교사·학생·산업체별 체크리스트로 자동 전환됩니다.
              </p>

              {/* Progress Bar */}
              <div className="mb-5">
                <div className="flex justify-between text-[13px] font-bold mb-1.5">
                  <span className="text-[#4E5968]">진행률</span>
                  <span className="text-[#3182F6] tabular-nums">
                    {roleCheckedCount} / {role.checklist.length} ({progressPct}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#E5E8EB] overflow-hidden">
                  <motion.div
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.35 }}
                    className="h-full rounded-full bg-[#3182F6]"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                {role.checklist.map((item) => {
                  const checked = !!checkedItems[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleCheck(item.id)}
                      className={`w-full p-4 rounded-2xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                        checked
                          ? 'bg-[#E8F3FF]/60 border-[#3182F6]/30'
                          : 'bg-white border-[#E5E8EB] hover:border-[#3182F6]/50'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                          checked ? 'bg-[#3182F6] text-white' : 'border-2 border-[#D1D6DB] bg-white'
                        }`}
                      >
                        {checked && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </div>
                      <div className="min-w-0">
                        <div
                          className={`text-[14px] font-semibold leading-snug ${
                            checked ? 'line-through text-[#8B95A1]' : 'text-[#191F28]'
                          }`}
                        >
                          {item.title}
                        </div>
                        <span className="inline-block mt-1 text-[11.5px] font-bold text-[#3182F6]">
                          {item.tag}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
