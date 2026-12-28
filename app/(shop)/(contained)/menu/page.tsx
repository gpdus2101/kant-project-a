import Link from "next/link";
import Form from "next/form";
import MarkQuestionSeen from "@/components/balance/MarkQuestionSeen";
import Paging from "@/components/layout/Paging";
import MenuGrid from "@/components/menu/MenuGrid";
import SortSelect from "@/components/menu/SortSelect";
import { getMenuCategories, getMenus } from "@/lib/menus";
import { parseSort, SortValue } from "@/lib/menu-filters";
import { Suspense } from "react";
import Button from "@/components/ui/Button";
import { SearchIcon } from "@/components/ui/Icons";
import Input from "@/components/ui/Input";
import Loading from "@/components/ui/Loading";

type Filters = {
    category?: string; // 없으면 전체
    keyword: string;
    sort: SortValue;
    page?: string;
};

async function MenuList(filters: Filters) {
    const { pagedItems, paging } = await getMenus(filters);

    if (pagedItems.length === 0) {
        return <p className="py-50 text-center text-gray-500">조건에 맞는 메뉴가 없습니다.</p>;
    }

    return (
        <>
            <MenuGrid menus={pagedItems} />
            <div className="mt-6">
                <Paging {...paging} />
            </div>
        </>
    );
}

// 검색어·정렬은 유지하고 카테고리만 바꾼 주소
function categoryHref(category: string | undefined, { keyword, sort }: Filters) {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (keyword) params.set("keyword", keyword);
    if (sort !== "recommended") params.set("sort", sort);
    const query = params.toString();
    return query ? `/menu?${query}` : "/menu";
}

type SearchParams = Promise<{
    category?: string;
    keyword?: string;
    sort?: string;
    page?: string;
}>;

// 로딩 중 화면
function MenuSectionSkeleton() {
    return (
        <>
            <div className="flex justify-between items-center">
                <div className="flex gap-2 py-6">
                    {Array.from({ length: 6 }, (_, i) => (
                        <div key={i} className="h-10.5 w-16 rounded-[21px] bg-gray-100" />
                    ))}
                </div>
                <div className="h-10.5 w-100 rounded-lg bg-gray-100" />
            </div>
            <Loading message="메뉴를 불러오는 중입니다." />
        </>
    );
}

// 메뉴 목록 페이지
export default function ShopMenuPage({ searchParams }: { searchParams: SearchParams }) {
    return (
        <>
            <MarkQuestionSeen />
            <Suspense fallback={<MenuSectionSkeleton />}>
                <MenuSection searchParams={searchParams} />
            </Suspense>
        </>
    );
}

async function MenuSection({ searchParams }: { searchParams: SearchParams }) {
    const [params, categories] = await Promise.all([searchParams, getMenuCategories()]);
    const filters: Filters = {
        category: categories.find(c => c === params.category), // DB에 없는 값이면 전체
        keyword: params.keyword?.trim() ?? "",
        sort: parseSort(params.sort),
        page: params.page,
    };

    return (
        <>
            <div className="flex justify-between items-center">
                {/* 카테고리 (undefined는 전체) */}
                <nav aria-label="메뉴 카테고리" className="flex gap-2 py-6">
                    {[undefined, ...categories].map(c => {
                        const isActive = filters.category === c;
                        return (
                            <Link
                                key={c ?? "all"}
                                href={categoryHref(c, filters)}
                                scroll={false}
                                aria-current={isActive ? "page" : undefined}
                                className={`rounded-[21px] border px-4 py-3 leading-[1em] whitespace-nowrap transition-colors ${
                                    isActive
                                        ? "border-(--color-main) bg-(--color-main) font-medium text-white"
                                        : "border-[#D7DBE3] bg-white text-[#151821] hover:text-(--color-main)"
                                }`}
                            >
                                {c ?? "전체"}
                            </Link>
                        );
                    })}
                </nav>

                {/* 검색·정렬 */}
                <Form action="/menu" scroll={false} className="flex items-center gap-2">
                    {filters.category && <input type="hidden" name="category" value={filters.category} />}
                    <Input
                        key={filters.keyword}
                        type="search"
                        name="keyword"
                        size="lg"
                        aria-label="메뉴 검색"
                        icon={<SearchIcon size={18} />}
                        defaultValue={filters.keyword}
                        placeholder="메뉴를 입력해주세요."
                        className="w-70 shrink-0"
                    />
                    <Button type="submit" className="h-10.5 px-5 text-base" variant="primary">
                        검색
                    </Button>
                    <SortSelect sort={filters.sort} />
                </Form>
            </div>

            {/* key가 바뀌면 로딩 화면을 다시 표시 */}
            <Suspense
                key={`${filters.category ?? "all"}-${filters.keyword}-${filters.sort}-${filters.page}`}
                fallback={<Loading message="메뉴를 불러오는 중입니다." />}
            >
                <MenuList {...filters} />
            </Suspense>
        </>
    );
}
