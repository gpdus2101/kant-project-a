// 사용자 오류 화면 (헤더·푸터 유지)
"use client";

import ErrorMessage from "@/components/ui/ErrorMessage";

export default function ShopError({ retry }: { error: unknown; retry: () => void }) {
    return <ErrorMessage retry={retry} />;
}
