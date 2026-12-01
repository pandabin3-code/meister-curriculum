import React, { useRef, useState } from 'react';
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
  Volume2,
  VolumeX,
  RotateCcw,
  FileCode2,
  Film,
} from 'lucide-react';
import { ROLE_MODES } from '../data/curriculumData';
import SpotlightCard from './ui/SpotlightCard';
import { AnimatedMetricValue } from './ui/NumberTicker';

const KPI_SPOTLIGHTS = [
  { spot: 'rgba(49, 130, 246, 0.14)', border: 'rgba(49, 130, 246, 0.42)' },
  { spot: 'rgba(0, 196, 113, 0.14)', border: 'rgba(0, 196, 113, 0.42)' },
  { spot: 'rgba(99, 102, 241, 0.14)', border: 'rgba(99, 102, 241, 0.42)' },
];

const ROLE_ICONS = {
  teacher: Briefcase,
  student: GraduationCap,
  industry: Building2,
};

const ROLE_VIDEO_STATUS = {
  teacher: {
    badge: '교사 · 교육과정 담당자용 · 01:08 Full HD · 남성 나레이션',
    desc: '204→192 감축 · 보통 -20▼ / 전문 +80▲ · 한국사 감축 불가 스포트라이트 · 출석 2/3·성취 40% 보장지도 (남성 성우 나레이션 + BGM·SFX)',
  },
  student: {
    badge: '교사편 선공개 재생 중 · 학생/학부모편 기준 문서 완료',
    desc: '학생·학부모용 65초 영상 제작 기준서(8개 씬 스토리보드)가 준비되어 있으며, 현재 메인에서는 교사편(남성 나레이션)을 바로 감상하실 수 있습니다.',
  },
  industry: {
    badge: '교사편 선공개 재생 중 · 산업체편 기준 문서 완료',
    desc: '협약 산업체용 60초 영상 제작 기준서(7개 씬 스토리보드)가 준비되어 있으며, 현재 메인에서는 교사편(남성 나레이션)을 바로 감상하실 수 있습니다.',
  },
};

export default function HeroSection({ roleMode, setRoleMode, onNotify }) {
  const active = ROLE_MODES[roleMode];
  const videoStatus = ROLE_VIDEO_STATUS[roleMode] || ROLE_VIDEO_STATUS.teacher;
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);

  const handleToggleSoundFromStart = () => {
    const v = videoRef.current;
    if (!v) return;
    if (isMuted) {
      v.muted = false;
      v.currentTime = 0;
      v.play().catch(() => {});
      setIsMuted(false);
      onNotify?.('남성 나레이션과 BGM·이펙트 음원을 켜고 처음부터 재생합니다.');
    } else {
      v.muted = true;
      setIsMuted(true);
    }
  };

  const handleReplayWithSound = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = false;
    v.currentTime = 0;
    v.play().catch(() => {});
    setIsMuted(false);
  };

  return (
    <section id="top" className="relative overflow-hidden bg-gradient-to-b from-[#F9FAFB] via-white to-white pt-8 pb-20 sm:pt-12 sm:pb-24">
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
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E8F3FF] text-[#1B64DA] text-[13px] font-semibold mb-6"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>교육부 고시 제2022-33호 · 산업수요 맞춤형 고등학교(마이스터고) 기준 반영</span>
        </motion.div>

        {/* Toss Segmented Role Switcher */}
        <div className="flex justify-center mb-7">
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
            <p className="text-[14px] font-bold text-[#3182F6] tracking-tight mb-2.5">{active.badge}</p>
            <h1 className="text-[32px] sm:text-[48px] font-extrabold tracking-[-0.03em] text-[#191F28] leading-[1.2] mb-4">
              {active.heroTitle[0]}
              <br />
              <span className="text-[#3182F6]">{active.heroTitle[1]}</span>
            </h1>
            <p className="max-w-2xl mx-auto text-[15.5px] sm:text-[17.5px] text-[#4E5968] leading-[1.65] font-normal mb-7">
              {active.heroSubtitle}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Primary Action CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10">
          <a
            href="#designer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-[15.5px] toss-btn-primary"
          >
            <span>3개년 교육과정 직접 설계하기</span>
            <ArrowRight className="w-5 h-5" />
          </a>
          <a
            href="./downloads/meister-curriculum-guide-2022.pdf"
            download="마이스터고_맞춤형_교육과정_안내서_2022.pdf"
            onClick={() => onNotify?.('마이스터고 맞춤형 교육과정 안내서 PDF 다운로드를 시작합니다.')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-[15.5px] toss-btn-secondary"
          >
            <Download className="w-4 h-4 text-[#3182F6]" />
            <span>안내서 PDF 다운로드</span>
          </a>
          <a
            href="./presentation.html"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-[15.5px] rounded-[16px] font-semibold border border-[#3182F6]/25 bg-[#E8F3FF]/60 text-[#1B64DA] hover:bg-[#E8F3FF] transition-all active:scale-[0.97]"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>모션 발표자료 실행</span>
          </a>
        </div>

        {/* MAIN HERO EMBEDDED MOTION-GRAPHICS VIDEO PLAYER */}
        <motion.div
          id="video"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="toss-card-dark p-3 sm:p-4 mb-10 text-left shadow-[0_24px_64px_rgba(15,23,42,0.22)]"
        >
          {/* Top Video Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#3182F6]/25 text-[#93C5FD] text-[12px] font-bold">
                <Film className="w-3.5 h-3.5" />
                {videoStatus.badge}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[12px] font-semibold text-[#34D399]">
                ● 메인 자동재생 중
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleSoundFromStart}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12.5px] font-bold transition-all cursor-pointer ${
                  isMuted
                    ? 'bg-[#3182F6] hover:bg-[#1B64DA] text-white shadow-sm'
                    : 'bg-[#00C471]/20 text-[#34D399] border border-[#00C471]/40 hover:bg-[#00C471]/30'
                }`}
              >
                {isMuted ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>소리 켜고 처음부터 보기 (남성 나레이션 + BGM)</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>소리 켜짐 · 음소거</span>
                  </>
                )}
              </button>

              {!isMuted && (
                <button
                  type="button"
                  onClick={handleReplayWithSound}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[#E2E8F0] text-[12px] font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>다시 보기</span>
                </button>
              )}
            </div>
          </div>

          {/* 16:9 Main Autoplay Video Viewport */}
          <div className="relative rounded-[18px] overflow-hidden bg-[#070B14] aspect-video border border-white/10">
            <video
              ref={videoRef}
              autoPlay
              muted
              loop
              playsInline
              controls
              preload="auto"
              poster="./videos/teacher-curriculum-poster.jpg"
              onVolumeChange={(e) => setIsMuted(e.currentTarget.muted)}
              className="w-full h-full object-contain"
            >
              <source src="./videos/teacher-curriculum-motion-2022-narrated-male.mp4" type="video/mp4" />
              브라우저가 HTML5 동영상을 지원하지 않습니다. 아래 MP4 다운로드 버튼을 이용해 주세요.
            </video>
          </div>

          {/* Bottom Video Action Footer */}
          <div className="px-2 pt-3.5 pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-[12.5px] text-[#B0B8C1] leading-relaxed">
              {videoStatus.desc}
            </p>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href="./videos/teacher-curriculum-motion-2022-narrated-male.mp4"
                download="마이스터고_2022총론_교사담당자_남성나레이션.mp4"
                onClick={() => onNotify?.('교사·담당자용 1080p 모션그래픽(남성 나레이션) MP4 다운로드를 시작합니다.')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[12.5px] font-bold transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#60A5FA]" />
                <span>MP4 저장 (나레이션)</span>
              </a>
              <a
                href="./downloads/meister-motion-video-spec-2022.md"
                download="마이스터고_역할별_모션그래픽_제작기준문서.md"
                onClick={() => onNotify?.('역할별 모션그래픽 제작 기준 문서를 다운로드합니다.')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#CBD5E1] text-[12.5px] font-semibold transition-colors"
              >
                <FileCode2 className="w-3.5 h-3.5 text-[#34D399]" />
                <span>역할별 제작 기준서</span>
              </a>
            </div>
          </div>
        </motion.div>

        {/* 3 Toss KPI Highlight Cards with React Bits Spotlight & Magic UI NumberTicker */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 text-left">
          {active.highlights.map((item, idx) => {
            const glow = KPI_SPOTLIGHTS[idx % KPI_SPOTLIGHTS.length];
            return (
              <motion.div
                key={`${roleMode}-${idx}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06, duration: 0.35 }}
              >
                <SpotlightCard
                  spotlightColor={glow.spot}
                  borderColor={glow.border}
                  className="toss-card toss-card-hover p-6 h-full"
                >
                  <div className="text-[13px] font-semibold text-[#6B7684] mb-1.5">{item.label}</div>
                  <div className="text-[28px] font-extrabold tracking-tight text-[#191F28] tabular-nums mb-1.5">
                    <AnimatedMetricValue text={item.value} />
                  </div>
                  <div className="text-[14px] text-[#4E5968] leading-snug">{item.desc}</div>
                </SpotlightCard>
              </motion.div>
            );
          })}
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
