// 안내 또는 확인·취소 동작이 필요한 삭제·회원 탈퇴 화면 등에서 재사용하는 공통 모달
"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import Button from "@/components/ui/Button";

type ModalProps = {
    open: boolean;
    title: string;
    children?: ReactNode;
    onClose: () => void; // 취소 버튼, Esc, 바깥 영역 클릭
    onConfirm?: () => void; // 없으면 확인 버튼 하나만 있는 안내 모달
    confirmText?: string;
    cancelText?: string;
    pending?: boolean; // 처리 중에는 버튼과 닫기를 막음
};

export default function Modal({
    open,
    title,
    children,
    onClose,
    onConfirm,
    confirmText = "확인",
    cancelText = "취소",
    pending = false,
}: ModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();

    // open 값에 맞춰 브라우저 기본 dialog를 열고 닫는다
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    const requestClose = () => {
        if (!pending) onClose();
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-lg bg-white text-left whitespace-normal text-[#151821] shadow-lg backdrop:bg-black/40"
            // Esc: 바로 닫지 않고 부모의 open 값을 바꿔서 닫는다
            onCancel={(e) => {
                if (e.target !== e.currentTarget) return;
                e.preventDefault();
                requestClose();
            }}
            // 처리 중 Esc를 연달아 누르면 브라우저가 강제로 닫으므로 키 입력부터 막는다
            onKeyDown={(e) => {
                if (pending && e.key === "Escape") e.preventDefault();
            }}
            // 브라우저가 직접 닫은 경우에도 부모의 open 값을 맞춘다
            onClose={() => {
                if (open) onClose();
            }}
            // 안쪽 내용은 div가 덮고 있으므로 dialog 자체를 누르면 바깥 영역이다
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) requestClose();
            }}
        >
            <div className="p-6">
                <h2 id={titleId} className="text-lg font-bold">
                    {title}
                </h2>
                {children && <div className="mt-2 text-sm text-[#5E6472]">{children}</div>}

                <div className="mt-6 flex justify-end gap-2">
                    {onConfirm ? (
                        <>
                            <Button disabled={pending} onClick={requestClose}>
                                {cancelText}
                            </Button>
                            <Button variant="primary" disabled={pending} onClick={onConfirm}>
                                {confirmText}
                            </Button>
                        </>
                    ) : (
                        <Button variant="primary" disabled={pending} onClick={requestClose}>
                            {confirmText}
                        </Button>
                    )}
                </div>
            </div>
        </dialog>
    );
}
