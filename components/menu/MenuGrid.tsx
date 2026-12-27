// 메뉴 카드 목록
import MenuCard from "@/components/menu/MenuCard";
import type { Menu } from "@/types/menu";

type MenuGridProps = {
    menus: Menu[];
    columns?: 3 | 4; // 한 줄 상품 수
    temp?: "hot" | "ice"; // 상세에서 먼저 선택할 온도
};

const columnsClass = {
    3: "grid-cols-3",
    4: "grid-cols-2 md:grid-cols-4",
};

export default function MenuGrid({ menus, columns = 4, temp }: MenuGridProps) {
    return (
        <div className={`grid gap-4 ${columnsClass[columns]}`}>
            {menus.map(menu => (
                <MenuCard key={menu.id} menu={menu} temp={temp} />
            ))}
        </div>
    );
}
