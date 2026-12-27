import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import BanbanBanner from "@/public/images/banban-banner.png";
import MarkQuestionSeen from "@/components/balance/MarkQuestionSeen";
import MenuGrid from "@/components/menu/MenuGrid";
import PromoBanner from "@/components/menu/PromoBanner";
import { FIRST_QUESTION_HREF } from "@/lib/balance";
import { getNewMenus, getRecommendedMenus } from "@/lib/menus";
import type { Menu } from "@/types/menu";

const SECTION_MENU_COUNT = 3;

type MenuSectionProps = {
    title: string;
    description: string;
    getMenus: (limit: number) => Promise<Menu[]>;
};

async function SectionMenus({ getMenus }: Pick<MenuSectionProps, "getMenus">) {
    const menus = await getMenus(SECTION_MENU_COUNT);
    if (menus.length === 0) return <p className="py-20 text-center text-gray-500">등록된 메뉴가 없습니다.</p>;
    return <MenuGrid menus={menus} columns={3} />;
}

function SectionSkeleton() {
    return (
        <div className="grid grid-cols-3 gap-4">
            {Array.from({ length: SECTION_MENU_COUNT }, (_, i) => (
                <div key={i} className="rounded-lg bg-gray-100 pb-24">
                    <div className="aspect-square" />
                </div>
            ))}
        </div>
    );
}

function MenuSection({ title, description, getMenus }: MenuSectionProps) {
    return (
        <section className="mx-auto w-full max-w-6xl px-4 py-14">
            <div className="mb-6 flex items-end justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-[#151821]">{title}</h2>
                    <p className="mt-1 text-sm text-[#5E6472]">{description}</p>
                </div>
                <Link href="/menu" className="shrink-0 text-sm text-[#5E6472] hover:text-(--color-main)">
                    전체 메뉴 보기
                </Link>
            </div>
            <Suspense fallback={<SectionSkeleton />}>
                <SectionMenus getMenus={getMenus} />
            </Suspense>
        </section>
    );
}

// 홈(/home)
export default function ShopHomePage() {
    return (
        <>
            <MarkQuestionSeen />
            <Link href="/menu" className="block">
                <Image
                    src={BanbanBanner}
                    sizes="100vw"
                    className="w-full h-auto"
                    alt="내 옵션 고르기 - 메뉴 보기"
                    placeholder="blur"
                />
            </Link>

            <Link
                href={FIRST_QUESTION_HREF}
                className="block bg-[#2A1510] px-4 py-4 text-center text-sm font-medium text-[#F6DDB8] hover:underline md:text-base"
            >
                뭐 마실지 고민된다면? 반반 질문으로 추천받기
            </Link>

            <MenuSection title="신메뉴" description="새로 나온 메뉴를 만나보세요." getMenus={getNewMenus} />

            <PromoBanner
                theme="pink"
                href={`/menu?${new URLSearchParams({ category: "프라페·스무디" })}`}
                title="시원하게, 반반하게."
                description="프라페와 스무디를 한자리에 모았어요."
                linkText="프라페·스무디 보기"
            />

            <MenuSection title="추천메뉴" description="많이 주문한 메뉴를 추천해 드려요." getMenus={getRecommendedMenus} />

            <PromoBanner
                theme="blue"
                href={`/menu?${new URLSearchParams({ category: "커피" })}`}
                title="샷은 한 번 더, 얼음은 적게."
                description="원하는 옵션으로 나만의 커피를 완성하세요."
                linkText="커피 고르러 가기"
            />
        </>
    );
}
