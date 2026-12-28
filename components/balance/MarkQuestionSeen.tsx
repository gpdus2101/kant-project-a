// 질문을 봤다고 쿠키에 기록 (proxy.ts에서 사용)
"use client";

import { useEffect } from "react";
import { QUESTION_SEEN_COOKIE } from "@/lib/balance";

const ONE_YEAR = 60 * 60 * 24 * 365; // 초

export default function MarkQuestionSeen() {
    useEffect(() => {
        document.cookie = `${QUESTION_SEEN_COOKIE}=1; path=/; max-age=${ONE_YEAR}; samesite=lax`;
    }, []);

    return null;
}
