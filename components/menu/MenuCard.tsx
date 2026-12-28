import Link from "next/link";
import MenuCardImage from "@/components/menu/MenuCardImage";
import Card from "@/components/ui/Card";
import { getHotImageUrl } from "@/lib/menu-images";
import type { Menu } from "@/types/menu";

type MenuCardProps = {
    menu: Pick<Menu, "id" | "name" | "brand" | "price" | "calories" | "image_url" | "temp_option">;
    temp?: "hot" | "ice"; // 상세에서 먼저 선택할 온도
};

export default function MenuCard({ menu, temp }: MenuCardProps) {
    const hotImageUrl = getHotImageUrl(menu.image_url, menu.temp_option);

    return (
        <Link href={`/menu/${menu.id}${temp ? `?temp=${temp}` : ""}`} className="group block">
            <Card padding="none" className="overflow-hidden transition-shadow duration-300 group-hover:shadow-md">
                <MenuCardImage imageUrl={menu.image_url} hotImageUrl={hotImageUrl} alt={menu.name} />
                <div className="p-3">
                    <p className="text-xs text-[#5E6472]">{menu.brand}</p>
                    <h3 className="mt-1 truncate text-sm font-medium text-[#151821]">{menu.name}</h3>
                    <div className="mt-2 flex items-baseline justify-between">
                        <p className="text-base font-bold text-[#151821]">{menu.price.toLocaleString()}원</p>
                        <p className="text-xs text-gray-400">{menu.calories.toLocaleString()}kcal</p>
                    </div>
                </div>
            </Card>
        </Link>
    );
}
