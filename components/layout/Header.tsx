import Link from "next/link";
import { BagIcon, UserIcon } from "@/components/ui/Icons";
import Logo from "@/components/ui/Logo";
import UserMenu from "./UserMenu";
import { Suspense } from "react";

export default function Header() {
    const cartCount = 0; // 장바구니 임시 수량

    return (
        <header className="shop-header fixed top-0 left-0 z-100 w-full bg-white border-b border-gray-200">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
                <Link href="/home" aria-label="반반 홈">
                    <Logo width={60} />
                </Link>
                <nav aria-label="사용자 메뉴" className="flex items-center gap-3 text-[15px]">
                    <Link href="/menu" className="mr-3 font-medium">
                        메뉴
                    </Link>
                    <Suspense fallback={null}>
                        {" "}
                        <UserMenu />{" "}
                    </Suspense>
                    <span className="shop-header-bar w-px h-4.5 mx-1.5 bg-[#e2e2e2]" aria-hidden="true"></span>

                    <Link href="/mypage" aria-label="마이페이지">
                        <UserIcon />
                    </Link>
                    <Link href="/cart" aria-label={`장바구니 ${cartCount}개`} className="relative">
                        <BagIcon />
                        <span className="absolute -right-2 -bottom-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-[11px] font-semibold text-white">
                            {cartCount}
                        </span>
                    </Link>
                </nav>
            </div>
        </header>
    );
}
