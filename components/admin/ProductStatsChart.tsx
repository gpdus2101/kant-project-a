"use client";

import Card from "@/components/ui/Card";
import type { ProductStatsChartProps } from "@/types/dashboard";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

// 카테고리별 차트 색상
const CATEGORY_COLORS: Record<string, string> = {
  커피: "#2340D9",
  음료: "#73B5ED",
  "프라페·스무디": "#F1A9BD",
  티: "#A7A3DF",
  "에이드·주스": "#F5CD75",
};

// 상품 판매 통계 차트
export default function ProductStatsChart({
  categorySales,
  topProducts,
}: ProductStatsChartProps) {
  // 카테고리별 총 판매량 계산
  const totalQuantity = categorySales.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  // 도넛 차트에 색상 추가
  const chartData = categorySales.map((item) => ({
    ...item,
    fill: CATEGORY_COLORS[item.category] ?? "#9CA3AF",
  }));

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {/* 카테고리별 판매 비율 */}
      <Card className="min-w-0">
        <h2 className="mb-4 text-lg font-bold">카테고리별 판매 비율</h2>

        {totalQuantity === 0 ? (
          <p className="py-10 text-center text-sm text-gray-500">
            판매 내역이 없습니다.
          </p>
        ) : (
          <>
            <div className="relative">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="quantity"
                    nameKey="category"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    stroke="none"
                  />

                  <Tooltip
                    formatter={(value) =>
                      `${Number(value ?? 0).toLocaleString("ko-KR")}잔`
                    }
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* 도넛 차트 중앙 총 판매량 */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-2xl font-bold">
                  {totalQuantity.toLocaleString("ko-KR")}잔
                </p>

                <p className="text-xs text-gray-500">총 판매량</p>
              </div>
            </div>

            {/* 카테고리별 범례 및 판매 비율 */}
            <div className="space-y-3">
              {chartData.map((item) => (
                <div
                  key={item.category}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded"
                      style={{ backgroundColor: item.fill }}
                    />

                    <span>{item.category}</span>
                  </div>

                  <div className="flex items-center gap-4">
                    <span>{item.quantity}잔</span>

                    <span className="w-14 text-right text-gray-500">
                      {((item.quantity / totalQuantity) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      {/* 인기 상품 TOP 5 */}
      <Card className="min-w-0">
        <h2 className="mb-4 text-lg font-bold">인기 상품 TOP 5</h2>

        {topProducts.length === 0 ? (
          <p className="py-10 text-center text-sm text-gray-500">
            판매 내역이 없습니다.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={340}>
            <BarChart
              data={topProducts}
              layout="vertical"
              margin={{ right: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />

              <XAxis
                type="number"
                allowDecimals={false}
                unit="잔"
                fontSize={12}
              />

              <YAxis type="category" dataKey="name" width={135} fontSize={12} />

              <Tooltip
                formatter={(value) =>
                  `${Number(value ?? 0).toLocaleString("ko-KR")}잔`
                }
              />

              <Bar
                dataKey="quantity"
                name="판매량"
                fill="#2340D9"
                radius={[0, 4, 4, 0]}
                maxBarSize={35}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>
    </div>
  );
}
