import Image from "next/image";
import Link from "next/link";
import Card from "@/components/ui/Card";
import type { Menu } from "@/types/menu";

type MenuCardProps = {
    menu: Pick<Menu, "id" | "name" | "brand" | "price" | "calories" | "image_url">;
};

export default function MenuCard({ menu }: MenuCardProps) {
    return (
        <Link href={`/menu/${menu.id}`} className="group block">
            <Card padding="none" className="overflow-hidden transition-shadow duration-300 group-hover:shadow-md">
                <div className="relative aspect-square bg-gray-50">
                    {menu.image_url && (
                        <Image
                            src={menu.image_url}
                            alt={menu.name}
                            fill
                            unoptimized
                            sizes="(max-width: 768px) 50vw, 25vw"
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                    )}
                </div>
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
