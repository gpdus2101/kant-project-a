// 오류·404 화면에서 쓰는 공통 안내 UI
import type { ReactNode } from "react";

type StatusMessageProps = {
    code?: string; // 제목 위에 크게 보이는 문구 (예: 404)
    title: string;
    description?: ReactNode;
    actions?: ReactNode; // 하단 버튼
    className?: string;
};

export default function StatusMessage({ code, title, description, actions, className = "" }: StatusMessageProps) {
    return (
        <div
            className={`flex min-h-[60vh] w-full flex-col items-center justify-center px-4 text-center ${className}`}
        >
            {code && <p className="mb-2 text-5xl font-bold text-(--color-main)">{code}</p>}
            <h1 className="text-xl font-bold text-[#151821]">{title}</h1>
            {description && <p className="mt-2 text-sm text-[#5E6472]">{description}</p>}
            {actions && <div className="mt-6 flex justify-center gap-2">{actions}</div>}
        </div>
    );
}
