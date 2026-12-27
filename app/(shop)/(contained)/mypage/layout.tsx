import MypageNav from '@/components/mypage/MypageNav';

// 마이페이지 공통 레이아웃
export default function ShopMypageLayout({ children }: LayoutProps<'/mypage'>) {
  return (
    <div className="mx-auto max-w-5xl py-8">
      <div className="flex flex-col gap-8 md:flex-row">
        {/* 마이페이지 사이드 메뉴 */}
        <aside className="w-full shrink-0 md:w-48">
          <h2 className="mb-5 text-xl font-bold">마이페이지</h2>

          <MypageNav />
        </aside>

        {/* 페이지별 콘텐츠 */}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
