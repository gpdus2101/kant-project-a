// 반반 질문의 순서와 문구 (답변은 URL에 저장)

export const QUESTION_SEEN_COOKIE = "question_seen"; // proxy.ts의 key와 같은 값
export const FIRST_QUESTION_HREF = "/?step=1"; // 질문 다시 하기

// 질문별 선택지 [왼쪽, 오른쪽]
const STEP_VALUES = {
    cat: ["coffee", "noncoffee"],
    temp: ["hot", "ice"],
    texture: ["clear", "creamy"],
    sweet: ["light", "sweet"],
    caf: ["high", "low"],
} as const;

type StepKey = keyof typeof STEP_VALUES;

export type BalanceAnswers = { [K in StepKey]?: (typeof STEP_VALUES)[K][number] };

export type BalanceTheme = "espresso" | "citrus" | "latte" | "berry";
export type BalanceDrink = BalanceTheme | "iced";

type ChoiceContent = {
    ask: string; // 질문 문구
    button: string;
    theme: BalanceTheme; // 배경색
    drink: BalanceDrink; // 컵 그림
};

export type BalanceChoice = ChoiceContent & { href: string };

const STEP_KEYS = Object.keys(STEP_VALUES) as StepKey[];

// 거쳐야 할 질문 목록 (커피 + 깔끔이면 당도 생략)
function getSteps({ cat, texture }: BalanceAnswers): StepKey[] {
    return cat === "coffee" && texture === "clear" ? STEP_KEYS.filter(key => key !== "sweet") : STEP_KEYS;
}

// URL에서 답변 읽기 (잘못된 값이 나오면 그 뒤는 무시)
export function parseAnswers(params: Record<string, string | string[] | undefined>): BalanceAnswers {
    let answers: BalanceAnswers = {};
    for (const key of STEP_KEYS) {
        if (!getSteps(answers).includes(key)) continue;
        const value = STEP_VALUES[key].find(v => v === params[key]);
        if (!value) break;
        answers = { ...answers, [key]: value };
    }
    return answers;
}

function balanceHref(answers: BalanceAnswers) {
    const query = new URLSearchParams(answers).toString();
    return query ? `/?${query}` : FIRST_QUESTION_HREF;
}

// 이전 질문 주소
export function getPreviousHref(answers: BalanceAnswers) {
    const lastKey = getSteps(answers).findLast(key => answers[key]);
    return lastKey && balanceHref(Object.fromEntries(Object.entries(answers).filter(([key]) => key !== lastKey)));
}

// 질문 문구와 그림
function getContent(step: StepKey, { cat, temp }: BalanceAnswers): [ChoiceContent, ChoiceContent] {
    const isCoffee = cat === "coffee";
    const blackCoffee: BalanceDrink = temp === "ice" ? "iced" : "espresso";

    switch (step) {
        case "cat":
            return [
                {
                    ask: "오늘은 커피,",
                    button: "커피 고르기",
                    theme: "espresso",
                    drink: "espresso",
                },
                {
                    ask: "아니면 논커피?",
                    button: "논커피 고르기",
                    theme: "citrus",
                    drink: "citrus",
                },
            ];
        case "temp":
            return [
                {
                    ask: "따뜻하게 한 잔,",
                    button: "HOT 고르기",
                    theme: isCoffee ? "latte" : "citrus",
                    drink: isCoffee ? "espresso" : "latte",
                },
                {
                    ask: "시원하게 한 잔?",
                    button: "ICE 고르기",
                    theme: isCoffee ? "espresso" : "berry",
                    drink: isCoffee ? "iced" : "berry",
                },
            ];
        case "texture":
            return isCoffee
                ? [
                      {
                          ask: "깔끔하게,",
                          button: "깔끔하게 고르기",
                          theme: "espresso",
                          drink: blackCoffee,
                      },
                      {
                          ask: "부드럽게?",
                          button: "부드럽게 고르기",
                          theme: "latte",
                          drink: "latte",
                      },
                  ]
                : [
                      {
                          ask: "맑고 깔끔하게,",
                          button: "깔끔하게 고르기",
                          theme: "citrus",
                          drink: "citrus",
                      },
                      {
                          ask: "부드럽고 진하게?",
                          button: "크리미하게 고르기",
                          theme: "berry",
                          drink: "berry",
                      },
                  ];
        case "sweet":
            return [
                {
                    ask: "달지 않게 가볍게,",
                    button: "라이트하게 고르기",
                    theme: isCoffee ? "espresso" : "latte",
                    drink: "latte",
                },
                {
                    ask: "달콤하게 듬뿍?",
                    button: "달달하게 고르기",
                    theme: "citrus",
                    drink: isCoffee ? "latte" : "citrus",
                },
            ];
        case "caf":
            return isCoffee
                ? [
                      {
                          ask: "카페인 든든하게,",
                          button: "고카페인 고르기",
                          theme: "espresso",
                          drink: blackCoffee,
                      },
                      {
                          ask: "카페인 가볍게?",
                          button: "저카페인 고르기",
                          theme: "latte",
                          drink: "latte",
                      },
                  ]
                : [
                      {
                          ask: "카페인 은은하게,",
                          button: "티카페인 고르기",
                          theme: "citrus",
                          drink: "citrus",
                      },
                      {
                          ask: "카페인 없이 편하게?",
                          button: "무카페인 고르기",
                          theme: "berry",
                          drink: "berry",
                      },
                  ];
    }
}

// 지금 보여줄 질문 (모두 답했으면 null)
export function getQuestion(answers: BalanceAnswers) {
    const steps = getSteps(answers);
    const index = steps.findIndex(key => !answers[key]);
    if (index === -1) return null;

    const step = steps[index];
    const [left, right] = getContent(step, answers);
    const [leftValue, rightValue] = STEP_VALUES[step];

    return {
        stepNo: index + 1,
        totalSteps: steps.length,
        left: { ...left, href: balanceHref({ ...answers, [step]: leftValue }) },
        right: { ...right, href: balanceHref({ ...answers, [step]: rightValue }) },
    };
}

// 로그인 주소 (추천 결과를 받은 상태면 답변을 함께 전달)
export function getLoginHref(answers: BalanceAnswers) {
    return getQuestion(answers) ? "/login" : `/login?${new URLSearchParams(answers)}`;
}

// 로그인 후 이동할 주소 (추천 결과를 받은 상태면 결과 화면, 아니면 홈)
export function getAfterLoginHref(answers: BalanceAnswers) {
    return getQuestion(answers) ? "/home" : balanceHref(answers);
}

// 결과 화면의 양쪽 배경색과 컵 그림
export function getResultSides({ cat, temp, texture }: BalanceAnswers): Record<
    "left" | "right",
    Pick<ChoiceContent, "theme" | "drink">
> {
    if (cat === "coffee") {
        const drink = temp === "ice" ? "iced" : "espresso";
        return {
            left: { theme: "espresso", drink },
            right: { theme: "latte", drink: texture === "creamy" ? "latte" : drink },
        };
    }
    return { left: { theme: "citrus", drink: "citrus" }, right: { theme: "berry", drink: "berry" } };
}

// 결과 화면의 선택 요약
export function getAnswerLabels({ cat, temp, texture, sweet, caf }: BalanceAnswers) {
    const isCoffee = cat === "coffee";
    const labels = [
        isCoffee ? "커피" : "논커피",
        temp === "hot" ? "HOT" : "ICE",
        texture === "clear" ? "깔끔" : "크리미",
    ];
    if (sweet) labels.push(sweet === "light" ? "라이트" : "달달");
    if (isCoffee) labels.push(caf === "high" ? "고카페인" : "저카페인");
    else labels.push(caf === "high" ? "티카페인" : "무카페인");
    return labels;
}
