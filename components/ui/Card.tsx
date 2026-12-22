import type { HTMLAttributes } from "react";

type Padding = "none" | "sm" | "md";

type CardProps = HTMLAttributes<HTMLDivElement> & {
    padding?: Padding;
};

const paddingClass: Record<Padding, string> = {
    none: "",
    sm: "p-3",
    md: "p-5",
};

export default function Card({ padding = "md", className = "", ...props }: CardProps) {
    return (
        <div
            className={`rounded-lg border border-gray-200 bg-white ${paddingClass[padding]} ${className}`}
            {...props}
        />
    );
}
