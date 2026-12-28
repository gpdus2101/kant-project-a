// 질문을 끝낸 사람(추천 결과를 받았거나 건너뛴 사람)이 /에 오면 /home으로 이동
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
