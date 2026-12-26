import { useId, type InputHTMLAttributes, type ReactNode } from "react";

export type FieldSize = "md" | "lg" | "xl";

// input 기본 속성 + 아래 추가 속성 (size는 직접 만든 md/lg/xl 사용)
type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
    size?: FieldSize; // 높이
    label?: string; // 입력창 위 제목
    icon?: ReactNode; // 입력창 왼쪽 아이콘
    error?: string; // 입력창 아래 오류 문구
};

// Input, Select가 함께 쓰는 스타일
export const fieldClass =
    "w-full rounded-lg border bg-white text-[#151821] outline-none transition-colors focus:border-(--color-main) focus:ring-2 focus:ring-(--color-main)/15 disabled:cursor-not-allowed disabled:opacity-50";
export const fieldLabelClass = "text-sm font-medium text-[#151821]";

const sizeClass: Record<FieldSize, string> = {
    md: "h-10 text-sm",
    lg: "h-10.5 text-base",
    xl: "h-11 text-sm",
};

export default function Input({ size = "md", label, icon, error, id, className = "", ...props }: InputProps) {
    const autoId = useId();
    const inputId = id ?? autoId;
    const errorId = `${inputId}-error`;

    return (
        <div className={`flex flex-col gap-1.5 ${className}`}>
            {label && (
                <label htmlFor={inputId} className={fieldLabelClass}>
                    {label}
                </label>
            )}
            <div className="relative flex items-center">
                {icon && <span className="pointer-events-none absolute left-3.5 text-gray-400">{icon}</span>}
                <input
                    id={inputId}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? errorId : undefined}
                    className={`${fieldClass} placeholder:text-gray-400 ${sizeClass[size]} ${icon ? "pl-10 pr-3" : "px-3.5"} ${
                        error ? "border-red-500" : "border-[#D7DBE3] hover:border-[#B9BFCC]"
                    }`}
                    {...props}
                />
            </div>
            {error && (
                <p id={errorId} role="alert" className="text-xs text-red-600">
                    {error}
                </p>
            )}
        </div>
    );
}
