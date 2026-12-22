import type { SVGProps } from "react";

type LogoProps = SVGProps<SVGSVGElement> & { width?: number };

export default function Logo({ width = 40, ...props }: LogoProps) {
    return (
        <svg viewBox="0 0 148 148" width={width}>
            <title>반반</title>
            {/* <rect width="148" height="148" rx="34" fill="#2340D9" /> */}
            <rect x="44" y="71" width="60" height="38" fill="#FFB3CB" />
            <path
                fill="#2340D9"
                d="M36.5 31.25H51.5V63.75H96.5V31.25H111.5V116.75H36.5ZM51.5 78.75V101.75H96.5V78.75Z"
            />
        </svg>
    );
}
