import { useId, type SelectHTMLAttributes } from "react";
import { ChevronDownIcon } from "@/components/ui/Icons";
import { fieldClass, fieldLabelClass, type FieldSize } from "@/components/ui/Input";

export type SelectOption = { value: string; label: string };

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "size" | "children"> & {
    options: readonly SelectOption[];
    size?: FieldSize;
    label?: string; // 셀렉트박스 위에 보이는 라벨
};

const sizeClass: Record<FieldSize, string> = {
    md: "h-10",
    lg: "h-10.5",
    xl: "h-11",
};

export default function Select({ options, size = "md", label, id, className = "", ...props }: SelectProps) {
    const autoId = useId();
    const selectId = id ?? autoId;

    return (
        <div className={`flex shrink-0 flex-col gap-1.5 ${className}`}>
            {label && (
                <label htmlFor={selectId} className={fieldLabelClass}>
                    {label}
                </label>
            )}
            <div className="relative flex items-center">
                <select
                    id={selectId}
                    className={`${fieldClass} cursor-pointer appearance-none border-[#D7DBE3] pl-4 pr-10 text-sm hover:border-[#B9BFCC] ${sizeClass[size]}`}
                    {...props}
                >
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
                <ChevronDownIcon size={16} className="pointer-events-none absolute right-3.5 text-gray-500" />
            </div>
        </div>
    );
}
