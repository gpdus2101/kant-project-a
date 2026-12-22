import Image from "next/image";
import Link from "next/link";
import Form from "next/form";
import BanbanBanner from "@/public/images/banban-banner.png";
import MenuCard from "@/components/menu/MenuCard";
import { getMenus } from "@/lib/menus";
import { CATEGORIES, CategoryValue, parseCategory, parseSort, SORT_OPTIONS, SortValue } from "@/lib/menu-filters";
import { Suspense } from "react";
import Button from "@/components/ui/Button";
import { ChevronDownIcon, SearchIcon } from "@/components/ui/Icons";

type Filters = {
    category: CategoryValue;
    keyword: string;
    sort: SortValue;
};

// 메뉴 목록: 필터 조건으로 DB 조회
async function MenuList(filters: Filters) {
    const menus = await getMenus(filters);

    if (menus.length === 0) {
        return <p className="py-50 text-center text-gray-500">조건에 맞는 메뉴가 없습니다.</p>;
    }

    return (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {menus.map(menu => (
                <MenuCard key={menu.id} menu={menu} />
            ))}
        </div>
    );
}

// 카테고리 링크 주소: 현재 검색어·정렬은 유지하고 카테고리만 변경 (기본값은 URL에서 생략)
function categoryHref(category: CategoryValue, { keyword, sort }: Filters) {
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    if (keyword) params.set("keyword", keyword);
    if (sort !== "recommended") params.set("sort", sort);
    const query = params.toString();
    return query ? `/?${query}` : "/";
}

type SearchParams = Promise<{
    category?: string;
    keyword?: string;
    sort?: string;
}>;

// 필터 영역 로딩 중 표시: 실제 레이아웃과 비슷하게 맞춰 화면 밀림 방지
function MenuSectionSkeleton() {
    return (
        <>
            <div className="flex justify-between items-center mt-10">
                <div className="flex gap-2 py-6">
                    {CATEGORIES.map(c => (
                        <div key={c.value} className="h-10.5 w-16 rounded-[21px] bg-gray-100" />
                    ))}
                </div>
                <div className="h-10.5 w-100 rounded-lg bg-gray-100" />
            </div>
            <p>메뉴 불러오는 중...</p>
        </>
    );
}

// 페이지: URL 값을 읽지 않으므로 배너 등은 App Shell에 포함되어 바로 표시됨
export default function ShopPage({ searchParams }: { searchParams: SearchParams }) {
    return (
        <>
            {/* Main Banner */}
            <Image src={BanbanBanner} sizes="100vw" className="w-full h-auto" alt="메인배너" placeholder="blur" />
            <div className="mx-auto w-full max-w-6xl px-4 pb-8">
                {/* URL(searchParams)에 의존하는 영역만 Suspense로 감쌈 */}
                <Suspense fallback={<MenuSectionSkeleton />}>
                    <MenuSection searchParams={searchParams} />
                </Suspense>
            </div>
        </>
    );
}

// 필터 UI + 메뉴 목록: Suspense 안에서 searchParams를 await
async function MenuSection({ searchParams }: { searchParams: SearchParams }) {
    const params = await searchParams;
    const filters: Filters = {
        category: parseCategory(params.category),
        keyword: params.keyword?.trim() ?? "",
        sort: parseSort(params.sort),
    };

    return (
        <>
            {/* Menu Filter */}
            <div className="flex justify-between items-center mt-10">
                {/* 카테고리: 링크로 URL의 category 변경 */}
                <nav aria-label="메뉴 카테고리" className="flex gap-2 py-6">
                    {CATEGORIES.map(c => {
                        const isActive = filters.category === c.value;
                        return (
                            <Link
                                key={c.value}
                                href={categoryHref(c.value, filters)}
                                scroll={false}
                                aria-current={isActive ? "page" : undefined}
                                className={`rounded-[21px] border px-4 py-3 leading-[1em] transition-colors ${
                                    isActive
                                        ? "border-(--color-main) bg-(--color-main) font-medium text-white"
                                        : "border-[#D7DBE3] bg-white text-[#151821] hover:text-(--color-main)"
                                }`}
                            >
                                {c.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* 검색·정렬: 제출하면 /?category=...&keyword=...&sort=... 로 이동 */}
                <Form action="/" scroll={false} className="flex items-center gap-2">
                    {/* 검색해도 선택한 카테고리 유지 */}
                    {filters.category !== "all" && <input type="hidden" name="category" value={filters.category} />}
                    {/* 검색 입력창: 아이콘 + input */}
                    <label className="relative flex items-center">
                        <span className="sr-only">메뉴 검색</span>
                        <SearchIcon size={18} className="pointer-events-none absolute left-3.5 text-gray-400" />
                        <input
                            type="search"
                            name="keyword"
                            defaultValue={filters.keyword}
                            className="h-10.5 w-70 rounded-lg border border-[#D7DBE3] bg-white pl-10 pr-3 text-[#151821] outline-none transition-colors placeholder:text-gray-400 hover:border-[#B9BFCC] focus:border-(--color-main) focus:ring-2 focus:ring-(--color-main)/15"
                            placeholder="메뉴를 입력해주세요."
                        />
                    </label>
                    <Button type="submit" className="h-10.5 px-5 text-base" variant="primary">
                        검색
                    </Button>
                    {/* 정렬 셀렉트: 기본 스타일 제거(appearance-none) + 커스텀 화살표 */}
                    <label className="relative flex items-center">
                        <span className="sr-only">정렬 기준</span>
                        <select
                            name="sort"
                            defaultValue={filters.sort}
                            className="h-10.5 cursor-pointer appearance-none rounded-lg border border-[#D7DBE3] bg-white pl-4 pr-10 text-sm text-[#151821] outline-none transition-colors hover:border-[#B9BFCC] focus:border-(--color-main) focus:ring-2 focus:ring-(--color-main)/15"
                        >
                            {SORT_OPTIONS.map(s => (
                                <option key={s.value} value={s.value}>
                                    {s.label}
                                </option>
                            ))}
                        </select>
                        <ChevronDownIcon size={16} className="pointer-events-none absolute right-3.5 text-gray-500" />
                    </label>
                </Form>
            </div>

            {/* Menu List: 필터가 바뀌면 key가 바뀌어 로딩 fallback을 다시 보여줌 */}
            <Suspense
                key={`${filters.category}-${filters.keyword}-${filters.sort}`}
                fallback={<p>메뉴 불러오는 중...</p>}
            >
                <MenuList {...filters} />
            </Suspense>
        </>
    );
}
