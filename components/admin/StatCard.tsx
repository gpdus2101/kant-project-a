// 대시보드 통계 카드 컴포넌트

import Card from "@/components/ui/Card";
import type { StatCardProps } from "@/types/dashboard";

export default function StatCard({ title, value, unit }: StatCardProps) {
    return (
        <Card>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="mt-2 text-2xl font-bold">
                {value.toLocaleString()}
                {unit}
            </p>
        </Card>
    );
}
