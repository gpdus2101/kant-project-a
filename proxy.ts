// 질문을 이미 본 사람이 /에 오면 /home으로 이동
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
    return NextResponse.redirect(new URL("/home", request.url));
}

export const config = {
    matcher: [
        {
            source: "/",
            has: [{ type: "cookie", key: "question_seen" }], // QUESTION_SEEN_COOKIE와 같은 값
            missing: [
                { type: "query", key: "step" },
                { type: "query", key: "cat" },
            ],
        },
    ],
};
