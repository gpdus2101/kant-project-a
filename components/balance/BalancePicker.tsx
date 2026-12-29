// 추천 메뉴를 여러 개 골라 기본 옵션으로 한 번에 담기
"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { addMenusToCart, type AddToCartResult } from "@/app/(shop)/(contained)/cart/actions";
import MenuCardImage from "@/components/menu/MenuCardImage";
import Button from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/Icons";
import Modal from "@/components/ui/Modal";
import type { Temp } from "@/lib/menu-options";
import type { Menu } from "@/types/menu";

type PickerMenu = Pick<Menu, "id" | "name" | "brand" | "price" | "calories" | "stock"> & {
    imageUrl: string | null;
    hotImageUrl: string | null;
};

type BalancePickerProps = {
    menus: PickerMenu[];
    temp: Temp; // 질문에서 고른 온도
    loginHref: string; // 로그인 후 이 화면으로 돌아오는 주소
    children: ReactNode; // 목록과 담기 바 사이에 들어갈 링크
};

const ERROR_MESSAGE: Partial<Record<AddToCartResult, string>> = {
    soldout: "품절되어 담을 수 없습니다.",
    stock: "재고보다 많이 담을 수 없습니다. 장바구니에 담은 수량을 확인해 주세요.",
    invalid: "담을 수 없는 메뉴가 있습니다. 새로고침한 뒤 다시 선택해 주세요.",
    error: "장바구니에 담지 못했습니다. 잠시 후 다시 시도해 주세요.",
};

export default function BalancePicker({ menus, temp, loginHref, children }: BalancePickerProps) {
    const router = useRouter();
    const [checkedIds, setCheckedIds] = useState<number[]>([]);
    // 고른 뒤 품절된 메뉴는 선택에서 제외
    const selectedIds = checkedIds.filter(id => menus.some(menu => menu.id === id && menu.stock !== 0));
    const [modal, setModal] = useState<"ok" | "login" | null>(null);
    const [error, setError] = useState("");
    const [pending, startTransition] = useTransition();

    const total = menus.reduce((sum, menu) => (selectedIds.includes(menu.id) ? sum + menu.price : sum), 0);
    const isLoginModal = modal === "login";

    const toggle = (id: number) => {
        setError("");
        setCheckedIds(prev => (prev.includes(id) ? prev.filter(value => value !== id) : [...prev, id]));
    };

    const submit = () => {
        setError("");
        startTransition(async () => {
            const { result, menuName } = await addMenusToCart(selectedIds, temp);
            if (result === "ok") setCheckedIds([]);
            if (result === "ok" || result === "login") setModal(result);
            else {
                setError([menuName, ERROR_MESSAGE[result]].filter(Boolean).join(": "));
                if (result === "soldout" || result === "stock") router.refresh(); // 최신 재고 표시
            }
        });
    };

    return (
        <>
            {menus.length > 0 ? (
                <fieldset disabled={pending} className="mt-8 min-w-0">
                    <legend className="sr-only">장바구니에 담을 메뉴 선택 (여러 개 가능)</legend>
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        {menus.map(menu => (
                            <label key={menu.id} className="group relative block cursor-pointer has-disabled:cursor-not-allowed">
                                <input
                                    type="checkbox"
                                    checked={selectedIds.includes(menu.id)}
                                    disabled={menu.stock === 0}
                                    onChange={() => toggle(menu.id)}
                                    className="peer sr-only"
                                />
                                <span className="block overflow-hidden rounded-2xl bg-[#FFFDF8] ring-(--color-main) transition-shadow duration-300 group-hover:shadow-lg peer-checked:ring-4 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-6 peer-focus-visible:outline-(--color-main)">
                                    <MenuCardImage
                                        imageUrl={menu.imageUrl}
                                        hotImageUrl={menu.hotImageUrl}
                                        soldOut={menu.stock === 0}
                                        alt=""
                                    />
                                    <span className="block p-3 text-[#2A1510]">
                                        <span className="block text-xs opacity-75">{menu.brand}</span>
                                        <span className="mt-1 block truncate text-sm font-medium">{menu.name}</span>
                                        <span className="mt-2 flex items-baseline justify-between">
                                            <span className="text-base font-bold">
                                                {menu.price.toLocaleString("ko-KR")}원
                                            </span>
                                            <span className="text-xs opacity-75">
                                                {menu.calories.toLocaleString("ko-KR")}kcal
                                            </span>
                                        </span>
                                    </span>
                                </span>
                                <span
                                    aria-hidden="true"
                                    className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full border-2 border-[#2A1510]/40 bg-[#FFFDF8] text-transparent peer-disabled:hidden peer-checked:border-(--color-main) peer-checked:bg-(--color-main) peer-checked:text-white"
                                >
                                    <CheckIcon size={20} strokeWidth={2.5} />
                                </span>
                            </label>
                        ))}
                    </div>
                </fieldset>
            ) : (
                <p className="mx-auto mt-8 max-w-md rounded-2xl bg-[#FFFDF8] px-6 py-16 text-center text-[#2A1510]">
                    조건에 맞는 메뉴가 없습니다.
                </p>
            )}

            {children}

            {menus.length > 0 && (
                <div className="sticky bottom-4 z-10 mx-auto mt-6 max-w-2xl rounded-2xl border-2 border-[#2A1510] bg-[#FFFDF8] p-3 pl-5 text-[#2A1510] shadow-lg">
                    <div className="flex items-center justify-between gap-4">
                        <div aria-live="polite">
                            <p className="text-sm font-bold md:text-base">
                                {selectedIds.length > 0
                                    ? `${selectedIds.length}잔 선택 · ${total.toLocaleString("ko-KR")}원`
                                    : "마시고 싶은 메뉴를 골라 주세요"}
                            </p>
                            <p className="mt-0.5 text-xs opacity-75">{temp} · 기본 옵션으로 담겨요</p>
                        </div>
                        <Button
                            variant="primary"
                            className="h-12 shrink-0 rounded-full! px-6 font-bold"
                            disabled={pending || selectedIds.length === 0}
                            onClick={submit}
                        >
                            {pending ? "담는 중" : "장바구니 담기"}
                        </Button>
                    </div>
                    {error && (
                        <p role="alert" className="mt-2 text-sm text-red-600">
                            {error}
                        </p>
                    )}
                </div>
            )}

            <Modal
                open={modal !== null}
                title={isLoginModal ? "로그인이 필요합니다" : "장바구니에 담았습니다"}
                confirmText={isLoginModal ? "로그인" : "장바구니 보기"}
                cancelText={isLoginModal ? "취소" : "계속 둘러보기"}
                onConfirm={() => {
                    setModal(null);
                    router.push(isLoginModal ? loginHref : "/cart");
                }}
                onClose={() => setModal(null)}
            >
                {isLoginModal ? "로그인한 뒤 메뉴를 담을 수 있습니다." : "장바구니로 이동할까요?"}
            </Modal>
        </>
    );
}
