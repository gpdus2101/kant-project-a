import { getAdminMenus } from "@/lib/menus";
import type { Menu } from "@/types/menu";
import Link from "next/link";
import Table, { type TableColumn } from "@/components/ui/Table";
import Button from "@/components/ui/Button";
import PageHeader from "@/components/admin/PageHeader";
import Paging from "@/components/layout/Paging";
import { isAdminLoggedIn } from "@/lib/dal";
import { redirect } from "next/navigation";

// 메뉴 목록 테이블 컬럼 정의
const columns: TableColumn<Menu>[] = [
    { key: "id", header: "ID", render: m => m.id },
    { key: "name", header: "메뉴명", render: m => m.name, href: m => `/admin/menus/${m.id}` },
    { key: "brand", header: "브랜드", render: m => m.brand },
    { key: "category", header: "카테고리", render: m => m.category.join("/") },
    {
        key: "price",
        header: "판매가",
        render: m => `${m.price.toLocaleString("ko-KR")}원`,
        className: "text-right",
    },
    {
        key: "nutrition",
        header: "영양 정보 (kcal · 탄 / 단 / 지 / 당)",
        render: m => (
            <div className="flex gap-2.5 items-center">
                <div className="text-sm font-bold w-11">{m.calories}</div>
                <div>
                    {m.carbs_g} / {m.protein_g} / {m.fat_g} / {m.sugar_g}
                </div>
            </div>
        ),
        className: "text-right text-xs",
    },
    {
        key: "sodium_mg",
        header: "나트륨",
        render: m => (
            <>
                {m.sodium_mg}
                <span className="text-xs ml-1 text-[#5E6472]">mg</span>
            </>
        ),
        className: "text-right",
    },
    {
        key: "caffeine_mg",
        header: "카페인 (mg)",
        render: m => (
            <>
                {m.caffeine_mg}
                <span className="text-xs ml-1 text-[#5E6472]">mg</span>
            </>
        ),
        className: "text-right",
    },
    { key: "product_options", header: "커스텀 옵션", render: m => m.product_options?.join(", ") },
    {
        key: "actions",
        header: "관리",
        render: () => (
            <div className="flex gap-1 justify-center text-sm">
                <Button size="xs">수정・삭제</Button>
            </div>
        ),
        className: "text-center",
    },
];

export default async function MenusPage({ searchParams }: PageProps<"/admin/menus">) {
    const loggedIn = await isAdminLoggedIn();
    if (!loggedIn) {
        redirect("/admin/login");
    }

    // 현재 페이지에 보여줄 메뉴만 조회
    const { page } = await searchParams;
    const { pagedItems, paging } = await getAdminMenus(page);

    return (
        <div className="w-full">
            <PageHeader
                title="메뉴 관리"
                count={paging.totalCount}
                actions={<Button variant="primary">+ 메뉴 등록</Button>}
            />

            <Table columns={columns} data={pagedItems} rowKey={m => m.id} emptyMessage="등록된 메뉴가 없습니다." />
            <Paging {...paging} />
        </div>
    );
}
