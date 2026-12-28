import { getAdminMenus, getMenu } from "@/lib/menus";
import { getAdminOptionGroups, getMenuOptionGroupIds } from "@/lib/options";
import { TEMP_OPTION_LABEL, type Menu } from "@/types/menu";
import Link from "next/link";
import Table, { type TableColumn } from "@/components/ui/Table";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import MenuPanel from "@/components/admin/MenuPanel";
import PageHeader from "@/components/admin/PageHeader";
import Paging from "@/components/layout/Paging";
import { isAdminLoggedIn } from "@/lib/dal";
import { redirect } from "next/navigation";

// 패널이 열리면 숨길 컬럼
const PANEL_HIDDEN_COLUMNS = ["nutrition", "sodium_mg", "caffeine_mg", "temp_option"];

// 메뉴 목록 테이블 컬럼 정의
const getColumns = (menuUrl: (id: number) => string): TableColumn<Menu>[] => [
    { key: "id", header: "ID", render: m => m.id },
    {
        key: "name",
        header: "메뉴명",
        render: m => (
            <Link href={menuUrl(m.id)} scroll={false} className="hover:underline">
                {m.name}
            </Link>
        ),
    },
    { key: "brand", header: "브랜드", render: m => m.brand },
    { key: "category", header: "카테고리", render: m => m.category.join("/") },
    {
        key: "price",
        header: "판매가",
        render: m => `${m.price.toLocaleString("ko-KR")}원`,
    },
    {
        key: "stock",
        header: "재고",
        render: m => (m.stock === 0 ? <Badge color="red">품절</Badge> : m.stock.toLocaleString("ko-KR")),
    },
    {
        key: "nutrition",
        header: "영양 정보 (kcal · 탄 / 단 / 지 / 당)",
        render: m => (
            // 값마다 너비를 고정해 자릿수가 달라도 행끼리 위치가 맞도록 한다
            <div className="flex items-center justify-center">
                <span className="w-12 shrink-0 text-sm font-bold">{m.calories}</span>
                <span className="w-10 shrink-0">{m.carbs_g}</span>/
                <span className="w-10 shrink-0">{m.protein_g}</span>/
                <span className="w-10 shrink-0">{m.fat_g}</span>/
                <span className="w-10 shrink-0">{m.sugar_g}</span>
            </div>
        ),
        className: "text-xs",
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
    },
    { key: "temp_option", header: "온도", render: m => m.temp_option && TEMP_OPTION_LABEL[m.temp_option] },
    {
        key: "actions",
        header: "관리",
        render: m => (
            <Link href={menuUrl(m.id)} scroll={false}>
                <Button size="xs" variant="primary">
                    상세
                </Button>
            </Link>
        ),
    },
];

export default async function MenusPage({ searchParams }: PageProps<"/admin/menus">) {
    const loggedIn = await isAdminLoggedIn();
    if (!loggedIn) {
        redirect("/admin/login");
    }

    // menuId: 숫자면 상세, "new"면 등록 패널
    const { page, menuId } = await searchParams;
    const isCreating = menuId === "new";
    const selectedId = typeof menuId === "string" && /^\d{1,9}$/.test(menuId) ? Number(menuId) : undefined;

    // 메뉴 목록과 선택한 메뉴 조회
    const [{ pagedItems, paging }, selectedMenu] = await Promise.all([
        getAdminMenus(page),
        selectedId === undefined ? undefined : getMenu(selectedId),
    ]);
    const isPanelOpen = isCreating || selectedMenu !== undefined;

    // 패널에서 고를 옵션 그룹과 이미 연결된 그룹 조회
    const [optionGroups, linkedGroupIds] = await Promise.all([
        isPanelOpen ? getAdminOptionGroups() : [],
        selectedMenu ? getMenuOptionGroupIds(selectedMenu.id) : [],
    ]);

    // 페이지 번호를 유지한 패널 열기·닫기 주소
    const buildMenusUrl = (nextMenuId?: number | "new") => {
        const params = new URLSearchParams();
        if (paging.pageNo > 1) params.set("page", String(paging.pageNo));
        if (nextMenuId !== undefined) params.set("menuId", String(nextMenuId));
        const query = params.toString();
        return query ? `/admin/menus?${query}` : "/admin/menus";
    };

    const columns = getColumns(buildMenusUrl);
    const visibleColumns = isPanelOpen ? columns.filter(c => !PANEL_HIDDEN_COLUMNS.includes(c.key)) : columns;

    return (
        <div className="w-full">
            <PageHeader
                title="메뉴 관리"
                count={paging.totalCount}
                actions={
                    <Link href={buildMenusUrl("new")} scroll={false}>
                        <Button variant="primary">+ 메뉴 등록</Button>
                    </Link>
                }
            />

            {/* 목록 + 패널 */}
            <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
                <div className="min-w-0 xl:flex-1">
                    <Table
                        columns={visibleColumns}
                        data={pagedItems}
                        rowKey={m => m.id}
                        emptyMessage="등록된 메뉴가 없습니다."
                        rowClassName={m => (m.id === selectedMenu?.id ? "bg-blue-50" : "")}
                    />
                    <Paging {...paging} resetParams={["menuId"]} />
                </div>

                {isPanelOpen && (
                    <aside
                        aria-label={selectedMenu ? "메뉴 상세" : "메뉴 등록"}
                        className="xl:sticky xl:top-6 xl:w-90 xl:shrink-0"
                    >
                        <MenuPanel
                            menu={selectedMenu}
                            optionGroups={optionGroups}
                            linkedGroupIds={linkedGroupIds}
                            closeHref={buildMenusUrl()}
                        />
                    </aside>
                )}
            </div>
        </div>
    );
}
