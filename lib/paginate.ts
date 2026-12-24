export const DEFAULT_PAGE_SIZE = 10; // 한 페이지에 보여줄 데이터 수

export type PageParam = string | string[] | undefined; // URL의 page 값

// SQL 페이징용: 페이지 정보 계산 (잘못된 page는 1, 범위를 넘으면 마지막 페이지)
export function getPaging(totalCount: number, page: PageParam, pageSize = DEFAULT_PAGE_SIZE) {
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
    const pageNo = Math.min(Math.max(1, Math.floor(Number(page)) || 1), totalPages);

    return { pageNo, pageSize, totalCount };
}

// JS 페이징용: 전체 목록을 현재 페이지만큼 자르기
export function paginate<T>(items: T[], page: PageParam, pageSize = DEFAULT_PAGE_SIZE) {
    const paging = getPaging(items.length, page, pageSize);
    const startIndex = (paging.pageNo - 1) * pageSize;

    return { pagedItems: items.slice(startIndex, startIndex + pageSize), paging };
}
