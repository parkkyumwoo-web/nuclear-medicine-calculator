"use client";

import { useState } from "react";

export default function Disclaimer() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50 text-sm text-amber-800 overflow-hidden transition-all duration-300">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2">
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} className="text-amber-500 flex-shrink-0">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
          <span className="font-semibold">면책 조항</span>
        </div>
        <svg
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          className={`text-amber-400 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>
      {expanded && (
        <div className="px-4 pb-4 animate-fade-in">
          <p className="text-amber-700 leading-relaxed">
            본 정보는 일반적인 참고 목적으로만 제공되며, 의료적 판단을 대체하지 않습니다.
            실제 방사선 안전 관련 결정은 반드시 담당 의료진과 상의하시기 바랍니다.
            계산값은 이상적인 점선원 모델에 기반한 추정치입니다.
            유효반감기 보정은 일반적 인구 통계에 기반한 근사치이며, 개별 환자의 실제 배설 속도와 다를 수 있습니다.
          </p>
        </div>
      )}
    </div>
  );
}
