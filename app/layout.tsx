import type { Metadata } from "next";
import { Black_Han_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const pretendard = localFont({
    src: "./fonts/PretendardVariable.woff2",
    weight: "45 920",
    variable: "--font-pretendard",
    display: "swap",
});

// 제목용 글꼴 (font-display)
const blackHanSans = Black_Han_Sans({
    weight: "400",
    variable: "--font-black-han-sans",
    display: "swap",
    preload: false,
});

export const metadata: Metadata = {
    title: "banban coffee",
    description: "프랜차이즈 커스텀 메뉴 주문 사이트",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="ko" className={`${pretendard.variable} ${blackHanSans.variable} h-full antialiased`}>
            <body className="min-h-full flex flex-col">{children}</body>
        </html>
    );
}
