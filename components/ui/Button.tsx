import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary";
type Size = "xs" | "sm" | "md";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: Variant;
    size?: Size;
};

const variantClass: Record<Variant, string> = {
    primary:
        "border-(--color-main) bg-(--color-main) text-white font-medium hover:bg-[#235cec] hover:border-[#235cec] hover:font-bold",
    secondary: "border-[#D7DBE3] bg-white text-[#151821] hover:font-medium",
};

const sizeClass: Record<Size, string> = {
    xs: "h-6 px-2 text-xs rounded-md",
    sm: "h-8 px-3 text-xs rounded-lg",
    md: "h-10 px-4 text-sm rounded-lg",
};

export default function Button({
    variant = "secondary",
    size = "md",
    type = "button",
    className = "",
    ...props
}: ButtonProps) {
    return (
        <button
            type={type}
            className={`border cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed duration-300 ease-in-out ${variantClass[variant]} ${sizeClass[size]} ${className}`}
            {...props}
        />
    );
}
