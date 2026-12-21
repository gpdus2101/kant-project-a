import PageHeader from "@/components/admin/PageHeader";

export default function Loading() {
    return (
        <div className="w-full">
            <PageHeader title="메뉴 관리" />
            <div className="text-sm text-[#5E6472]">메뉴 목록을 불러오는 중 ...</div>
        </div>
    );
}
