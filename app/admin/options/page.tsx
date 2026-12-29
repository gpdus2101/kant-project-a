import Link from "next/link";
import { redirect } from "next/navigation";
import OptionGroupForm from "@/components/admin/OptionGroupForm";
import OptionGroupList from "@/components/admin/OptionGroupList";
import PageHeader from "@/components/admin/PageHeader";
import Button from "@/components/ui/Button";
import { isAdminLoggedIn } from "@/lib/dal";
import { MAX_SORT_ORDER } from "@/lib/menu-options";
import { getAdminOptionGroups, getOptionGroupMenus } from "@/lib/options";

export default async function OptionsPage({ searchParams }: PageProps<"/admin/options">) {
    const loggedIn = await isAdminLoggedIn();
    if (!loggedIn) {
        redirect("/admin/login");
    }

    // groupId: 숫자면 수정, "new"면 등록, 없거나 잘못된 값이면 첫 번째 그룹
    const { groupId } = await searchParams;
    const groups = await getAdminOptionGroups();
    const selectedGroup =
        groupId === "new" ? undefined : (groups.find(group => String(group.id) === groupId) ?? groups[0]);
    const menus = selectedGroup ? await getOptionGroupMenus(selectedGroup.id) : [];
    const lastSortOrder = Math.max(0, ...groups.map(group => group.sort_order));
    const nextSortOrder = Math.min(lastSortOrder + 1, MAX_SORT_ORDER);

    return (
        <div className="w-full">
            <PageHeader
                title="옵션 관리"
                actions={
                    <Link href="/admin/options?groupId=new" scroll={false}>
                        <Button variant="primary">+ 옵션 그룹 추가</Button>
                    </Link>
                }
            />

            {/* 그룹 목록 + 등록·수정 폼 */}
            <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
                <div className="xl:w-75 xl:shrink-0">
                    <OptionGroupList groups={groups} selectedId={selectedGroup?.id} />
                </div>
                <div className="min-w-0 xl:flex-1">
                    <OptionGroupForm group={selectedGroup} menus={menus} nextSortOrder={nextSortOrder} />
                </div>
            </div>
        </div>
    );
}
