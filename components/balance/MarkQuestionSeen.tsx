// 추천 결과를 받으면 질문을 끝냈다고 기록
"use client";

import { useEffect } from "react";
import { markQuestionSeen } from "@/lib/question-seen";

export default function MarkQuestionSeen() {
    useEffect(() => markQuestionSeen(), []);

    return null;
}
