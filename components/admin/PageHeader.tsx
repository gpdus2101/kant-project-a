import type { ReactNode } from "react";

type PageHeaderProps = {
    title: string;
    count?: number;
    actions?: ReactNode;
};

export default function PageHeader({ title, count, actions }: PageHeaderProps) {
    return (
        <div className="flex justify-between items-center mb-5">
            <h2 className="text-[26px] font-bold">
                {title}
                {count !== undefined && <span className="text-[15px] text-[#5E6472] font-normal ml-2">{count}</span>}
            </h2>
            {actions && <div className="flex gap-2">{actions}</div>}
        </div>
    );
}
