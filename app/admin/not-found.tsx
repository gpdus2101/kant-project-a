// 관리자 404 화면 (사이드바 유지)
import Link from "next/link";
import Button from "@/components/ui/Button";
import StatusMessage from "@/components/ui/StatusMessage";

export default function AdminNotFound() {
    return (
        <StatusMessage
            code="404"
            title="정보를 찾을 수 없습니다"
            description="주소가 잘못되었거나 삭제된 데이터입니다."
            actions={
                <Link href="/admin">
                    <Button variant="primary">대시보드로</Button>
                </Link>
            }
        />
    );
}
