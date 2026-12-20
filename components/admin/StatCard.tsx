// 대시보드 통계 카드 컴포넌트

import type { StatCardProps } from '@/types/dashboard';

export default function StatCard({ title, value, unit }: StatCardProps) {
  return (
    <div>
      <p>{title}</p>
      <p>
        {value.toLocaleString()}
        {unit}
      </p>
    </div>
  );
}
