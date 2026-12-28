import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import MenuOptionForm from "@/components/menu/MenuOptionForm";
import Loading from "@/components/ui/Loading";
import { getMenu, getMenuOptionGroups } from "@/lib/menus";
import type { Menu } from "@/types/menu";

const NUTRITION_FIELDS = [
    { key: "calories", label: "열량", unit: "kcal" },
    { key: "carbs_g", label: "탄수화물", unit: "g" },
    { key: "protein_g", label: "단백질", unit: "g" },
    { key: "fat_g", label: "지방", unit: "g" },
    { key: "sugar_g", label: "당류", unit: "g" },
    { key: "sodium_mg", label: "나트륨", unit: "mg" },
    { key: "caffeine_mg", label: "카페인", unit: "mg" },
] as const satisfies readonly { key: keyof Menu; label: string; unit: string }[];

// 메뉴 상세 페이지
export default function ShopMenuIdPage({ params, searchParams }: PageProps<"/menu/[id]">) {
    return (
        <Suspense fallback={<Loading message="메뉴를 불러오는 중입니다." />}>
            <MenuDetail params={params} searchParams={searchParams} />
        </Suspense>
    );
}

async function MenuDetail({ params, searchParams }: PageProps<"/menu/[id]">) {
    const [{ id }, { temp }] = await Promise.all([params, searchParams]);
    const menu = /^\d{1,9}$/.test(id) ? await getMenu(Number(id)) : undefined;
    if (!menu) notFound();
    const groups = await getMenuOptionGroups(menu.id);

    const category = menu.category[0];

    return (
        <>
            <nav aria-label="현재 위치" className="mb-4 text-[13px] text-[#5E6472]">
                <ol className="flex flex-wrap gap-1.5">
                    <li>
                        <Link href="/menu" className="hover:underline">
                            메뉴
                        </Link>
                    </li>
                    {category && (
                        <li className="flex gap-1.5">
                            <span aria-hidden="true">›</span>
                            <Link href={`/menu?${new URLSearchParams({ category })}`} className="hover:underline">
                                {category}
                            </Link>
                        </li>
                    )}
                    <li className="flex gap-1.5" aria-current="page">
                        <span aria-hidden="true">›</span>
                        {menu.name}
                    </li>
                </ol>
            </nav>

            <div className="grid items-start gap-10 md:grid-cols-[9fr_11fr]">
                <div className="flex flex-col gap-4">
                    <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                        {menu.image_url ? (
                            <Image
                                src={menu.image_url}
                                alt={menu.name}
                                fill
                                unoptimized
                                sizes="(max-width: 768px) 100vw, 45vw"
                                className="object-cover"
                            />
                        ) : (
                            <span className="text-sm text-gray-500">이미지 준비 중</span>
                        )}
                        {menu.stock === 0 && (
                            <span className="absolute inset-0 flex items-center justify-center bg-white/65">
                                <span className="rounded-full bg-[#151821] px-6 py-2 text-lg font-bold text-white">
                                    품절
                                </span>
                            </span>
                        )}
                    </div>

                    <details className="rounded-lg border border-gray-200 px-4 text-sm">
                        <summary className="cursor-pointer py-3.5 text-[#151821]">영양 정보</summary>
                        <dl className="border-t border-gray-200 py-3">
                            {NUTRITION_FIELDS.map(({ key, label, unit }) => (
                                <div key={key} className="flex justify-between py-1.5">
                                    <dt className="text-[#5E6472]">{label}</dt>
                                    <dd className="text-[#151821]">
                                        {menu[key] ?? "-"} {unit}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                        <p className="pb-3 text-xs text-[#5E6472]">옵션을 변경하면 실제 수치와 다를 수 있습니다.</p>
                    </details>
                </div>

                <div>
                    <p className="text-sm text-[#5E6472]">{menu.brand}</p>
                    <h1 className="mt-1 text-3xl font-bold text-[#151821]">{menu.name}</h1>
                    <p className="mt-3 text-xl font-bold text-[#151821]">
                        기본가 {menu.price.toLocaleString("ko-KR")}원
                    </p>

                    {/* key가 바뀌면 선택한 옵션 초기화 */}
                    <MenuOptionForm
                        key={`${menu.id}-${temp}`}
                        defaultTemp={temp === "hot" ? "HOT" : temp === "ice" ? "ICE" : undefined}
                        groups={groups}
                        menu={{
                            id: menu.id,
                            price: menu.price,
                            temp_option: menu.temp_option,
                            stock: menu.stock,
                        }}
                    />
                </div>
            </div>
        </>
    );
}
