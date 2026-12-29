// 헤더 로그인 링크 (추천메뉴 화면에서 누르면 로그인 후 돌아올 수 있게 답변을 함께 전달)
"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { getLoginHref, parseAnswers } from "@/lib/balance";

export default function LoginLink() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    // 다른 화면의 쿼리(메뉴 필터 등)는 답변으로 읽지 않음
    const hasAnswers = pathname === "/" || pathname === "/login";

    return (
        <Link
            href={hasAnswers ? getLoginHref(parseAnswers(Object.fromEntries(searchParams))) : "/login"}
            className="font-medium"
        >
            로그인
        </Link>
    );
}
