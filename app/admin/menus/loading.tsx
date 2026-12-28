import PageHeader from "@/components/admin/PageHeader";
import Loading from "@/components/ui/Loading";

export default function MenusLoading() {
    return (
        <div className="w-full">
            <PageHeader title="메뉴 관리" />
            <Loading message="메뉴 목록을 불러오는 중입니다." />
        </div>
    );
}
