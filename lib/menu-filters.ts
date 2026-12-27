// 메뉴 목록 필터(카테고리·정렬)에 쓰는 고정값
// value: URL 쿼리에 쓰는 값 / label: 화면에 보여줄 이름 / dbValue: products.category 배열에 들어있는 값

export const CATEGORIES = [
    { value: "all", label: "전체" },
    { value: "coffee", label: "커피/콜드브루", dbValue: "커피" },
    { value: "frappe", label: "프라페/스무디", dbValue: "프라페" },
    { value: "beverage", label: "베버리지", dbValue: "베버리지" },
    { value: "ade", label: "에이드/주스", dbValue: "에이드" },
] as const;

// 메뉴 등록·수정용 카테고리 [대분류, 소분류]
export const MENU_CATEGORIES: readonly string[][] = [
    ["커피", "아메리카노·콜드브루"],
    ["커피", "라떼"],
    ["음료", "라떼"],
    ["음료", "밀크티"],
    ["티", "차"],
    ["에이드·주스", "에이드"],
    ["에이드·주스", "주스"],
    ["프라페·스무디", "프라페"],
    ["프라페·스무디", "스무디"],
];

export type CategoryValue = (typeof CATEGORIES)[number]["value"];

export const SORT_OPTIONS = [
    { value: "recommended", label: "추천순" },
    { value: "popular", label: "인기순" },
    { value: "price_desc", label: "가격높은순" },
    { value: "price_asc", label: "가격낮은순" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];

// URL에서 받은 값이 목록에 없으면 기본값으로 처리
export function parseCategory(value?: string): CategoryValue {
    return CATEGORIES.some(c => c.value === value) ? (value as CategoryValue) : "all";
}

export function parseSort(value?: string): SortValue {
    return SORT_OPTIONS.some(s => s.value === value) ? (value as SortValue) : "recommended";
}
