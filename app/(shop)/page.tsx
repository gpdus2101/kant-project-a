import { Suspense } from "react";
import BalanceQuestion from "@/components/balance/BalanceQuestion";
import BalanceResult from "@/components/balance/BalanceResult";
import { getQuestion, parseAnswers } from "@/lib/balance";

// 메인 페이지 (반반 질문)
export default function ShopPage({ searchParams }: PageProps<"/">) {
    return (
        <Suspense fallback={<BalanceQuestion answers={{}} />}>
            <Balance searchParams={searchParams} />
        </Suspense>
    );
}

async function Balance({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
    const answers = parseAnswers(await searchParams);
    return getQuestion(answers) ? <BalanceQuestion answers={answers} /> : <BalanceResult answers={answers} />;
}
