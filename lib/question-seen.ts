// 질문을 끝냈는지 쿠키로 기록 (브라우저 전용, 확인은 proxy.ts)
import { QUESTION_SEEN_COOKIE } from "@/lib/balance";

const ONE_YEAR = 60 * 60 * 24 * 365; // 초

export function markQuestionSeen() {
    document.cookie = `${QUESTION_SEEN_COOKIE}=1; path=/; max-age=${ONE_YEAR}; samesite=lax`;
}
