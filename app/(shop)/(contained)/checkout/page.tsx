/**
 * [페이지 역할]
 * 사용자 주문서 페이지 (/checkout)
 * - URL 쿼리(?items=1,3)로 전달받은 장바구니 항목과 회원정보 기본값(이름·연락처·주소)을 DB에서 조회해
 *   주문서 입력 폼(CheckoutForm)과 모의 결제 서버 액션(actions.ts)에 연결한다.
 */
import { getCartItemsByIds } from "@/lib/cart";
import { getMemberProfile } from "@/lib/mypage";
import { Suspense } from "react";
import Link from "next/link";
import { requireUserId } from "@/lib/auth";
import { parseCartItemIds } from "@/lib/utils";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Loading from "@/components/ui/Loading";
import CheckoutForm from "@/components/order/CheckoutForm";

// Next.js 16에서 searchParams는 Promise 형태로 전달되므로 await로 꺼내 써야 한다.
// ?items=1,3(string)뿐 아니라 ?items=1&items=3(string[]) 형태도 허용한다.
type CheckoutSearchParams = Promise<{
  items?: string | string[];
}>;

/**
 * [겉껍데기 컴포넌트]
 * - next.config.ts의 cacheComponents: true 설정에 맞춰 정적 제목 영역과
 *   동적 조회 영역(CheckoutSection)을 <Suspense>로 분리한다.
 * - 세션·searchParams·DB 조회가 끝날 때까지 Loading UI를 먼저 보여준다.
 */
export default function ShopCheckoutPage({
  searchParams,
}: {
  searchParams: CheckoutSearchParams;
}) {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-[#151821]">주문서</h1>
      <Suspense fallback={<Loading message="주문서를 불러오는 중입니다." />}>
        <CheckoutSection searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

/**
 * [동적 데이터 조회 서버 컴포넌트]
 * - 로그인 검증 → ?items 쿼리 파싱 → 장바구니/회원정보 병렬 조회 → 예외 안내 또는 주문서 화면 렌더링
 */
async function CheckoutSection({
  searchParams,
}: {
  searchParams: CheckoutSearchParams;
}) {
  // 1단계(접근 제어): DB 조회 전에 먼저 로그인 여부를 확인한다. 비로그인이면 /login으로 자동 리다이렉트된다.
  const memberId = await requireUserId();

  // 2단계(쿼리 파싱 및 검증): ?items=1,3 값을 중복 제거된 양의 int4 배열로 변환한다.
  // - 값이 없거나 잘못된 문자·범위 초과 값이 섞여 있으면 null이 반환되므로 /cart 안내 화면을 보여준다.
  const params = await searchParams;
  const itemIds = parseCartItemIds(params.items);
  if (!itemIds) {
    return (
      <CheckoutNotice message="주문할 장바구니 항목이 선택되지 않았습니다." />
    );
  }

  // 3단계(병렬 DB 조회): 서로 의존하지 않는 두 조회를 Promise.all로 동시에 실행해 대기 시간을 줄인다.
  // - getCartItemsByIds: member_id 조건으로 본인 소유이면서 선택한 장바구니 항목만 조회한다.
  // - getMemberProfile: 주문서 수령인·연락처·주소 기본값으로 채울 회원 정보를 조회한다.
  const [items, member] = await Promise.all([
    getCartItemsByIds(memberId, itemIds),
    getMemberProfile(memberId),
  ]);

  // 4단계(빈 결과 방어): 이미 주문했거나 삭제했거나 타인 소유 ID만 요청한 경우 안내 화면으로 돌린다.
  if (items.length === 0) {
    return (
      <CheckoutNotice message="선택한 장바구니 항목을 찾을 수 없습니다. 장바구니에서 다시 선택해 주세요." />
    );
  }
  if (!member) {
    return <CheckoutNotice message="회원 정보를 찾을 수 없습니다." />;
  }
  // 5단계(화면·제출 대상 일치): URL에 없는 번호나 타인 ID가 섞여 일부만 조회된 경우를 대비해
  // 실제 조회된 본인 소유 항목의 ID(validItemIds)만 CheckoutForm에 전달한다.
  const validItemIds = items.map((item) => item.id);
  const hasMissingItems = validItemIds.length !== itemIds.length;

  // 6단계(주문서 폼 렌더링): 제외된 항목이 있으면 상단 경고 문구를 표시하고 CheckoutForm을 그린다.
  return (
    <div className="flex flex-col gap-4">
      {hasMissingItems && (
        <p
          role="alert"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-700"
        >
          요청하신 항목 중 일부는 장바구니에서 찾을 수 없어 제외되었습니다.
        </p>
      )}
      <CheckoutForm items={items} itemIds={validItemIds} member={member} />
    </div>
  );
}
/**
 * [안내 UI 헬퍼 컴포넌트]
 * - 잘못된 쿼리·빈 조회 결과·회원정보 없음 케이스에서 동일한 안내 카드와 /cart 이동 버튼을 재사용한다.
 */
function CheckoutNotice({ message }: { message: string }) {
  return (
    <Card className="flex flex-col items-center justify-center gap-4 py-15 text-center">
      <p className="text-sm font-medium text-[#151821]">{message}</p>
      <Link href="/cart">
        <Button variant="primary" size="md">
          장바구니로 돌아가기
        </Button>
      </Link>
    </Card>
  );
}
