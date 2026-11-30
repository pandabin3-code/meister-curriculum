import React from 'react';
import {
  PlayCircle,
  Download,
  FileCode2,
  Volume2,
  Sparkles,
  CheckCircle2,
  Clock,
  Film,
} from 'lucide-react';

const ROLE_VIDEO_TRACKS = [
  {
    id: 'teacher',
    label: '교사 · 교육과정 담당자용',
    status: 'ready',
    duration: '01:08 · Full HD 1080p',
    title: '68초 만에 끝내는 마이스터고 2022 총론 핵심 브리핑',
    summary:
      '204→192 감축 전환, 일반고 vs 마이스터고(보통 -20▼ / 전문 +80▲), 한국사 감축 불가 스포트라이트, 6대 법정 자율권, 출석 2/3·성취 40% 보장지도와 4단계 실무 체크까지 편안한 BGM과 증감·강조 이펙트 음원으로 완성했습니다.',
    scenes: [
      '00:00~00:06 오프닝 타이틀 & 핵심 요약',
      '00:06~00:16 204→192 · 17→16 · 창체 3영역 감소 모션',
      '00:16~00:27 일반고 vs 마이스터고(보통 -20▼ · 전문 +80▲)',
      '00:27~00:38 192학점 스택 & ★한국사 감축 불가 스포트라이트',
      '00:38~00:48 마이스터고 6대 법정 자율권 벤토',
      '00:48~00:56 출석 2/3 · 성취 40% 듀얼 게이지 & 보장지도',
      '00:56~01:08 교사 4단계 실무 워크플로우 & 아웃트로',
    ],
  },
  {
    id: 'student',
    label: '학생 · 학부모용',
    status: 'spec',
    duration: '기준 문서 완성 · 목표 01:05',
    title: '내 진로로 채우는 192학점 마이스터고 로드맵',
    summary:
      '1~3학년 성장 곡선, 자율이수 30학점(세부·부전공·자격증), 출석 2/3·성취 40% 안심 보장지도, 타교 공동교육과정과 현장실습 흐름을 기준 문서에 8개 씬 타임코드로 설계 완료했습니다.',
    scenes: [
      '00:00~00:15 192학점 졸업 공식 & 블록 조립',
      '00:15~00:34 1·2·3학년 성장 곡선 & 자율이수 30 부전공',
      '00:34~00:52 학점 취득 기준 · 보장지도 · 공동교육과정',
      '00:52~01:05 학생·학부모 3단계 진로 설계 체크',
    ],
  },
  {
    id: 'industry',
    label: '협약 산업체 · 산학협력용',
    status: 'spec',
    duration: '기준 문서 완성 · 목표 01:00',
    title: '현장이 원하는 기술 인재, 교육과정부터 함께',
    summary:
      '총론 Ⅲ-4-카 산업수요 직접 연계 자율권, 기업 참여 4대 법정 통로(위원회·NCS 선별·고시 외 신설·공동 현장실습 평가)를 기준 문서에 7개 씬으로 설계 완료했습니다.',
    scenes: [
      '00:00~00:15 재교육 기간 ▼ · 현장 적응력 ▲ 오프닝 & 총론 Ⅲ-4-카',
      '00:15~00:36 기업 참여 4대 통로 & 고시 외 신설 과목 모프',
      '00:36~00:54 산학 공동 현장실습·평가 & 학교 밖 교육 학점 인정',
      '00:54~01:00 산학협력 파트너십 CTA',
    ],
  },
];

export default function VideoShowcase({ roleMode, onNotify }) {
  const activeTrack =
    ROLE_VIDEO_TRACKS.find((t) => t.id === roleMode) || ROLE_VIDEO_TRACKS[0];

  return (
    <section id="video" className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#3182F6] mb-2">
              <Film className="w-4 h-4" />
              MOTION BRIEFING · 역할별 모션그래픽 영상 &amp; 제작 기준서
            </span>
            <h2 className="text-[28px] sm:text-[36px] font-extrabold tracking-[-0.025em] text-[#191F28] leading-tight">
              증감과 강조가 한눈에 들어오는 모션그래픽 영상
            </h2>
            <p className="text-[15px] text-[#4E5968] mt-2">
              편안한 미니멀 BGM과 증감(▲/▼)·강조(★) 이펙트 음원을 입힌 교사·담당자용 Full HD(1080p) 영상을 바로 시청하고 내려받으세요.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="./videos/teacher-curriculum-motion-2022.mp4"
              download="마이스터고_2022총론_교사담당자_모션그래픽.mp4"
              onClick={() => onNotify?.('교사·담당자용 1080p 모션그래픽 MP4 다운로드를 시작합니다.')}
              className="inline-flex items-center gap-2 px-5 py-3 text-[14px] toss-btn-primary"
            >
              <Download className="w-4 h-4" />
              <span>교사편 MP4 다운로드</span>
            </a>
            <a
              href="./downloads/meister-motion-video-spec-2022.md"
              download="마이스터고_역할별_모션그래픽_제작기준문서.md"
              onClick={() => onNotify?.('역할별 모션그래픽 제작 기준 문서를 다운로드합니다.')}
              className="inline-flex items-center gap-2 px-4 py-3 text-[14px] toss-btn-secondary"
            >
              <FileCode2 className="w-4 h-4 text-[#3182F6]" />
              <span>역할별 기준 문서(.md)</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 cols: Full HD 16:9 Video Player */}
          <div className="lg:col-span-8 toss-card-dark p-3 sm:p-4 overflow-hidden">
            <div className="relative rounded-[18px] overflow-hidden bg-[#070B14] aspect-video">
              <video
                controls
                playsInline
                preload="metadata"
                poster="./videos/teacher-curriculum-poster.jpg"
                className="w-full h-full object-contain"
              >
                <source src="./videos/teacher-curriculum-motion-2022.mp4" type="video/mp4" />
                브라우저가 HTML5 동영상을 지원하지 않습니다. 상단의 MP4 다운로드 버튼을 이용해 주세요.
              </video>
            </div>
            <div className="px-2 pt-4 pb-1 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#3182F6]/25 text-[#93C5FD] text-[12px] font-bold">
                  <PlayCircle className="w-3.5 h-3.5" />
                  교사 · 교육과정 담당자용 (완성본)
                </span>
                <span className="inline-flex items-center gap-1 text-[12.5px] text-[#94A3B8] font-medium">
                  <Volume2 className="w-3.5 h-3.5 text-[#34D399]" />
                  BGM + 증감·강조 이펙트 음원 포함
                </span>
              </div>
              <span className="text-[12.5px] font-bold text-[#CBD5E1] tabular-nums">
                1920×1080 Full HD · 30fps · 01:08
              </span>
            </div>
          </div>

          {/* Right 4 cols: Role Production Spec Summary & Scene Breakdown */}
          <div className="lg:col-span-4 space-y-4">
            <div className="toss-card p-6 bg-[#F9FAFB]">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#3182F6]">
                  <Sparkles className="w-3.5 h-3.5" />
                  {activeTrack.label}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    activeTrack.status === 'ready'
                      ? 'bg-[#E6F9F0] text-[#00874E]'
                      : 'bg-[#E8F3FF] text-[#1B64DA]'
                  }`}
                >
                  {activeTrack.status === 'ready' ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" /> 영상 제작 완료
                    </>
                  ) : (
                    <>
                      <Clock className="w-3 h-3" /> 기준 문서 완료
                    </>
                  )}
                </span>
              </div>

              <h3 className="text-[18px] font-extrabold text-[#191F28] mb-2 leading-snug">
                {activeTrack.title}
              </h3>
              <p className="text-[13px] text-[#4E5968] leading-relaxed mb-4">
                {activeTrack.summary}
              </p>

              <div className="space-y-2 pt-3 border-t border-[#E5E8EB]">
                <div className="text-[12px] font-bold text-[#6B7684] mb-1">씬별 구성 타임라인</div>
                {activeTrack.scenes.map((sc) => (
                  <div
                    key={sc}
                    className="text-[12.5px] font-medium text-[#333D4B] bg-white px-3 py-2 rounded-xl border border-[#E5E8EB]/80"
                  >
                    {sc}
                  </div>
                ))}
              </div>
            </div>

            <div className="toss-card p-5 bg-[#E8F3FF]/50 border-[#3182F6]/20">
              <div className="text-[13px] font-bold text-[#1B64DA] mb-1">
                역할별 3편 통합 제작 기준서 제공
              </div>
              <p className="text-[12.5px] text-[#333D4B] leading-relaxed">
                교사(68초)·학생/학부모(65초)·산업체(60초) 3편의 증감(▲/▼) 모션 언어, 사운드 큐시트, 스토리보드가 기준 문서에 모두 정리되어 있습니다.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
