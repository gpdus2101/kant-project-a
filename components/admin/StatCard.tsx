// 대시보드 통계 카드 컴포넌트
import Card from "@/components/ui/Card";
import type { StatCardProps } from "@/types/dashboard";

export default function StatCard({ title, value, unit }: StatCardProps) {
  return (
    <Card>
      <p className="text-sm font-medium text-gray-500">{title}</p>

      <p className="mt-3 text-3xl font-bold text-gray-900">
        {value.toLocaleString("ko-KR")}
        <span className="ml-1 text-sm font-medium text-gray-500">{unit}</span>
      </p>
    </Card>
  );
}
