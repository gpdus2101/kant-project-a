// 로그인 시도 횟수 제한 (같은 IP·이메일로 10분에 5번까지)
import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { pool } from "@/lib/db";

const MAX_ATTEMPTS = 5;
const WINDOW_MINUTES = 10;

export const LOGIN_BLOCKED = `로그인 시도가 너무 많습니다. ${WINDOW_MINUTES}분 뒤 다시 시도해 주세요.`;

// 이메일과 IP는 그대로 저장하지 않고 해시로 바꿔 저장
async function getKey(kind: "member" | "admin", email: string) {
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "";
    return createHash("sha256").update(`${kind}|${ip}|${email.toLowerCase()}`).digest("hex");
}

// 시도를 1회 기록하고, 허용 횟수를 넘었으면 true 반환
export async function isLoginBlocked(kind: "member" | "admin", email: string): Promise<boolean> {
    const key = await getKey(kind, email);
    try {
        const result = await pool.query<{ count: number }>(
            `INSERT INTO public.login_attempts AS a (key, count, reset_at)
             VALUES ($1, 1, now() + make_interval(mins => $2))
             ON CONFLICT (key) DO UPDATE
             SET count = CASE WHEN a.reset_at <= now() THEN 1 ELSE a.count + 1 END,
                 reset_at = CASE WHEN a.reset_at <= now() THEN EXCLUDED.reset_at ELSE a.reset_at END
             RETURNING count`,
            [key, WINDOW_MINUTES],
        );
        return result.rows[0].count > MAX_ATTEMPTS;
    } catch (error) {
        // 기록에 실패해도 정상 회원의 로그인은 막지 않는다
        console.error("로그인 시도 기록 실패", error);
        return false;
    }
}

// 로그인에 성공하면 기록을 지움 (기간이 지난 다른 기록도 함께 정리)
export async function clearLoginAttempts(kind: "member" | "admin", email: string) {
    const key = await getKey(kind, email);
    try {
        await pool.query("DELETE FROM public.login_attempts WHERE key = $1 OR reset_at <= now()", [key]);
    } catch (error) {
        console.error("로그인 시도 기록 삭제 실패", error);
    }
}
