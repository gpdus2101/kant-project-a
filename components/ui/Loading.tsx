// 공통 로딩 UI
type LoadingProps = {
    message?: string;
    className?: string;
};

export default function Loading({ message = "불러오는 중입니다.", className = "" }: LoadingProps) {
    return (
        <div
            role="status"
            className={`flex min-h-[60vh] w-full flex-col items-center justify-center gap-4 ${className}`}
        >
            <span
                aria-hidden
                className="h-9 w-9 animate-spin rounded-full border-3 border-gray-200 border-t-(--color-main)"
            />
            <p className="text-sm text-[#5E6472]">{message}</p>
        </div>
    );
}
