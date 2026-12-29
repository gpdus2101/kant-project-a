/**
 * [파일 역할]
 * 원화 가격 표시·날짜 표시·클래스명 조합·ID 파싱 등
 * 여러 페이지와 컴포넌트에서 중복되는 공통 보조 함수를 관리한다.
 */

// PostgreSQL int4(integer) 컬럼이 허용하는 최대 양수 값 (초과 시 DB 조회 에러 방지용)
const MAX_PG_INT = 2147483647;

/**
 * [함수 역할]
 * URL 쿼리나 폼 입력값에서 넘어온 단일 값이 유효한 양의 int4 정수 ID인지 검증하고 숫자로 변환한다.
 * - 사용처: /checkout/complete?orderId=... 검증 및 parseCartItemIds 내부 토큰 검증
 * - 예시: "12" → 12 / "0", "-1", "12a", "99999999999", ["1"], undefined → null
 */
export function parsePositiveIntId(
  raw: string | string[] | undefined | null,
): number | null {
  // 1단계(타입 검사): 배열·undefined·null 등 문자열이 아닌 입력은 즉시 무효(null) 처리한다.
  // - 이 가드 절을 통과하면 TypeScript가 아래부터 raw를 string 타입으로 확정한다.
  if (typeof raw !== "string") return null;

  // 2단계(공백 제거): " 12 "처럼 앞뒤 공백이 섞여 들어온 경우도 정상 숫자로 인식하도록 정리한다.
  const trimmed = raw.trim();

  // 3단계(형식 검사): 문자열 처음(^)부터 끝($)까지 숫자(\d)만 1글자 이상(+) 있는지 정규식으로 확인한다.
  // - 빈 문자열(""), 소수("1.5"), 음수("-3"), 문자 혼합("12a")을 한 번에 걸러낸다.
  if (!/^\d+$/.test(trimmed)) return null;

  // 4단계(숫자 변환 및 범위 검사): 숫자 문자열을 number로 바꾼 뒤 정수 여부와 DB int4 범위(1 ~ 2147483647)를 확인한다.
  // - "0"이나 "99999999999"는 정규식을 통과하지만 DB ID로 유효하지 않으므로 여기서 걸러낸다.
  const value = Number(trimmed);
  if (!Number.isInteger(value) || value <= 0 || value > MAX_PG_INT) return null;

  return value;
}

/**
 * [함수 역할]
 * 쉼표로 구분된 장바구니 ID 목록(예: "1,3" 또는 ["1", "3"])을 중복 제거된 양의 int4 정수 배열로 변환한다.
 * - 사용처: /checkout?items=1,3 쿼리 파싱 및 모의 결제 서버 액션(createOrderAction)의 폼 데이터 재검증
 * - 예시: "1,3" → [1, 3] / "1,1,3" → [1, 3] / "1,abc", "", undefined → null
 */
export function parseCartItemIds(
  raw: string | string[] | undefined | null,
): number[] | null {
  // 1단계(값 존재 여부 확인): 쿼리나 폼 값이 아예 없으면(undefined, null) 즉시 무효(null) 처리한다.
  if (raw === undefined || raw === null) return null;

  // 2단계(문자열 통일): Next.js searchParams는 ?items=1&items=3처럼 같은 키가 여러 번 오면 string[] 배열로 넘어온다.
  // - 배열이면 쉼표(",")로 이어 붙여 문자열 하나로 통일하고, 이미 문자열이면 그대로 사용한다.
  const combined = Array.isArray(raw) ? raw.join(",") : raw;

  // 3단계(공백 제거 및 빈 값 차단): 공백만 있거나 빈 문자열("")이면 주문할 항목이 없으므로 null을 반환한다.
  const trimmed = combined.trim();
  if (!trimmed) return null;

  // 4단계(토큰 분리): 쉼표 기준으로 잘라 개별 ID 문자열 배열을 만든다. (예: "1,3" → ["1", "3"])
  const tokens = trimmed.split(",");

  // 최종 결과 배열(원본 순서 유지)과 중복 여부 확인용 Set(빠른 조회용)을 준비한다.
  const ids: number[] = [];
  const seen = new Set<number>();

  // 5단계(개별 검증 및 중복 제거): 모든 토큰을 하나씩 검사한다.
  for (const token of tokens) {
    const parsed = parsePositiveIntId(token);

    // 잘못된 값이 하나라도 섞여 있으면 일부만 처리하지 않고 전체를 무효(null)로 차단한다.
    if (parsed === null) return null;

    // 이미 담긴 ID가 아닐 때만 결과 배열과 Set에 추가하여 중복(예: "1,1,3" → [1, 3])을 제거한다.
    if (!seen.has(parsed)) {
      seen.add(parsed);
      ids.push(parsed);
    }
  }

  // 6단계(최종 반환): 반복문을 모두 통과한 뒤 유효한 ID가 1개 이상 있으면 배열을, 아니면 null을 반환한다.
  return ids.length > 0 ? ids : null;
}

// 중첩 수량자가 없는 선형 시간 정규식으로 기본 이메일 골격(local@domain.tld, 2자 이상 TLD)만 빠르게 확인한다.
// (복잡한 정규식에 의한 ReDoS를 피하고, 연속 점·하이픈 시작/끝 등 세부 규칙은 아래 문자열 검사로 분리한다.)
const BASIC_EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

/**
 * [함수 역할]
 * FormData 등에서 전달된 이메일 값을 안전한 문자열로 변환한 뒤 앞뒤 공백을 제거하고 소문자로 정규화한다.
 * - 사용처: 회원가입(signupUser)·로그인(checkUser) 서버 액션
 * - 예시: "  User@Example.COM " → "user@example.com" / null, undefined, File → ""
 */
export function normalizeEmail(raw: FormDataEntryValue | string | null | undefined): string {
  // 1단계(타입 방어): FormData에서 필드가 누락(null/undefined)되거나 File 객체가 들어왔을 때
  // String(null)이 "null" 문자열로 바뀌어 DB 조회에 쓰이는 엣지 케이스를 차단한다.
  if (typeof raw !== "string") return "";

  // 2단계(정규화): 앞뒤 공백을 없애고 소문자로 통일해 회원가입 저장·중복 검사·로그인 비교 기준을 맞춘다.
  return raw.trim().toLowerCase();
}

// 새로 만드는 비밀번호의 최소 길이 (회원가입·비밀번호 변경 공통)
export const MIN_PASSWORD_LENGTH = 8;

/**
 * [함수 역할]
 * 이메일 형식이 local@domain.tld 구조(공백 불가, 2자 이상 TLD, 연속 점/하이픈 시작·끝 도메인 라벨 금지)에 맞는지 검증한다.
 * - 사용처: 클라이언트(SignupForm) 및 서버(signupUser) 양쪽에서 동일한 기준으로 이메일을 검증한다.
 * - 예시: "user@example.com" → true / "abc@test", "a..b@test.com", "a@-b.com", "한글@test.com" → false
 */
export function isValidEmail(raw: string): boolean {
  // 1단계(공백 제거 및 전체 길이 검사): 빈 문자열과 RFC 5321 기준 이메일 최대 길이(254자) 초과 값을 걸러낸다.
  const email = raw.trim();
  if (!email || email.length > 254) return false;

  // 2단계(기본 골격 검사): 허용 문자, @ 1개, 도메인 점(.) 및 2자 이상 영문 TLD(.com, .kr 등) 여부를 확인한다.
  if (!BASIC_EMAIL_REGEX.test(email)) return false;

  // 3단계(로컬·도메인 분리): 검증을 통과한 단일 '@' 기준으로 앞(local)과 뒤(domain)를 나눈다.
  const atIndex = email.indexOf("@");
  const local = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);

  // 4단계(로컬 파트 세부 검사): 최대 64자 제한과 점(.)으로 시작·끝나거나 연속 점("..")이 있는 비정상 형식을 차단한다.
  if (local.length > 64 || local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
    return false;
  }

  // 5단계(도메인 라벨 세부 검사): 각 라벨이 비어 있지 않고(연속 점 방지) 하이픈('-')으로 시작·끝나지 않는지 확인한다.
  const labels = domain.split(".");
  return labels.every(
    (label) => label.length > 0 && !label.startsWith("-") && !label.endsWith("-"),
  );
}
