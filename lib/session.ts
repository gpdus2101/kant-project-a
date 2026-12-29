// 회원, 관리자 세션 쿠키(JWT) 생성, 검증, 삭제 함수

import "server-only";
import { cookies } from "next/headers";
import { pool } from "@/lib/db";

// jwt 서명, 검증용 임포트
import { SignJWT, jwtVerify } from "jose";
// .env.local에서 JWT 서명용 비밀키를 읽어온다.
const secretKey = process.env.SESSION_SECRET;
// 비밀키가 없으면 서명, 검증을 할수 없으므로 바로 에러를 낸다.
if (!secretKey)
  throw new Error(
    "SESSION_SECRET 환경변수가 없습니다. .env.local을 확인하세요.",
  );
// jose는 문자열이 아닌 바이트 배열(Uint8Array) 키를 받으므로 변환한다.
const encodedKey = new TextEncoder().encode(secretKey);

async function encrypt(
  payload: { userId: number } | { adminId: number },
): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1d")
    .sign(encodedKey);
}

async function decrypt(token: string) {
  try {
    const { payload } = await jwtVerify(token, encodedKey, {
      algorithms: ["HS256"],
    });
    return payload;
  } catch {
    return undefined;
  }
}

export async function createSession(userId: number): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set("session", await encrypt({ userId }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // 배포 환경에서는 HTTPS로만 전송
    path: "/",
    maxAge: 60 * 60 * 24,
    sameSite: "lax",
  });
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete({ name: "session", path: "/" });
}

// 사용자 세션 검증 및 탈퇴 회원 접근 차단
export async function getSessionUserId(): Promise<number | undefined> {
  const cookieStore = await cookies();
  const session = cookieStore.get("session");

  if (!session) return undefined;

  // 기존 JWT 검증
  const payload = await decrypt(session.value);

  if (typeof payload?.userId !== "number") {
    return undefined;
  }

  // 회원 탈퇴 기능 연동:
  // 탈퇴하지 않은 회원만 기존 로그인 세션을 사용할 수 있다.
  const result = await pool.query(
    `
    SELECT id
    FROM public.members
    WHERE id = $1
      AND deleted_at IS NULL
    `,
    [payload.userId],
  );

  // 존재하지 않거나 탈퇴한 회원은 로그인 상태로 인정하지 않는다.
  if (result.rows.length === 0) {
    return undefined;
  }

  return payload.userId;
}

// JWT 관리자용 함수 추가
export async function createAdminSession(adminId: number): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set("admin_session", await encrypt({ adminId }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // 배포 환경에서는 HTTPS로만 전송
    path: "/admin",
    maxAge: 60 * 60 * 24,
    sameSite: "lax",
  });
}

export async function deleteAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete({ name: "admin_session", path: "/admin" });
}

export async function getSessionAdminId(): Promise<number | undefined> {
  const cookieStore = await cookies();
  const adminSession = cookieStore.get("admin_session");
  if (!adminSession) return undefined;
  const payload = await decrypt(adminSession.value);
  if (typeof payload?.adminId !== "number") return undefined;
  return payload.adminId;
}
