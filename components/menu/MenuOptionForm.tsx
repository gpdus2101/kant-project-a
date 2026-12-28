"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addToCart, type AddToCartResult } from "@/app/(shop)/(contained)/cart/actions";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import QuantityStepper from "@/components/ui/QuantityStepper";
import {
    getDefaultQuantities,
    getTemps,
    isGroupVisible,
    MAX_QUANTITY,
    MAX_REQUEST_LENGTH,
    resolveOptions,
    type OptionGroup,
    type Temp,
} from "@/lib/menu-options";
import type { Menu } from "@/types/menu";

type MenuOptionFormProps = {
    menu: Pick<Menu, "id" | "price" | "temp_option" | "stock">;
    groups: OptionGroup[];
    defaultTemp?: Temp;
};

const LOW_STOCK = 10; // 이 개수 이하로 남으면 남은 수량 표시

const ERROR_MESSAGE: Partial<Record<AddToCartResult, string>> = {
    invalid: "선택한 옵션을 다시 확인해 주세요.",
    soldout: "품절된 메뉴입니다.",
    stock: "재고가 부족합니다. 장바구니에 이미 담은 수량도 확인해 주세요.",
    error: "장바구니에 담지 못했습니다. 잠시 후 다시 시도해 주세요.",
};

export default function MenuOptionForm({ menu, groups, defaultTemp }: MenuOptionFormProps) {
    const router = useRouter();
    const temps = getTemps(menu.temp_option);
    // 이전에 본 메뉴 화면이 숨겨진 채 남아 있어, 라디오 name이 겹치지 않도록 구분
    const formId = useId();

    const [temp, setTemp] = useState<Temp | null>(
        defaultTemp && temps.includes(defaultTemp) ? defaultTemp : (temps.at(-1) ?? null),
    );
    // 기본 선택지(is_default)는 1개로 시작
    const [optionQuantities, setOptionQuantities] = useState(() => getDefaultQuantities(groups));
    const [request, setRequest] = useState("");
    const [selectedQuantity, setQuantity] = useState(1);
    const soldOut = menu.stock === 0;
    const maxQuantity = Math.max(1, Math.min(MAX_QUANTITY, menu.stock));
    const quantity = Math.min(selectedQuantity, maxQuantity); // 재고가 줄면 수량도 맞춤
    const [modal, setModal] = useState<"ok" | "login" | null>(null);
    const [error, setError] = useState("");
    const [pending, startTransition] = useTransition();

    const resolved = resolveOptions(menu.temp_option, groups, { temp, optionQuantities });
    const total = (menu.price + (resolved?.optionPrice ?? 0)) * quantity;

    const changeQuantity = (optionId: number, count: number) =>
        setOptionQuantities(prev => ({ ...prev, [optionId]: count }));

    // 필수 그룹은 고른 것만 1개, 나머지는 0개
    const selectOne = (group: OptionGroup, optionId: number) =>
        setOptionQuantities(prev => ({
            ...prev,
            ...Object.fromEntries(group.options.map(option => [option.id, option.id === optionId ? 1 : 0])),
        }));

    // 바로 주문은 담은 뒤 그 항목만 주문서로 이동
    const submit = (buyNow: boolean) => {
        setError("");
        startTransition(async () => {
            const { result, cartItemId } = await addToCart(menu.id, { temp, optionQuantities, request, quantity });
            if (result === "ok" && buyNow) router.push(`/checkout?items=${cartItemId}`);
            else if (result === "ok" || result === "login") setModal(result);
            else {
                setError(ERROR_MESSAGE[result] ?? "");
                if (result === "soldout" || result === "stock") router.refresh(); // 최신 재고 표시
            }
        });
    };

    const isLoginModal = modal === "login";

    return (
        <div className="mt-6 flex flex-col gap-6">
            {temps.length > 0 && (
                <fieldset>
                    <OptionLegend title="온도" hint="필수" />
                    <div className="flex flex-wrap gap-2">
                        {temps.map(value => (
                            <OptionRadio
                                key={value}
                                name={`${formId}-temp`}
                                label={value}
                                checked={temp === value}
                                onChange={() => setTemp(value)}
                            />
                        ))}
                    </div>
                </fieldset>
            )}

            {groups
                .filter(group => isGroupVisible(group, temp))
                .map(group => (
                    <fieldset key={group.id}>
                        <OptionLegend title={group.name} hint={group.is_required ? "필수 · 1개 선택" : "선택"} />
                        {group.is_required ? (
                            <div className="flex flex-wrap gap-2">
                                {group.options.map(option => (
                                    <OptionRadio
                                        key={option.id}
                                        name={`${formId}-group-${group.id}`}
                                        label={option.name}
                                        charge={option.charge}
                                        checked={optionQuantities[option.id] === 1}
                                        onChange={() => selectOne(group, option.id)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col gap-3">
                                {group.options.map(option => (
                                    <div key={option.id} className="flex items-center justify-between gap-4">
                                        <p className="text-sm text-[#151821]">
                                            {option.name}
                                            <span className="ml-1.5 text-xs text-[#5E6472]">
                                                개당 +{option.charge.toLocaleString("ko-KR")}원 · 최대{" "}
                                                {option.max_quantity}개
                                            </span>
                                        </p>
                                        <QuantityStepper
                                            label={option.name}
                                            value={optionQuantities[option.id] ?? 0}
                                            min={0}
                                            max={option.max_quantity}
                                            onChange={count => changeQuantity(option.id, count)}
                                        />
                                    </div>
                                ))}
                            </div>
                        )}
                    </fieldset>
                ))}

            <div className="flex flex-col gap-5 border-t border-gray-200 pt-5">
                <Input
                    label="요청 사항 (선택)"
                    size="xl"
                    value={request}
                    maxLength={MAX_REQUEST_LENGTH}
                    onChange={e => setRequest(e.target.value)}
                    placeholder="예) 얼음 적게, 컵홀더 부탁드려요"
                />
            </div>

            <div className="rounded-lg border border-gray-200 bg-[#f9f9f9] p-5">
                <p className="text-xs text-[#5E6472]">선택한 옵션 요약</p>
                <p className="mt-2 text-sm text-[#151821]">{resolved?.options.join(" · ")}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-300 pt-4">
                    <div className="flex items-center gap-3 text-sm">
                        수량
                        <QuantityStepper label="수량" value={quantity} max={maxQuantity} disabled={soldOut} onChange={setQuantity} />
                        {!soldOut && menu.stock <= LOW_STOCK && (
                            <span className="text-xs font-medium text-red-600">{menu.stock}개 남음</span>
                        )}
                    </div>
                    <p aria-live="polite" className="text-xl font-bold text-[#151821]">
                        합계 {total.toLocaleString("ko-KR")}원
                    </p>
                </div>
            </div>

            {error && (
                <p role="alert" className="text-sm text-red-600">
                    {error}
                </p>
            )}

            <div className="flex gap-3">
                <Button
                    className="h-12 flex-1 text-base font-bold hover:border-(--color-main) hover:font-bold!"
                    disabled={pending || soldOut}
                    onClick={() => submit(false)}
                >
                    {soldOut ? "품절" : "장바구니 담기"}
                </Button>
                <Button
                    variant="primary"
                    className="h-12 flex-1 text-base font-bold"
                    disabled={pending || soldOut}
                    onClick={() => submit(true)}
                >
                    바로 주문
                </Button>
            </div>

            <Modal
                open={modal !== null}
                title={isLoginModal ? "로그인이 필요합니다" : "장바구니에 담았습니다"}
                confirmText={isLoginModal ? "로그인" : "장바구니 보기"}
                cancelText={isLoginModal ? "취소" : "계속 둘러보기"}
                onConfirm={() => {
                    setModal(null);
                    router.push(isLoginModal ? "/login" : "/cart");
                }}
                onClose={() => setModal(null)}
            >
                {isLoginModal ? "로그인한 뒤 메뉴를 담을 수 있습니다." : "장바구니로 이동할까요?"}
            </Modal>
        </div>
    );
}

function OptionLegend({ title, hint }: { title: string; hint: string }) {
    return (
        <legend className="mb-2.5 text-[15px] font-bold text-[#151821]">
            {title}
            <span className="ml-1.5 text-xs font-normal text-[#5E6472]">{hint}</span>
        </legend>
    );
}

type OptionRadioProps = {
    name: string;
    label: string;
    charge?: number;
    checked: boolean;
    onChange: () => void;
};

function OptionRadio({ name, label, charge = 0, checked, onChange }: OptionRadioProps) {
    return (
        <label className="cursor-pointer">
            <input
                type="radio"
                name={name}
                value={label}
                checked={checked}
                onChange={onChange}
                className="peer sr-only"
            />
            <span className="flex h-10 items-center rounded-lg border border-[#D7DBE3] bg-white px-4 text-sm font-medium text-[#151821] transition-colors duration-300 ease-in-out hover:border-(--color-main) peer-checked:border-(--color-main) peer-checked:bg-(--color-main) peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-(--color-main)/40">
                {label}
                {charge > 0 && <span className="ml-1.5">+{charge.toLocaleString("ko-KR")}원</span>}
            </span>
        </label>
    );
}
