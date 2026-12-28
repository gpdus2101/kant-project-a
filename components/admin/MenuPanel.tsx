// 메뉴 패널 (menu가 있으면 상세, 없으면 등록)
import Link from "next/link";
import MenuForm from "@/components/admin/MenuForm";
import Card from "@/components/ui/Card";
import type { Menu } from "@/types/menu";
import type { AdminOptionGroup } from "@/types/option";

type MenuPanelProps = {
    menu?: Menu;
    optionGroups: AdminOptionGroup[]; // 고를 수 있는 옵션 그룹 전체
    linkedGroupIds: number[]; // 이 메뉴에 연결된 옵션 그룹 id
    closeHref: string; // 닫을 때 이동할 주소
};

export default function MenuPanel({ menu, optionGroups, linkedGroupIds, closeHref }: MenuPanelProps) {
    return (
        <Card className="flex flex-col gap-6">
            <header className="flex items-center gap-2 border-b border-[#e3e6ec] pb-4">
                <h2 className="text-lg font-bold text-[#151821]">{menu ? `메뉴 상세 · ${menu.id}` : "메뉴 등록"}</h2>
                <Link
                    href={closeHref}
                    scroll={false}
                    aria-label={menu ? "메뉴 상세 닫기" : "메뉴 등록 닫기"}
                    className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg text-[#5E6472] hover:bg-gray-100"
                >
                    ✕
                </Link>
            </header>

            <MenuForm
                menu={menu}
                optionGroups={optionGroups}
                linkedGroupIds={linkedGroupIds}
                closeHref={closeHref}
            />
        </Card>
    );
}
