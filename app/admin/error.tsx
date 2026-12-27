// 관리자 오류 화면 (사이드바 유지)
"use client";

import ErrorMessage from "@/components/ui/ErrorMessage";

export default function AdminError({ retry }: { error: unknown; retry: () => void }) {
    return <ErrorMessage retry={retry} homeHref="/admin" homeLabel="대시보드로" />;
}
