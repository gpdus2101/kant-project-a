import PageHeader from "@/components/admin/PageHeader";
import Loading from "@/components/ui/Loading";

export default function MembersLoading() {
    return (
        <div className="w-full">
            <PageHeader title="회원관리" />
            <Loading message="회원 목록을 불러오는 중입니다." />
        </div>
    );
}
