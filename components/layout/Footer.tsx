import Link from "next/link";

const footerLinks = [
    { label: "이용약관", href: "#" },
    { label: "개인정보처리방침", href: "#", bold: true },
    { label: "고객센터", href: "#" },
    { label: "매장찾기", href: "#" },
    { label: "공지사항", href: "#" },
];

export default function Footer() {
    return (
        <footer className="shop-footer bg-[#f9f9f9] border-t border-[#eee]">
            <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-8 text-center">
                <nav aria-label="푸터 메뉴">
                    <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-[13px] text-[#555]">
                        {footerLinks.map(({ label, href, bold }) => (
                            <li key={label}>
                                <Link href={href} className={`hover:underline ${bold ? "font-bold text-[#333]" : ""}`}>
                                    {label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <p className="text-xs text-[#777]">
                    본 사이트는 KANT 1차 프론트엔드 프로젝트로 제작된 학습용 사이트이며, 실제 주문 및 결제는 이루어지지
                    않습니다.
                </p>

                <p className="text-xs text-[#999]">
                    © 2026 KANT Project. All rights reserved.
                    <span className="mx-2">·</span>
                    <a
                        href="https://github.com/gpdus2101/kant-project-a"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                    >
                        GitHub
                    </a>
                </p>
            </div>
        </footer>
    );
}
