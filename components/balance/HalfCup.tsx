// 위에서 본 컵의 반쪽 그림
import type { BalanceDrink } from "@/lib/balance";

const C = 200; // 컵 중심 좌표

type Side = -1 | 1; // -1: 왼쪽, 1: 오른쪽
type SideProps = { side: Side };

const sweep = (side: Side) => (side > 0 ? 1 : 0);

// 중심에서 거리 r, 각도 deg인 점의 좌표
const point = (r: number, deg: number, side: Side) => {
    const rad = (deg * Math.PI) / 180;
    return `${(C + side * r * Math.cos(rad)).toFixed(1)} ${(C + r * Math.sin(rad)).toFixed(1)}`;
};

function Half({ r, side, fill }: SideProps & { r: number; fill: string }) {
    return <path d={`M${C} ${C - r}A${r} ${r} 0 0 ${sweep(side)} ${C} ${C + r}Z`} fill={fill} />;
}

function Arc({ r, from, to, side, color }: SideProps & { r: number; from: number; to: number; color: string }) {
    return (
        <path
            d={`M${point(r, from, side)}A${r} ${r} 0 0 ${sweep(side)} ${point(r, to, side)}`}
            stroke={color}
            strokeWidth={7}
            strokeLinecap="round"
        />
    );
}

function Dot({ x, y, r, side, fill }: SideProps & { x: number; y: number; r: number; fill: string }) {
    return <circle cx={C + side * x} cy={C + y} r={r} fill={fill} />;
}

function Espresso({ side }: SideProps) {
    return (
        <>
            <Half r={178} side={side} fill="#C98A4B" />
            <Half r={160} side={side} fill="#A5622F" />
            <Half r={138} side={side} fill="#7A3F1D" />
            <Half r={108} side={side} fill="#582A14" />
            <Arc r={149} from={-62} to={-8} side={side} color="#E3B177" />
            <Arc r={122} from={18} to={66} side={side} color="#A5622F" />
            <Arc r={84} from={-50} to={6} side={side} color="#7A3F1D" />
            <Dot x={118} y={92} r={6} side={side} fill="#E3B177" />
            <Dot x={134} y={72} r={4} side={side} fill="#E3B177" />
            <Dot x={60} y={-132} r={5} side={side} fill="#E3B177" />
        </>
    );
}

const ICE_CUBES = [
    { x: 78, y: -92, rotate: 14 },
    { x: 112, y: 8, rotate: -18 },
    { x: 64, y: 92, rotate: 24 },
];

function Iced({ side }: SideProps) {
    return (
        <>
            <Half r={178} side={side} fill="#6B3218" />
            <Half r={164} side={side} fill="#4A2010" />
            {ICE_CUBES.map(({ x, y, rotate }) => {
                const cx = C + side * x;
                const cy = C + y;
                return (
                    <g key={y} transform={`rotate(${rotate * side} ${cx} ${cy})`}>
                        <rect x={cx - 38} y={cy - 38} width={76} height={76} rx={16} fill="#9A5F3C" />
                        <rect x={cx - 26} y={cy - 26} width={52} height={52} rx={10} fill="#C49270" />
                    </g>
                );
            })}
            <Dot x={28} y={-20} r={7} side={side} fill="#9A5F3C" />
            <Dot x={142} y={74} r={6} side={side} fill="#9A5F3C" />
            <Dot x={24} y={26} r={4} side={side} fill="#9A5F3C" />
        </>
    );
}

// 라떼아트 하트
const HEARTS = [
    { scale: 1, fill: "#FFF4E2" },
    { scale: 0.78, fill: "#C98A4B" },
    { scale: 0.6, fill: "#FFF4E2" },
    { scale: 0.4, fill: "#C98A4B" },
    { scale: 0.24, fill: "#FFF4E2" },
];

function Latte({ side }: SideProps) {
    return (
        <>
            <Half r={178} side={side} fill="#B9743F" />
            <Half r={162} side={side} fill="#A5622F" />
            {HEARTS.map(({ scale, fill }) => (
                <path
                    key={scale}
                    d="M0 128C60 84 132 20 122 -48C112 -104 34 -112 0 -58Z"
                    transform={`translate(${C} ${C}) scale(${side * scale} ${scale})`}
                    fill={fill}
                />
            ))}
        </>
    );
}

function Citrus({ side }: SideProps) {
    return (
        <>
            <Half r={178} side={side} fill="#F98A5B" />
            <Half r={164} side={side} fill="#FFF0DD" />
            {Array.from({ length: 5 }, (_, i) => {
                const from = -90 + i * 36 + 5;
                const to = from + 26;
                const fill = i % 2 ? "#F0503F" : "#F4604B";
                return (
                    <path
                        key={i}
                        d={`M${point(30, (from + to) / 2, side)}L${point(142, from, side)}A142 142 0 0 ${sweep(side)} ${point(142, to, side)}Z`}
                        fill={fill}
                        stroke={fill}
                        strokeWidth={10}
                        strokeLinejoin="round"
                    />
                );
            })}
        </>
    );
}

const BERRIES = [
    { x: 92, y: -96, r: 25 },
    { x: 124, y: -48, r: 19 },
    { x: 84, y: 104, r: 22 },
];

function Berry({ side }: SideProps) {
    return (
        <>
            <Half r={178} side={side} fill="#7B4BB3" />
            <Half r={158} side={side} fill="#F7EFFF" />
            <Half r={130} side={side} fill="#A77BD8" />
            <Half r={98} side={side} fill="#F7EFFF" />
            <Half r={66} side={side} fill="#A77BD8" />
            <Half r={34} side={side} fill="#F7EFFF" />
            {BERRIES.map(({ x, y, r }) => (
                <g key={y}>
                    <Dot x={x} y={y} r={r} side={side} fill="#33174F" />
                    <Dot x={x - 5} y={y - 5} r={r * 0.36} side={side} fill="#7B4BB3" />
                </g>
            ))}
        </>
    );
}

const DRINKS = { espresso: Espresso, iced: Iced, latte: Latte, citrus: Citrus, berry: Berry };

type HalfCupProps = {
    drink: BalanceDrink;
    side: "left" | "right";
    className?: string;
};

export default function HalfCup({ drink, side, className }: HalfCupProps) {
    const Drink = DRINKS[drink];
    const isLeft = side === "left";
    const sideValue: Side = isLeft ? -1 : 1;

    return (
        <svg viewBox={`${isLeft ? 0 : C} 0 ${C} ${C * 2}`} fill="none" aria-hidden="true" className={className}>
            <Half r={200} side={sideValue} fill="#FFFDF8" />
            <Drink side={sideValue} />
        </svg>
    );
}
