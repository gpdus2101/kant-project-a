// 질문 없이 메뉴 고르기 (누르면 질문을 끝낸 것으로 기록)
"use client";

import Link from "next/link";
import { markQuestionSeen } from "@/lib/question-seen";

export default function SkipQuestionLink({ className }: { className?: string }) {
    return (
        <Link href="/home" onClick={markQuestionSeen} className={className}>
            질문 없이 메뉴 고르기
        </Link>
    );
}
