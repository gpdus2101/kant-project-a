import PageHeader from "@/components/admin/PageHeader";
import Loading from "@/components/ui/Loading";

export default function MemberOrdersLoading() {
    return (
        <div className="w-full">
            <PageHeader title="주문 내역" />
            <Loading message="회원의 주문 내역을 불러오는 중입니다." />
        </div>
    );
}
