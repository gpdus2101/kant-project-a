/**
 * [컴포넌트 역할]
 * 현재 수량(value)과 최소·최대 범위(기본 1~99)를 받아 −/+ 버튼으로 수량을 조절하는 공용 UI.
 * - 내부에 useState를 두지 않고 value와 onChange를 부모로부터 전달받는 "제어 컴포넌트"로 설계하여,
 *   메뉴 상세(로컬 state 변경)와 장바구니(서버 액션 DB 업데이트) 양쪽에서 모두 재사용할 수 있다.
 */
"use client";

type QuantityStepperProps = {
  value: number; // 현재 표시할 수량
  onChange: (next: number) => void; // −/+ 클릭 시 변경된 다음 수량을 부모에 알리는 콜백
  min?: number; // 최소 허용 수량 (기본값 1)
  max?: number; // 최대 허용 수량 (기본값 99, DB CHECK 제약조건과 동일)
  disabled?: boolean; // 서버 요청 처리 중일 때 버튼을 일시 잠그기 위한 플래그
  label?: string; // 스크린리더용 이름 (기본값 "수량")
};

export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  disabled = false,
  label = "수량",
}: QuantityStepperProps) {
  // 최소·최대 경계에 도달했는지 미리 계산해 각 방향 버튼을 비활성화한다.
  const isMin = value <= min;
  const isMax = value >= max;

  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center rounded-lg border border-[#D7DBE3] bg-white"
    >
      {/* 수량 감소(−) 버튼: min 이하로 내려가지 않도록 disabled + Math.max 이중 방어 */}
      <button
        type="button"
        aria-label={`${label} 감소`}
        disabled={disabled || isMin}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="flex h-8 w-8 cursor-pointer items-center justify-center text-sm font-medium text-[#151821] transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        −
      </button>

      {/* 현재 수량 표시: tabular-nums로 숫자 자릿수가 바뀌어도 버튼 너비가 흔들리지 않게 고정 */}
      <span
        aria-live="polite"
        className="min-w-8 px-1 text-center text-sm font-medium text-[#151821] tabular-nums"
      >
        {value}
      </span>

      {/* 수량 증가(+) 버튼: max 이상으로 올라가지 않도록 disabled + Math.min 이중 방어 */}
      <button
        type="button"
        aria-label={`${label} 증가`}
        disabled={disabled || isMax}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="flex h-8 w-8 cursor-pointer items-center justify-center text-sm font-medium text-[#151821] transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}
