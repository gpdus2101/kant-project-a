"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/ui/Logo";

const gnbItems = [
    {
        label: "대시보드",
        href: "/admin",
    },
    {
        label: "주문 관리",
        href: "/admin/orders",
    },
    {
        label: "메뉴 관리",
        href: "/admin/menus",
    },
    {
        label: "옵션/배지 관리",
        href: "/admin/options",
    },
    {
        label: "회원 관리",
        href: "/admin/members",
    },
];

export default function AdminSidebar({ children }: { children?: React.ReactNode }) {
    const pathname = usePathname();
    const isActive = (href: string) => {
        // "/admin"은 정확히 일치할 때만, 나머지는 하위 경로 (/admin/...) 까지 active
        return href === "/admin" ? pathname === href : pathname.startsWith(href);
    };

    return (
        <div className="sticky top-0 flex flex-col w-[200px] h-screen self-start z-10 bg-[#151821] py-7 px-3.5">
            <Link href="/admin" aria-label="반반" className="flex items-center px-3 pb-6 gap-2">
                <Logo width={30} version={2} />
                <span className="font-light text-lg text-white text-[16px]">관리자</span>
            </Link>
            <ul className="gnb mt-6">
                {gnbItems.map((item, idx) => (
                    <li key={idx}>
                        <Link
                            href={item.href}
                            className={`block w-full py-2.5 px-3 leading-[1em] rounded-lg mb-1 text-[#B4BAC7] text-[14px] hover:text-white hover:bg-[#2A2F3B] hover:font-bold duration-300 ease-in-out
                            ${isActive(item.href) ? "bg-[#2A2F3B] font-bold text-white" : ""}`}
                        >
                            {item.label}
                        </Link>
                    </li>
                ))}
            </ul>
            <Link
                href="/"
                className="flex items-center gap-1 text-[13px] mt-5 px-3 py-2.5 text-[#8C93A3] hover:text-white duration-300 ease-in-out"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4"
                    aria-hidden="true"
                >
                    <path d="M19 12H5" />
                    <path d="M12 19l-7-7 7-7" />
                </svg>
                고객 화면으로
            </Link>

            {/* 하단 관리자 정보 + 로그아웃 (서버 컴포넌트 AdminUserMenu가 들어옴) */}
            {children}
        </div>
    );
}
