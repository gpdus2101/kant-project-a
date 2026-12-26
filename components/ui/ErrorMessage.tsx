// 공통 오류 UI (error.tsx에서 사용)
import Link from "next/link";
import Button from "@/components/ui/Button";
import StatusMessage from "@/components/ui/StatusMessage";

type ErrorMessageProps = {
    retry: () => void;
    homeHref?: string;
    homeLabel?: string;
    className?: string;
};

export default function ErrorMessage({ retry, homeHref = "/", homeLabel = "홈으로", className }: ErrorMessageProps) {
    return (
        <StatusMessage
            className={className}
            title="문제가 발생했습니다"
            description="일시적인 오류일 수 있습니다. 잠시 후 다시 시도해 주세요."
            actions={
                <>
                    <Link href={homeHref}>
                        <Button>{homeLabel}</Button>
                    </Link>
                    <Button variant="primary" onClick={() => retry()}>
                        다시 시도
                    </Button>
                </>
            }
        />
    );
}
