import PageHeader from "@/components/admin/PageHeader";
import Loading from "@/components/ui/Loading";

export default function OrdersLoading() {
    return (
        <div className="w-full">
            <PageHeader title="주문 관리" />
            <Loading message="주문 목록을 불러오는 중입니다." />
        </div>
    );
}
