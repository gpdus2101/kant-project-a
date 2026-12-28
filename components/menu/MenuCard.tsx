/**
 * [파일 역할]
 * 개별 메뉴의 대표 이미지·브랜드·이름·가격·열량을 카드 형태로 표시하는 공용 Server Component다.
 * - 사용처: 메뉴 목록(/menu), 홈(/home) — MenuGrid를 통해 일괄 렌더링된다.
 * - 클라이언트 상태(HOT 이미지 로드 실패 방어)는 MenuCardImage로 위임해 이 컴포넌트는 서버에 유지한다.
 */

import Link from "next/link";
import MenuCardImage from "@/components/menu/MenuCardImage";
import Card from "@/components/ui/Card";
import { getHotImageUrl } from "@/lib/menu-images";
import type { Menu } from "@/types/menu";

type MenuCardProps = {
    // BOTH 메뉴의 호버용 HOT 이미지 경로를 계산하기 위해 temp_option을 함께 받는다.
    menu: Pick<Menu, "id" | "name" | "brand" | "price" | "calories" | "image_url" | "temp_option" | "stock">;
};

export default function MenuCard({ menu }: MenuCardProps) {
    // 서버에서 미리 HOT 이미지 경로를 도출해 클라이언트에 문자열(또는 null)만 전달한다.
    const hotImageUrl = getHotImageUrl(menu.image_url, menu.temp_option);

    return (
        // group 클래스로 카드 전체 호버·포커스 상태를 하위 MenuCardImage의 이미지 전환·확대에 전파한다.
        <Link href={`/menu/${menu.id}`} className="group block">
            <Card padding="none" className="overflow-hidden transition-shadow duration-300 group-hover:shadow-md">
                <MenuCardImage
                    imageUrl={menu.image_url}
                    hotImageUrl={hotImageUrl}
                    soldOut={menu.stock === 0}
                    alt={menu.name}
                />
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
