'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// 마이페이지 메뉴 목록
const menus = [
  {
    name: '회원정보',
    href: '/mypage',
  },
  {
    name: '주문 내역',
    href: '/mypage/orders',
  },
];

// 마이페이지 메뉴 컴포넌트
export default function MypageNav() {
  const pathname = usePathname();

  return (
    <nav>
      <ul className="flex gap-2 md:flex-col">
        {menus.map((menu) => {
          // 현재 선택된 메뉴 확인
          const isActive =
            menu.href === '/mypage'
              ? pathname === menu.href
              : pathname === menu.href || pathname.startsWith(`${menu.href}/`);

          return (
            <li key={menu.href} className="flex-1">
              <Link
                href={menu.href}
                aria-current={isActive ? 'page' : undefined}
                className={`block rounded-lg px-4 py-3 text-sm transition-colors ${
                  isActive
                    ? 'bg-blue-50 font-bold text-[#2557D6]'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {menu.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
