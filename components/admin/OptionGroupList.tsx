// 옵션 그룹 목록 (선택한 그룹 강조)
import Link from "next/link";
import Card from "@/components/ui/Card";
import { getGroupSummary } from "@/lib/menu-options";
import type { AdminOptionGroup } from "@/types/option";

type OptionGroupListProps = {
    groups: AdminOptionGroup[];
    selectedId?: number;
};

export default function OptionGroupList({ groups, selectedId }: OptionGroupListProps) {
    return (
        <Card padding="sm">
            <h3 className="px-1.5 pt-1 pb-3 text-[15px] font-bold text-[#151821]">옵션 그룹 ({groups.length})</h3>

            {groups.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-500">등록된 옵션 그룹이 없습니다.</p>
            ) : (
                <ul className="flex flex-col gap-1.5">
                    {groups.map(group => {
                        const isSelected = group.id === selectedId;
                        return (
                            <li key={group.id}>
                                <Link
                                    href={`/admin/options?groupId=${group.id}`}
                                    scroll={false}
                                    aria-current={isSelected ? "true" : undefined}
                                    className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 transition-colors ${
                                        isSelected
                                            ? "border-(--color-main) bg-(--color-main) text-white"
                                            : "border-gray-200 text-[#151821] hover:border-(--color-main)"
                                    }`}
                                >
                                    <span className="min-w-0">
                                        <span className="block truncate text-sm font-bold">{group.admin_name}</span>
                                        <span
                                            className={`block text-xs ${isSelected ? "text-white/80" : "text-[#5E6472]"}`}
                                        >
                                            {getGroupSummary(group)}
                                        </span>
                                    </span>
                                    <span className="shrink-0 text-xs">{group.options.length}개</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Card>
    );
}
