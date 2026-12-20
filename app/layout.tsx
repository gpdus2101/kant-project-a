import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const pretendard = localFont({
    src: "./fonts/PretendardVariable.woff2",
    weight: "45 920",
    variable: "--font-pretendard",
    display: "swap",
});

export const metadata: Metadata = {
    title: "KANT CAFE", // 임시
    description: "프랜차이즈 커스텀 메뉴 주문 사이트",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="ko" className={`${pretendard.variable} h-full antialiased`}>
            <body className="min-h-full flex flex-col">{children}</body>
        </html>
    );
}
