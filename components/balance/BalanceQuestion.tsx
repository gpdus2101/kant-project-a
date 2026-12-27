// 반반 질문 화면 (밝기·확대 효과는 globals.css)
import Link from "next/link";
import HalfCup from "@/components/balance/HalfCup";
import {
    getPreviousHref,
    getQuestion,
    type BalanceAnswers,
    type BalanceChoice,
    type BalanceTheme,
} from "@/lib/balance";

const themeClass: Record<BalanceTheme, { box: string; text: string; button: string }> = {
    espresso: { box: "bg-[#2A1510]", text: "text-[#F6DDB8]", button: "bg-[#F6DDB8] text-[#2A1510]" },
    citrus: { box: "bg-[#FFB39C]", text: "text-[#5C1220]", button: "bg-[#5C1220] text-[#FFE9E0]" },
    latte: { box: "bg-[#DDB892]", text: "text-[#3A1D10]", button: "bg-[#3A1D10] text-[#FBEBD8]" },
    berry: { box: "bg-[#C7B5EA]", text: "text-[#33174F]", button: "bg-[#33174F] text-[#F1EAFE]" },
};

function HalfLink({ choice, side }: { choice: BalanceChoice; side: "left" | "right" }) {
    const theme = themeClass[choice.theme];
    const isLeft = side === "left";

    return (
        <Link
            href={choice.href}
            scroll={false}
            aria-label={choice.button}
            className={`balance-half group absolute inset-y-0 w-1/2 overflow-hidden outline-none ${theme.box} ${theme.text} ${
                isLeft ? "left-0" : "right-0"
            }`}
        >
            <span
                className={`balance-content absolute inset-0 ${
                    isLeft ? "origin-[100%_43%] md:origin-[100%_56.25%]" : "origin-[0%_43%] md:origin-[0%_56.25%]"
                }`}
            >
                <span
                    className={`absolute top-[12%] font-display text-[min(5.6vw,2.25rem)] leading-tight whitespace-nowrap md:top-[15.75%] md:text-[min(4.5vw,3.625rem)] ${
                        isLeft ? "right-3 md:right-6" : "left-3 md:left-7"
                    }`}
                >
                    {choice.ask}
                </span>

                <HalfCup
                    drink={choice.drink}
                    side={side}
                    className={`absolute top-[43%] h-(--cup) w-[calc(var(--cup)/2)] -translate-y-1/2 md:top-[56.25%] ${
                        isLeft ? "right-0" : "left-0"
                    }`}
                />

                {/* 모바일: 컵 아래 / 데스크톱: 컵 옆 */}
                <span
                    className={`absolute inset-x-2 bottom-[18%] flex justify-center md:inset-x-auto md:top-[56.25%] md:bottom-auto md:w-52 md:-translate-y-1/2 ${
                        isLeft ? "md:right-[calc(var(--cup)/2+2.5rem)]" : "md:left-[calc(var(--cup)/2+2.5rem)]"
                    }`}
                >
                    <span
                        className={`flex h-12 w-full max-w-52 items-center justify-center rounded-full text-sm font-bold group-focus-visible:outline-3 group-focus-visible:outline-offset-3 group-focus-visible:outline-current md:h-14 md:text-[17px] ${theme.button}`}
                    >
                        {choice.button}
                    </span>
                </span>
            </span>
        </Link>
    );
}

export default function BalanceQuestion({ answers }: { answers: BalanceAnswers }) {
    const question = getQuestion(answers);
    if (!question) return null;

    const { left, right, stepNo, totalSteps } = question;
    const previousHref = getPreviousHref(answers);
    const linkClass = "underline underline-offset-3";

    return (
        <section
            data-balance
            data-left={left.theme}
            data-right={right.theme}
            className="balance relative h-[calc(100svh-4rem)] min-h-140 overflow-hidden md:-mt-16 md:h-svh md:min-h-160"
        >
            <h1 className="sr-only">
                {left.ask} {right.ask}
            </h1>

            <HalfLink choice={left} side="left" />
            <HalfLink choice={right} side="right" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-between px-4 pb-6 text-xs font-medium *:pointer-events-auto md:px-16 md:pb-10 md:text-base">
                <p className={`flex gap-3 md:gap-8 ${themeClass[left.theme].text}`}>
                    <span className="font-bold">
                        질문 {stepNo} / {totalSteps}
                    </span>
                    {previousHref && (
                        <Link href={previousHref} scroll={false} className={linkClass}>
                            이전 질문
                        </Link>
                    )}
                </p>
                <Link href="/home" className={`${linkClass} ${themeClass[right.theme].text}`}>
                    질문 없이 메뉴 고르기
                </Link>
            </div>
        </section>
    );
}
