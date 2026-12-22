import { Suspense } from "react";
import AdminSidebar from "@/components/layout/AdminSidebar";
import AdminUserMenu from "@/components/layout/AdminUserMenu";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
    // 관리자 권한 확인 → 아니면 redirect("/admin/login")
    return (
        <div className="flex min-h-screen">
            <Suspense fallback={<div className="w-60 bg-[#eee]" />}>
                <AdminSidebar>
                    {/* 쿠키를 읽는 서버 컴포넌트라 Suspense로 감쌈 (cacheComponents) */}
                    <Suspense fallback={null}>
                        <AdminUserMenu />
                    </Suspense>
                </AdminSidebar>
            </Suspense>
            <main className="flex-1 min-w-0 p-8 pt-7 bg-slate-50">{children}</main>
        </div>
    );
}
