// 메뉴 옵션 타입과 계산 (화면과 서버가 함께 사용, 옵션 데이터는 DB에서 조회)
import type { Menu } from "@/types/menu";

export type Temp = "HOT" | "ICE";

// options 테이블
export type Option = {
    id: number;
    name: string; // 버튼 문구
    summary: string | null; // 저장용 문구 (없으면 name)
    charge: number; // 추가금 (원)
    is_default: boolean;
    max_quantity: number;
};

// option_groups 테이블 + 선택지
export type OptionGroup = {
    id: number;
    name: string;
    is_required: boolean;
    ice_only: boolean; // ICE일 때만 표시
    options: Option[];
};

// 손님이 화면에서 고른 값 (장바구니에 담을 때 서버로 전달, DB 테이블 아님)
export type MenuSelection = {
    temp: Temp | null; // 선택한 온도 (온도 옵션이 없는 메뉴는 null)
    optionQuantities: Record<number, number>; // 옵션별 개수 { 옵션 id: 개수 }
    request: string; // 요청 사항
    quantity: number; // 음료 수량
};

export const MAX_QUANTITY = 99; // DB 제약조건과 같은 값
export const MAX_REQUEST_LENGTH = 50;
export const MAX_CHARGE = 1_000_000; // 추가 금액 상한 (원)
export const MAX_SORT_ORDER = 99; // 옵션 그룹 표시 순서 상한

// 선택 가능한 온도
export function getTemps(tempOption: Menu["temp_option"]): Temp[] {
    if (!tempOption) return [];
    return tempOption === "BOTH" ? ["HOT", "ICE"] : [tempOption];
}

export function isGroupVisible(group: OptionGroup, temp: Temp | null) {
    return !group.ice_only || temp === "ICE";
}

// 관리자 화면용 그룹 설명. 예) "필수 · 단일 선택", "선택 · 수량 (최대 3) · ICE만"
export function getGroupSummary({ is_required, ice_only, options }: OptionGroup) {
    const maxQuantity = Math.max(1, ...options.map(option => option.max_quantity));
    const rule = is_required
        ? "필수 · 단일 선택"
        : maxQuantity > 1
          ? `선택 · 수량 (최대 ${maxQuantity})`
          : "선택 · 다중 선택";
    return ice_only ? `${rule} · ICE만` : rule;
}

// 기본 선택지(is_default)를 1개씩 고른 상태
export function getDefaultQuantities(groups: OptionGroup[]): MenuSelection["optionQuantities"] {
    return Object.fromEntries(
        groups
            .flatMap(group => group.options)
            .filter(option => option.is_default)
            .map(option => [option.id, 1]),
    );
}

const isIntegerBetween = (value: unknown, min: number, max: number) =>
    Number.isInteger(value) && (value as number) >= min && (value as number) <= max;

// 선택값 검증 + 추가금 계산 (잘못된 값이면 null)
export function resolveOptions(
    tempOption: Menu["temp_option"],
    groups: OptionGroup[],
    { temp, optionQuantities }: Pick<MenuSelection, "temp" | "optionQuantities">,
) {
    const temps = getTemps(tempOption);
    if (temps.length > 0 && (!temp || !temps.includes(temp))) return null;

    const options: string[] = temps.length > 0 && temp ? [temp] : [];
    let optionPrice = 0;

    for (const group of groups) {
        if (!isGroupVisible(group, temp)) continue;
        let selectedCount = 0;

        for (const option of group.options) {
            const count = optionQuantities[option.id] ?? 0;
            if (!isIntegerBetween(count, 0, option.max_quantity)) return null;
            if (count === 0) continue;

            const label = option.summary ?? option.name;
            options.push(option.max_quantity > 1 ? `${label} +${count}` : label);
            optionPrice += option.charge * count;
            selectedCount += 1;
        }

        // 필수 그룹은 정확히 1개 선택
        if (group.is_required && selectedCount !== 1) return null;
    }

    return { options, optionPrice };
}

export function isValidQuantity(quantity: unknown) {
    return isIntegerBetween(quantity, 1, MAX_QUANTITY);
}
