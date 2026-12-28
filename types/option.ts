// 관리자 옵션 관리 화면에서 쓰는 타입 (option_groups, options, product_option_groups 테이블)
import type { Option, OptionGroup } from "@/lib/menu-options";

// 옵션 그룹 + 옵션 항목 + 연결된 메뉴 수
export type AdminOptionGroup = OptionGroup & {
    admin_name: string; // 관리용 이름 (손님 화면에는 안 보임, 중복 불가)
    sort_order: number; // 손님 화면 표시 순서
    menu_count: number;
};

// 옵션 그룹을 쓰는 메뉴
export type OptionGroupMenu = { id: number; name: string };

// 저장할 때 서버로 보내는 값
export type OptionInput = Omit<Option, "id"> & {
    id: number | null; // 새로 추가한 항목은 null
};

export type OptionGroupInput = Pick<
    AdminOptionGroup,
    "name" | "admin_name" | "is_required" | "ice_only" | "sort_order"
> & {
    options: OptionInput[];
};

// 저장 결과 (성공하면 그룹 id, 실패하면 안내 문구)
export type SaveOptionGroupResult = { ok: true; id: number } | { ok: false; message: string };
