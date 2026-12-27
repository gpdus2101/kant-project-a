import PageHeader from "@/components/admin/PageHeader";
import Loading from "@/components/ui/Loading";

export default function OptionsLoading() {
    return (
        <div className="w-full">
            <PageHeader title="옵션/배지 관리" />
            <Loading />
        </div>
    );
}
