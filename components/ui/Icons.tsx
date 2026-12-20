// 공통 아이콘
// 색은 currentColor라서 text-* 클래스로 바꿀 수 있습니다.
import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function baseProps({ size = 28, ...props }: IconProps) {
    return {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.5,
        strokeLinecap: "round" as const,
        strokeLinejoin: "round" as const,
        "aria-hidden": true,
        ...props,
    };
}

/* header 마이페이지 아이콘 */
export function UserIcon(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <circle cx="12" cy="7.5" r="3.5" />
            <path d="M4.5 20.5 L7.5 14 H16.5 L19.5 20.5" />
        </svg>
    );
}

/* header 장바구니 아이콘 */
export function BagIcon(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M9 9 V5 H15 V9" />
            <path d="M4 9 H20 V20.5 H4 Z" />
        </svg>
    );
}
