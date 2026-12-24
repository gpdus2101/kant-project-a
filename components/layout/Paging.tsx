"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Button from "@/components/ui/Button";
import { ChevronLeftIcon, ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon } from "@/components/ui/Icons";
import { DEFAULT_PAGE_SIZE } from "@/lib/paginate";

const PAGES_PER_SET = 5; // 한 번에 보여줄 페이지 번호 수

type PagingProps = {
    pageNo: number;
    pageSize?: number;
    totalCount: number;
    resetParams?: string[]; // 페이지 이동 시 URL에서 지울 값
};

export default function Paging({ pageNo, pageSize = DEFAULT_PAGE_SIZE, totalCount, resetParams = [] }: PagingProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
    const currentPage = Math.min(pageNo, totalPages); // ?page=999처럼 범위를 넘은 값 보정

    // 현재 페이지가 속한 묶음의 시작/끝 번호 (예: 7페이지 → 6~10)
    const startPage = Math.floor((currentPage - 1) / PAGES_PER_SET) * PAGES_PER_SET + 1;
    const endPage = Math.min(startPage + PAGES_PER_SET - 1, totalPages);
    const pages = Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i);

    // 기존 검색 조건은 유지하고 page만 바꿔 이동
    const goToPage = (page: number) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("page", String(page));
        resetParams.forEach((name) => params.delete(name));
        router.push(`${pathname}?${params.toString()}`);
    };

    const btnClass = 'flex justify-center items-center w-10 h-10 px-0!';

    return (
        <nav aria-label="페이지 이동" className="flex justify-center gap-2 py-4">
            <Button aria-label="처음" disabled={currentPage === 1} className={btnClass} onClick={() => goToPage(1)}>
                <ChevronsLeftIcon size={16} />
            </Button>
            <Button aria-label="이전" disabled={startPage === 1} className={btnClass} onClick={() => goToPage(startPage - PAGES_PER_SET)}>
                <ChevronLeftIcon size={16} />
            </Button>

            {pages.map((page) => (
                <Button
                    key={page}
                    variant={page === currentPage ? "primary" : "secondary"}
                    aria-current={page === currentPage ? "page" : undefined}
                    className={btnClass}
                    onClick={() => goToPage(page)}
                >
                    {page}
                </Button>
            ))}

            <Button aria-label="다음" disabled={endPage === totalPages} className={btnClass} onClick={() => goToPage(endPage + 1)}>
                <ChevronRightIcon size={16} />
            </Button>
            <Button aria-label="마지막" disabled={currentPage === totalPages} className={btnClass} onClick={() => goToPage(totalPages)}>
                <ChevronsRightIcon size={16} />
            </Button>
        </nav>
    );
}
