import type { ReactNode } from "react";
import Link from "next/link";

export type TableColumn<T> = {
    key: string; // 컬럼 식별자 (th/td의 key로 사용)
    header: ReactNode; // 헤더에 표시할 내용
    render: (row: T) => ReactNode; // 각 행에서 셀에 표시할 내용
    className?: string; // th/td에 추가할 클래스 (너비, 정렬 등. 기본은 중앙정렬)
    href?: (row: T) => string; // td에 링크 추가
};

type TableProps<T> = {
    columns: TableColumn<T>[];
    data: T[];
    rowKey: (row: T) => string | number;
    emptyMessage?: string;
    rowClassName?: (row: T) => string; // 행(tr)에 추가할 클래스 (선택된 행 강조 등)
};

export default function Table<T>({
    columns,
    data,
    rowKey,
    emptyMessage = "데이터가 없습니다.",
    rowClassName,
}: TableProps<T>) {
    if (!data || data.length === 0) {
        return <p className="py-8 text-center text-gray-500">{emptyMessage}</p>;
    }

    const tdPadding = "px-3 py-1.5";

    return (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full bg-white whitespace-nowrap text-center text-sm">
                <thead className="border-b border-gray-300 text-gray-500 text-[12px]">
                    <tr>
                        {columns.map(column => (
                            <th key={column.key} className={`p-3 ${column.className ?? ""}`}>
                                {column.header}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {data.map(row => (
                        <tr
                            key={rowKey(row)}
                            className={`border-b border-gray-100 ${rowClassName?.(row) || "hover:bg-gray-50"}`}
                        >
                            {columns.map(column => {
                                const value = column.render(row);
                                const content = value === null || value === undefined || value === "" ? "-" : value;

                                return (
                                    <td key={column.key} className={column.href ? "" : `${tdPadding} ${column.className ?? ""}`}>
                                        {column.href ? (
                                            <Link
                                                href={column.href(row)}
                                                className={`block cursor-pointer ${tdPadding} ${column.className ?? ""}`}
                                            >
                                                {content}
                                            </Link>
                                        ) : (
                                            content
                                        )}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
