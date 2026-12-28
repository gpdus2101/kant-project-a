import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeader from "@/components/admin/PageHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { isAdminLoggedIn } from "@/lib/dal";

const TABS = [
    { value: "options", label: "옵션", href: "/admin/options" },
    { value: "badges", label: "배지", href: "/admin/options?tab=badges" },
];

export default async function OptionsPage({ searchParams }: PageProps<"/admin/options">) {
    const loggedIn = await isAdminLoggedIn();
    if (!loggedIn) {
        redirect("/admin/login");
    }

    const { tab } = await searchParams;
    const activeTab = TABS.find(t => t.value === tab) ?? TABS[0];

    return (
        <div className="w-full">
            <PageHeader title="옵션/배지 관리" />

            <Card className="mb-4">
                <nav aria-label="옵션/배지 탭" className="flex flex-wrap gap-2">
                    {TABS.map(t => {
                        const isActive = t.value === activeTab.value;
                        return (
                            <Link key={t.value} href={t.href} aria-current={isActive ? "page" : undefined}>
                                <Button size="sm" variant={isActive ? "primary" : "secondary"}>
                                    {t.label}
                                </Button>
                            </Link>
                        );
                    })}
                </nav>
            </Card>

            <p className="py-8 text-center text-gray-500">{activeTab.label} 관리 기능은 준비 중입니다.</p>
        </div>
    );
}
