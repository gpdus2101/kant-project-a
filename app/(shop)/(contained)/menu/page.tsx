import Link from "next/link";
import Form from "next/form";
import MarkQuestionSeen from "@/components/balance/MarkQuestionSeen";
import Paging from "@/components/layout/Paging";
import MenuGrid from "@/components/menu/MenuGrid";
import SortSelect from "@/components/menu/SortSelect";
import { getMenuCategories, getMenus, getMenuSubcategories } from "@/lib/menus";
import { parseSort, SortValue } from "@/lib/menu-filters";
import { Suspense } from "react";
import Button from "@/components/ui/Button";
import { SearchIcon } from "@/components/ui/Icons";
import Input from "@/components/ui/Input";
import Loading from "@/components/ui/Loading";

// 메뉴 목록 페이지의 필터 상태 타입 (URL 쿼리 category, sub, keyword, sort, page와 1:1 매핑)
type Filters = {
    category?: string; // 대분류 (없으면 전체)
    subcategory?: string; // 소분류 (대분류가 선택됐을 때만 유효하며, 없으면 해당 대분류 전체)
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

/**
 * 검색어·정렬은 유지하고 카테고리(대분류·소분류)만 바꾼 URL을 생성한다.
 * - 대분류 탭 클릭 시 세 번째 인자(subcategory)를 생략하면 sub 쿼리가 자동으로 제거되어 소분류가 초기화된다.
 * - 소분류 탭 클릭 시 현재 category와 선택한 sub를 함께 유지해 /menu?category=커피&sub=라떼 형태로 이동한다.
 */
function categoryHref(category: string | undefined, { keyword, sort }: Filters, subcategory?: string) {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (category && subcategory) params.set("sub", subcategory);
    if (keyword) params.set("keyword", keyword);
    if (sort !== "recommended") params.set("sort", sort);
    const query = params.toString();
    return query ? `/menu?${query}` : "/menu";
}

// URL 쿼리 파라미터 타입 (sub는 대분류 하위의 소분류 필터)
type SearchParams = Promise<{
    category?: string;
    sub?: string;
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
    // 1. URL 쿼리와 DB 대분류 목록을 병렬 조회
    const [params, categories] = await Promise.all([searchParams, getMenuCategories()]);
    // 2. DB에 실제로 존재하는 대분류인지 검증 (없는 값이면 전체 조회)
    const category = categories.find(c => c === params.category);
    // 3. 대분류가 선택된 경우에만 해당 대분류에 속한 소분류 목록을 조회
    const subcategories = category ? await getMenuSubcategories(category) : [];
    const filters: Filters = {
        category,
        // 다른 대분류의 소분류나 잘못된 sub 값이 URL로 들어오면 무시하고 대분류 전체로 처리
        subcategory: subcategories.find(s => s === params.sub),
        keyword: params.keyword?.trim() ?? "",
        sort: parseSort(params.sort),
        page: params.page,
    };

    return (
        <>
            <div className="flex justify-between items-center">
                {/* 대분류 카테고리 (undefined는 전체) */}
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

                {/* 검색·정렬 (검색/정렬 실행 시에도 현재 대분류·소분류 쿼리가 유지되도록 hidden input 전송) */}
                <Form action="/menu" scroll={false} className="flex items-center gap-2">
                    {filters.category && <input type="hidden" name="category" value={filters.category} />}
                    {filters.subcategory && <input type="hidden" name="sub" value={filters.subcategory} />}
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

            {/* 2차 소분류 알약(pill) 탭: 선택된 대분류에 소분류가 2개 이상일 때만 표시 (예: '티'는 '차' 1개뿐이라 숨김) */}
            {filters.category && subcategories.length > 1 && (
                <nav aria-label="메뉴 소분류" className="mb-6 flex flex-wrap gap-2 border-b border-gray-200 pb-4">
                    {/* undefined는 현재 대분류 안에서의 "전체" 선택을 의미 */}
                    {[undefined, ...subcategories].map(sub => {
                        const isActive = filters.subcategory === sub;
                        return (
                            <Link
                                key={sub ?? "all"}
                                href={categoryHref(filters.category, filters, sub)}
                                scroll={false}
                                aria-current={isActive ? "page" : undefined}
                                // 대분류(진한 파랑 채움)와 위계가 구분되도록 연한 파랑 배경 + 테두리의 알약 형태로 스타일링
                                className={`rounded-full border px-3.5 py-2 text-sm leading-[1em] whitespace-nowrap transition-colors ${
                                    isActive
                                        ? "border-(--color-main) bg-blue-50 font-semibold text-(--color-main)"
                                        : "border-[#E3E6EC] bg-white text-[#5E6472] hover:border-[#B9BFCC] hover:text-[#151821]"
                                }`}
                            >
                                {sub ?? "전체"}
                            </Link>
                        );
                    })}
                </nav>
            )}

            {/* key에 subcategory를 포함해 소분류 전환 시에도 로딩 화면이 다시 표시되도록 처리 */}
            <Suspense
                key={`${filters.category ?? "all"}-${filters.subcategory ?? "all"}-${filters.keyword}-${filters.sort}-${filters.page}`}
                fallback={<Loading message="메뉴를 불러오는 중입니다." />}
            >
                <MenuList {...filters} />
            </Suspense>
        </>
    );
}
