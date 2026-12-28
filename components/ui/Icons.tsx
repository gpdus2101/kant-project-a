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

/* 검색 입력창 돋보기 아이콘 */
export function SearchIcon(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16 L20.5 20.5" />
        </svg>
    );
}

/* 셀렉트박스 화살표 아이콘 */
export function ChevronDownIcon(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M6 9 L12 15 L18 9" />
        </svg>
    );
}

/* 페이징 처음(<<) 아이콘 */
export function ChevronsLeftIcon(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M12 6 L6 12 L12 18" />
            <path d="M18 6 L12 12 L18 18" />
        </svg>
    );
}

/* 페이징 이전(<) 아이콘 */
export function ChevronLeftIcon(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M15 6 L9 12 L15 18" />
        </svg>
    );
}

/* 페이징 다음(>) 아이콘 */
export function ChevronRightIcon(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M9 6 L15 12 L9 18" />
        </svg>
    );
}

/* 페이징 마지막(>>) 아이콘 */
export function ChevronsRightIcon(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M6 6 L12 12 L6 18" />
            <path d="M12 6 L18 12 L12 18" />
        </svg>
    );
}

/* 관리자 사이드바 로그아웃 아이콘 */
export function LogoutIcon(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M9 21 H5 a2 2 0 0 1 -2 -2 V5 a2 2 0 0 1 2 -2 H9" />
            <path d="M16 17 L21 12 L16 7" />
            <path d="M21 12 H9" />
        </svg>
    );
}

/* 닫기 / 삭제(X) 아이콘 */
export function CloseIcon(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M6 6 L18 18" />
            <path d="M18 6 L6 18" />
        </svg>
    );
}

/* 선택됨(체크) 아이콘 */
export function CheckIcon(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M5 12.5 L10 17.5 L19 7.5" />
        </svg>
    );
}
