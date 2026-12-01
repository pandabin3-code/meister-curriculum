import React from 'react';
import {
  FileText,
  Download,
  Play,
  FileSpreadsheet,
  Sparkles,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import SpotlightCard from './ui/SpotlightCard';

export default function DownloadHub({ onNotify }) {
  return (
    <section id="downloads" className="py-20 bg-[#F2F4F6]">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#3182F6] mb-2">
            <Download className="w-4 h-4" />
            STEP 5 · 마이스터고 맞춤형 안내서 & 발표 패키지
          </span>
          <h2 className="text-[28px] sm:text-[36px] font-extrabold tracking-[-0.025em] text-[#191F28] leading-tight">
            연수·설명회·교육과정 위원회에 바로 쓰세요
          </h2>
          <p className="text-[15px] text-[#4E5968] mt-2">
            마이스터고 맞춤형 교육과정 안내서 PDF와 모션그래픽 발표 HTML을 클릭 한 번으로 열거나 내려받을 수 있습니다.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Primary Featured Card: Meister HS Curriculum Guide PDF */}
          <SpotlightCard
            spotlightColor="rgba(49, 130, 246, 0.13)"
            borderColor="rgba(49, 130, 246, 0.42)"
            className="lg:col-span-7 toss-card toss-card-hover p-7 sm:p-8 bg-white border-[#3182F6]/20"
          >
            <div className="h-full flex flex-col justify-between relative">
              <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-[#3182F6]/[0.06] pointer-events-none" />
              <div>
              <div className="flex items-center justify-between gap-3 mb-5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F3FF] text-[#1B64DA] text-[12px] font-bold">
                  <FileText className="w-3.5 h-3.5" />
                  핵심 배포 자료 · PDF 핸드북
                </span>
                <span className="text-[12px] font-semibold text-[#8B95A1]">A4 인쇄 최적화 · 2022 총론 기준</span>
              </div>

              <h3 className="text-[24px] sm:text-[26px] font-extrabold text-[#191F28] tracking-tight mb-3">
                2022 개정 마이스터고 맞춤형
                <br />
                교육과정 총론 분석 · 설계 안내서
              </h3>
              <p className="text-[14.5px] text-[#4E5968] leading-relaxed mb-6">
                교육과정 총론을 처음 접하는 교사, 학생·학부모, 협약 산업체 담당자 모두를 위해 핵심 기준만 시각적으로 정리한 공식 배포용 PDF 안내서입니다.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-7">
                {[
                  '192학점(64+80+30+18) 한눈에 보기',
                  '일반고 vs 마이스터고 & 2015 vs 2022 비교표',
                  '마이스터고 6대 법정 자율권 & 특례 조항',
                  '3대 대표 학과 6학기 표준 편제 모델',
                  '출석 2/3 · 성취율 40% & 보장지도 가이드',
                  '교사 · 학생 · 산업체 역할별 실행 체크리스트',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-[13.5px] font-medium text-[#333D4B]">
                    <CheckCircle2 className="w-4 h-4 text-[#00A862] shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="./downloads/meister-curriculum-guide-2022.pdf"
                download="마이스터고_맞춤형_교육과정_안내서_2022.pdf"
                onClick={() => onNotify?.('마이스터고 맞춤형 교육과정 안내서 PDF 다운로드를 시작합니다.')}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-[15px] toss-btn-primary"
              >
                <Download className="w-4 h-4" />
                <span>PDF 안내서 다운로드</span>
              </a>
              <a
                href="./downloads/meister-curriculum-guide-2022.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 text-[14.5px] toss-btn-secondary"
              >
                <ExternalLink className="w-4 h-4" />
                <span>브라우저로 미리보기</span>
              </a>
            </div>
            </div>
          </SpotlightCard>

          {/* Right Column: Motion Presentation HTML + CSV Template */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Motion Graphics Presentation HTML */}
            <div className="toss-card-dark p-6 sm:p-7 relative overflow-hidden flex-1 flex flex-col justify-between">
              <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-[#3182F6]/25 blur-2xl pointer-events-none" />
              <div className="relative">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#3182F6]/25 text-[#93C5FD] text-[12px] font-bold mb-4">
                  <Sparkles className="w-3.5 h-3.5" />
                  모션그래픽 발표용 HTML · 10슬라이드
                </div>
                <h3 className="text-[21px] font-extrabold tracking-tight mb-2">
                  키노트급 모션그래픽 발표 자료
                </h3>
                <p className="text-[13.5px] text-[#B0B8C1] leading-relaxed mb-5">
                  키보드(←/→/Space/F)와 슬라이드 그리드(G)를 지원하는 독립형 인터랙티브 HTML 발표 자료입니다. 연수·입학설명회·교육과정 협의회에서 바로 발표해 보세요.
                </p>
              </div>

              <div className="relative flex flex-wrap gap-2.5">
                <a
                  href="./presentation.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#3182F6] hover:bg-[#1B64DA] text-white text-[14px] font-bold transition-all active:scale-[0.97]"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>발표 자료 바로 열기</span>
                </a>
                <a
                  href="./presentation.html"
                  download="마이스터고_2022교육과정_모션발표자료.html"
                  onClick={() => onNotify?.('독립형 모션그래픽 발표 HTML 파일을 다운로드합니다.')}
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-[13.5px] font-semibold transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>HTML 저장</span>
                </a>
              </div>
            </div>

            {/* Excel CSV Standard Template */}
            <SpotlightCard
              spotlightColor="rgba(0, 196, 113, 0.12)"
              borderColor="rgba(0, 196, 113, 0.40)"
              className="toss-card toss-card-hover p-6 bg-white"
            >
              <div className="h-full flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F9F0] text-[#00874E] text-[12px] font-bold mb-3">
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    실무 시트 · Excel / CSV
                  </div>
                  <h3 className="text-[18px] font-extrabold text-[#191F28] mb-1.5">
                    3개년 교육과정 편제표 표준 템플릿
                  </h3>
                  <p className="text-[13.5px] text-[#4E5968] leading-relaxed mb-4">
                    AI·SW, 반도체·전자, 스마트기계·로봇 3개 학과의 192학점 표준 편제표가 담긴 엑셀 호환 템플릿입니다.
                  </p>
                </div>
                <a
                  href="./downloads/meister-curriculum-template-2022.csv"
                  download="마이스터고_3개년_교육과정_편제표_표준템플릿.csv"
                  onClick={() => onNotify?.('3개년 교육과정 편제표 표준 CSV 템플릿을 다운로드합니다.')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-[14px] toss-btn-secondary w-full"
                >
                  <Download className="w-4 h-4 text-[#00A862]" />
                  <span>표준 편제표 템플릿(.csv) 다운로드</span>
                </a>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </div>
    </section>
  );
}
