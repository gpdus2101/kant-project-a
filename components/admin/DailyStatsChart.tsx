"use client";

import Card from "@/components/ui/Card";
import type { DailyStatsChartProps } from "@/types/dashboard";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

// 일별 주문 수 및 매출 차트
export default function DailyStatsChart({ data }: DailyStatsChartProps) {
  // 주문 데이터가 없는 경우
  if (data.length === 0 || data.every((item) => item.orderCount === 0)) {
    return (
      <Card>
        <h2 className="mb-4 text-lg font-bold">일별 주문 및 매출</h2>

        <p className="py-10 text-center text-sm text-gray-500">
          해당 기간의 주문 내역이 없습니다.
        </p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {/* 일별 주문 수 막대 차트 */}
      <Card className="min-w-0">
        <h2 className="mb-4 text-lg font-bold">일별 주문 수</h2>

        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />

            <XAxis
              dataKey="date"
              tickFormatter={(date) => date.slice(5)}
              fontSize={12}
            />

            <YAxis allowDecimals={false} fontSize={12} unit="건" />

            <Tooltip
              formatter={(value) =>
                `${Number(value ?? 0).toLocaleString("ko-KR")}건`
              }
            />

            <Bar
              dataKey="orderCount"
              name="주문 수"
              fill="#8EAFE0"
              radius={[4, 4, 0, 0]}
              maxBarSize={45}
            />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* 일별 매출 선 차트 */}
      <Card className="min-w-0">
        <h2 className="mb-4 text-lg font-bold">일별 매출 추이</h2>

        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />

            <XAxis
              dataKey="date"
              tickFormatter={(date) => date.slice(5)}
              fontSize={12}
            />

            <YAxis
              fontSize={12}
              width={75}
              tickFormatter={(value) => Number(value).toLocaleString("ko-KR")}
            />

            <Tooltip
              formatter={(value) =>
                `${Number(value ?? 0).toLocaleString("ko-KR")}원`
              }
            />

            <Line
              type="linear"
              dataKey="sales"
              name="매출"
              stroke="#7998C8"
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}
