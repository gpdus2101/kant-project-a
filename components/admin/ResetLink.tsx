// 검색 조건을 지우고 목록으로 돌아가는 초기화 링크 (공통 Button md와 같은 크기)
import Link from "next/link";

type ResetLinkProps = {
    href: string; // 검색 조건을 뺀 목록 주소
};

export default function ResetLink({ href }: ResetLinkProps) {
    return (
        <Link
            href={href}
            scroll={false}
            className="flex h-10 shrink-0 items-center rounded-lg border border-[#D7DBE3] bg-white px-4 text-sm text-[#151821] transition-colors hover:border-[#B9BFCC] hover:bg-gray-50"
        >
            초기화
        </Link>
    );
}
