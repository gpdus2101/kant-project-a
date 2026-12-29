// 반반 질문 결과 화면 (질문 화면처럼 반으로 나뉜 배경)
import Link from "next/link";
import BalancePicker from "@/components/balance/BalancePicker";
import HalfCup from "@/components/balance/HalfCup";
import MarkQuestionSeen from "@/components/balance/MarkQuestionSeen";
import { themeClass } from "@/components/balance/theme";
import {
    FIRST_QUESTION_HREF,
    getAnswerLabels,
    getLoginHref,
    getPreviousHref,
    getResultSides,
    type BalanceAnswers,
} from "@/lib/balance";
import { getHotImageUrl } from "@/lib/menu-images";
import { getBalanceMenus } from "@/lib/menus";

const linkClass =
    "flex h-11 items-center rounded-full bg-[#FFFDF8] px-5 text-sm font-bold text-[#2A1510] outline-none hover:underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-(--color-main)";
const cupClass = "h-24 w-12 shrink-0 md:h-44 md:w-22";

export default async function BalanceResult({ answers }: { answers: BalanceAnswers }) {
    const menus = await getBalanceMenus(answers);
    const { left, right } = getResultSides(answers);

    return (
        <section
            data-balance
            data-balance-result
            data-left={left.theme}
            data-right={right.theme}
            className="relative isolate min-h-[calc(100svh-4rem)] md:-mt-16 md:min-h-svh md:pt-16"
        >
            <MarkQuestionSeen />
            <div aria-hidden="true" className="absolute inset-0 -z-10 flex">
                <div className={`w-1/2 ${themeClass[left.theme].box}`} />
                <div className={`w-1/2 ${themeClass[right.theme].box}`} />
            </div>

            <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-6 md:pt-10">
                {/* 컵 가운데가 배경 경계선에 오도록 양쪽을 같은 너비로 배치 */}
                <h1
                    aria-label={`반반이 고른 ${menus.length}잔`}
                    className="flex items-center font-display text-[min(5.6vw,2.25rem)] leading-tight whitespace-nowrap md:text-[min(4.5vw,3.625rem)]"
                >
                    <span className={`flex flex-1 items-center justify-end gap-3 md:gap-7 ${themeClass[left.theme].text}`}>
                        반반이 고른
                        <HalfCup drink={left.drink} side="left" className={cupClass} />
                    </span>
                    <span className={`flex flex-1 items-center gap-3 md:gap-7 ${themeClass[right.theme].text}`}>
                        <HalfCup drink={right.drink} side="right" className={cupClass} />
                        {menus.length}잔
                    </span>
                </h1>
                <p className="mx-auto mt-5 w-fit rounded-full bg-[#FFFDF8] px-5 py-2 text-center text-sm font-bold text-[#2A1510]">
                    {getAnswerLabels(answers).join(" · ")}
                </p>

                {/* 답변이 바뀌면 선택 초기화 */}
                <BalancePicker
                    key={JSON.stringify(answers)}
                    loginHref={getLoginHref(answers)}
                    temp={answers.temp === "hot" ? "HOT" : "ICE"}
                    menus={menus.map(menu => ({
                        id: menu.id,
                        name: menu.name,
                        brand: menu.brand,
                        price: menu.price,
                        calories: menu.calories,
                        stock: menu.stock,
                        imageUrl: menu.image_url,
                        hotImageUrl: getHotImageUrl(menu.image_url, menu.temp_option),
                    }))}
                >
                    <nav aria-label="반반 질문 이동" className="mt-8 flex flex-wrap justify-center gap-2">
                        <Link href={getPreviousHref(answers) ?? FIRST_QUESTION_HREF} className={linkClass}>
                            이전 질문
                        </Link>
                        <Link href={FIRST_QUESTION_HREF} className={linkClass}>
                            처음부터 다시
                        </Link>
                        <Link href="/menu" className={linkClass}>
                            전체 메뉴 보기
                        </Link>
                    </nav>
                </BalancePicker>
            </div>
        </section>
    );
}
