import type { SVGProps } from "react";

// SVG 기본 속성에 version(string)이 있어서 충돌하므로 제외
type LogoProps = Omit<SVGProps<SVGSVGElement>, "version"> & {
    width?: number;
    /** 1: 기본(사용자용, 배경 없음) / 2: 관리자용(흰 박스 배경) */
    version?: 1 | 2;
};

const LOGO_PATH = "M36.5 31.25H51.5V63.75H96.5V31.25H111.5V116.75H36.5ZM51.5 78.75V101.75H96.5V78.75Z";

export default function Logo({ width = 40, version = 1, ...props }: LogoProps) {
    const isAdmin = version === 2;

    return (
        <svg viewBox="0 0 148 148" width={width} {...props}>
            <title>반반</title>
            {isAdmin && <rect width="148" height="148" rx="34" fill="#FFFFFF" />}
            <rect x="44" y="71" width="60" height="38" fill="#FFB3CB" />
            <path fill="var(--logo-color, #2340D9)" d={LOGO_PATH} />
        </svg>
    );
}
