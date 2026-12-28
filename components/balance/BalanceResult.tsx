// 반반 질문 결과 화면
import Link from "next/link";
import MarkQuestionSeen from "@/components/balance/MarkQuestionSeen";
import MenuGrid from "@/components/menu/MenuGrid";
import Button from "@/components/ui/Button";
import { FIRST_QUESTION_HREF, getAnswerLabels, getPreviousHref, type BalanceAnswers } from "@/lib/balance";
import { getBalanceMenus } from "@/lib/menus";

export default async function BalanceResult({ answers }: { answers: BalanceAnswers }) {
    const menus = await getBalanceMenus(answers);

    return (
        <section className="mx-auto w-full max-w-6xl px-4 py-12">
            <MarkQuestionSeen />
            <h1 className="font-display text-3xl text-[#151821] md:text-5xl">반반이 고른 {menus.length}잔</h1>
            <p className="mt-3 text-[#5E6472]">{getAnswerLabels(answers).join(" · ")}</p>

            <div className="mt-8">
                {menus.length > 0 ? (
                    <MenuGrid menus={menus} temp={answers.temp} />
                ) : (
                    <p className="py-30 text-center text-gray-500">조건에 맞는 메뉴가 없습니다.</p>
                )}
            </div>

            <div className="mt-10 flex flex-wrap justify-center gap-2">
                <Link href={getPreviousHref(answers) ?? FIRST_QUESTION_HREF}>
                    <Button>이전 질문</Button>
                </Link>
                <Link href={FIRST_QUESTION_HREF}>
                    <Button>처음부터 다시</Button>
                </Link>
                <Link href="/menu">
                    <Button variant="primary">전체 메뉴 보기</Button>
                </Link>
            </div>
        </section>
    );
}
