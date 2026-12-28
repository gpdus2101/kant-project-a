// 공통 404 화면
import Link from "next/link";
import Button from "@/components/ui/Button";
import StatusMessage from "@/components/ui/StatusMessage";

export default function RootNotFound() {
    return (
        <StatusMessage
            className="min-h-screen"
            code="404"
            title="페이지를 찾을 수 없습니다"
            description="주소가 잘못되었거나 삭제된 페이지입니다."
            actions={
                <Link href="/home">
                    <Button variant="primary">홈으로</Button>
                </Link>
            }
        />
    );
}
