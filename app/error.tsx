// 공통 오류 화면
"use client";

import ErrorMessage from "@/components/ui/ErrorMessage";

export default function RootError({ retry }: { error: unknown; retry: () => void }) {
    return <ErrorMessage retry={retry} className="min-h-screen" />;
}
