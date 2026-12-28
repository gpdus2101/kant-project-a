import PageHeader from "@/components/admin/PageHeader";
import Loading from "@/components/ui/Loading";

export default function OptionsLoading() {
    return (
        <div className="w-full">
            <PageHeader title="옵션 관리" />
            <Loading message="옵션 목록을 불러오는 중입니다." />
        </div>
    );
}
