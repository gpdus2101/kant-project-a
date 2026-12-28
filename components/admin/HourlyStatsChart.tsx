"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import Card from "@/components/ui/Card";
import type { HourlyStatsChartProps } from "@/types/dashboard";

// 시간대별 주문량 차트
export default function HourlyStatsChart({ data }: HourlyStatsChartProps) {
  // 시간대 표시 형식 변환
  const chartData = data.map((item) => ({
    ...item,
    label: `${String(item.hour).padStart(2, "0")}시`,
  }));

  // 주문 데이터가 없는 경우
  const hasOrders = data.some((item) => item.orderCount > 0);

  return (
    <Card>
      <h2 className="mb-5 text-lg font-bold">시간대별 주문량</h2>

      {!hasOrders ? (
        <div className="flex h-[280px] items-center justify-center">
          <p className="text-sm text-gray-500">주문 데이터가 없습니다.</p>
        </div>
      ) : (
        <div className="h-[280px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />

              <XAxis dataKey="label" tick={{ fontSize: 11 }} minTickGap={8} />

              <YAxis
                allowDecimals={false}
                tickFormatter={(value) => `${value}건`}
                tick={{ fontSize: 12 }}
              />

              <Tooltip />

              <Bar
                dataKey="orderCount"
                name="주문 수"
                unit="건"
                fill="#8FCDBB"
                radius={[4, 4, 0, 0]}
                maxBarSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
