export type Menu = {
    id: number; // 메뉴 고유 식별자
    name: string; // 메뉴명
    brand: string; // 프랜차이즈 브랜드명
    category: string[]; // 메뉴 카테고리 (예: ["커피", "콜드브루"])
    price: number; // 기본 판매가 (원)
    calories: number; // 1회 제공량 열량 (kcal)
    carbs_g: number; // 탄수화물 함량 (g)
    protein_g: number; // 단백질 함량 (g)
    fat_g: number; // 지방 함량 (g)
    sugar_g: number; // 당류 함량 (g)
    sodium_mg: number; // 나트륨 함량 (mg)
    caffeine_mg: number; // 카페인 함량 (mg)
    temp_option: TempOption | null; // 선택 가능한 온도
    stock: number; // 남은 재고 (0이면 품절)
    image_url: string | null; // 메뉴 이미지 URL
    source_url: string | null; // 원본 출처 페이지 URL
};

// 온도 옵션 (DB 제약조건과 같은 값)
export type TempOption = "HOT" | "ICE" | "BOTH";

export const TEMP_OPTION_LABEL: Record<TempOption, string> = {
    HOT: "HOT",
    ICE: "ICE",
    BOTH: "HOT / ICE",
};

// 폼 입력 항목 이름
export type MenuField = Exclude<keyof Menu, "id">;

// 등록·수정 액션 결과
export type MenuFormState = {
    message: string; // 안내 문구
    errors: Partial<Record<MenuField | "option_group_ids", string>>; // 항목별 오류 문구
};
