// 반반 질문·결과 화면이 함께 쓰는 색
import type { BalanceTheme } from "@/lib/balance";

export const themeClass: Record<BalanceTheme, { box: string; text: string; button: string }> = {
    espresso: { box: "bg-[#2A1510]", text: "text-[#F6DDB8]", button: "bg-[#F6DDB8] text-[#2A1510]" },
    citrus: { box: "bg-[#FFB39C]", text: "text-[#5C1220]", button: "bg-[#5C1220] text-[#FFE9E0]" },
    latte: { box: "bg-[#DDB892]", text: "text-[#3A1D10]", button: "bg-[#3A1D10] text-[#FBEBD8]" },
    berry: { box: "bg-[#C7B5EA]", text: "text-[#33174F]", button: "bg-[#33174F] text-[#F1EAFE]" },
};
