// 문구와 색상을 전달받아 판매 상태·주문 상태 등 짧은 정보를 일관된 배지 형태로 표시한다.
import type { HTMLAttributes } from "react";

export type BadgeColor = "gray" | "blue" | "amber" | "green" | "red";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
    color?: BadgeColor;
};

const colorClass: Record<BadgeColor, string> = {
    gray: "bg-gray-100 text-gray-500 border-gray-200",
    blue: "bg-blue-50 text-blue-700 border-blue-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
    green: "bg-emerald-50 text-emerald-700 border-emerald-200",
    red: "bg-red-50 text-red-600 border-red-200",
};

export default function Badge({ color = "gray", className = "", ...props }: BadgeProps) {
    return (
        <span
            className={`inline-block rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap ${colorClass[color]} ${className}`}
            {...props}
        />
    );
}
