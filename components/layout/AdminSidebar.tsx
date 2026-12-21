"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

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

export default function AdminSidebar() {
    const pathname = usePathname();
    const isActive = (href: string) => {
        // "/admin"은 정확히 일치할 때만, 나머지는 하위 경로 (/admin/...) 까지 active
        return href === "/admin" ? pathname === href : pathname.startsWith(href);
    };
    return (
        <div className="sticky top-0 h-screen self-start z-10 bg-white py-8 px-4 shadow-lg">
            <Link href="/admin" className="font-bold px-3 text-lg">
                KANT CAFE 관리자
            </Link>
            <ul className="gnb mt-6">
                {gnbItems.map((item, idx) => (
                    <li key={idx}>
                        <Link
                            href={item.href}
                            className={`block w-51.75 p-3 leading-[1em] rounded-lg mb-1 hover:bg-slate-100 hover:font-bold duration-300 ease-in-out
                            ${isActive(item.href) ? "bg-slate-100 font-bold" : ""}`}
                        >
                            {item.label}
                        </Link>
                    </li>
                ))}
            </ul>
            <Link href="/" className="flex items-center gap-1 text-sm mt-8 px-3">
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
        </div>
    );
}
