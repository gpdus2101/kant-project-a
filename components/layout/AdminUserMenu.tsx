// 관리자 사이드바 하단: 로그인 표시 + 로그아웃 버튼 (서버 컴포넌트)
// 쿠키로 로그인 여부를 확인해야 해서 서버에서 렌더링하고, AdminSidebar에 children으로 넘깁니다.

import { isAdminLoggedIn } from "@/lib/dal";
import { logoutAdmin } from "@/app/admin/login/actions";
import { UserIcon, LogoutIcon } from "@/components/ui/Icons";

export default async function AdminUserMenu() {
    const loggedIn = await isAdminLoggedIn();
    if (!loggedIn) return null;

    return (
        <div className="mt-auto pt-4 border-t border-[#2A2F3B]">
            <div className="flex items-center gap-2.5 px-3 py-2">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#2A2F3B] text-[#B4BAC7]">
                    <UserIcon size={18} />
                </span>
                {/* TODO: 현재 "관리자" 고정 텍스트로 표시 중 → 로그인한 관리자의 name 값으로 바인딩 필요 */}
                <span className="text-[14px] font-bold text-white">관리자</span>
            </div>
            <form action={logoutAdmin}>
                <button
                    type="submit"
                    className="flex items-center gap-1.5 w-full mt-1 px-3 py-2.5 rounded-lg text-[13px] text-[#8C93A3] hover:text-white hover:bg-[#2A2F3B] duration-300 ease-in-out cursor-pointer"
                >
                    <LogoutIcon size={16} strokeWidth={2} />
                    로그아웃
                </button>
            </form>
        </div>
    );
}
