// 메뉴 등록·수정 폼
"use client";

import { startTransition, useActionState, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createMenu, deleteMenu, updateMenu } from "@/app/admin/menus/actions";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import { MENU_CATEGORIES } from "@/lib/menu-filters";
import { getGroupSummary } from "@/lib/menu-options";
import { TEMP_OPTION_LABEL, type Menu, type MenuField } from "@/types/menu";
import type { AdminOptionGroup } from "@/types/option";

const CATEGORY_OPTIONS = [
    { value: "", label: "선택" },
    ...MENU_CATEGORIES.map(c => ({ value: c.join("/"), label: c.join(" / ") })),
];

const TEMP_OPTIONS = [
    { value: "", label: "선택" },
    ...Object.entries(TEMP_OPTION_LABEL).map(([value, label]) => ({ value, label })),
];

const NUTRITION_FIELDS = [
    { name: "calories", label: "열량 (kcal)", step: 1 },
    { name: "carbs_g", label: "탄수화물 (g)", step: 0.1 },
    { name: "protein_g", label: "단백질 (g)", step: 0.1 },
    { name: "fat_g", label: "지방 (g)", step: 0.1 },
    { name: "sugar_g", label: "당류 (g)", step: 0.1 },
    { name: "sodium_mg", label: "나트륨 (mg)", step: 0.1 },
    { name: "caffeine_mg", label: "카페인 (mg)", step: 0.1 },
] as const;

type MenuFormProps = {
    menu?: Menu; // 있으면 수정, 없으면 등록
    optionGroups: AdminOptionGroup[]; // 고를 수 있는 옵션 그룹 전체
    linkedGroupIds: number[]; // 이 메뉴에 연결된 옵션 그룹 id
    closeHref: string; // 삭제 후 이동할 주소
};

// 다른 화면에 다녀와도 이전 입력값이 남지 않도록 key로 초기화
export default function MenuForm(props: MenuFormProps) {
    const { bfcacheId } = useRouter();
    return <MenuFormBody key={`${props.menu?.id ?? "new"}-${bfcacheId}`} {...props} />;
}

function MenuFormBody({ menu, optionGroups, linkedGroupIds, closeHref }: MenuFormProps) {
    const router = useRouter();
    const [state, formAction, saving] = useActionState(menu ? updateMenu.bind(null, menu.id) : createMenu, {
        message: "",
        errors: {},
    });
    const [deleting, startDelete] = useTransition();
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleteError, setDeleteError] = useState("");
    const [groupIds, setGroupIds] = useState(linkedGroupIds);
    const pending = saving || deleting;

    // 검증 오류 시 입력값이 유지되도록 직접 실행
    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        setDeleteError("");
        startTransition(() => formAction(formData));
    };

    // 그룹명이 같으면 손님 화면에 같은 옵션이 두 번 나오므로 하나만 선택되게 한다
    const toggleGroup = (group: AdminOptionGroup, checked: boolean) => {
        const sameNameIds = optionGroups.filter(g => g.name === group.name).map(g => g.id);
        setGroupIds(prev => {
            const others = prev.filter(id => id !== group.id && !(checked && sameNameIds.includes(id)));
            return checked ? [...others, group.id] : others;
        });
    };

    const handleDelete = () => {
        if (!menu) return;
        startDelete(async () => {
            const error = await deleteMenu(menu.id);
            if (error) {
                setDeleteError(error);
                setConfirmOpen(false);
            } else {
                router.replace(closeHref, { scroll: false });
            }
        });
    };

    const fieldProps = (name: MenuField) => ({ name, error: state.errors[name] });
    const message = deleteError || state.message;

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input {...fieldProps("name")} label="메뉴명" defaultValue={menu?.name} required />
            <Input {...fieldProps("brand")} label="브랜드" defaultValue={menu?.brand} required />

            <div>
                <Select
                    name="category"
                    label="카테고리"
                    options={CATEGORY_OPTIONS}
                    defaultValue={menu?.category.join("/") ?? ""}
                    required
                />
                {state.errors.category && <p className="mt-1.5 text-xs text-red-600">{state.errors.category}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
                <Input
                    {...fieldProps("price")}
                    label="판매가 (원)"
                    type="number"
                    min={0}
                    defaultValue={menu?.price}
                    required
                />
                <div>
                    <Select
                        name="temp_option"
                        label="온도"
                        options={TEMP_OPTIONS}
                        defaultValue={menu?.temp_option ?? ""}
                        required
                    />
                    {state.errors.temp_option && (
                        <p className="mt-1.5 text-xs text-red-600">{state.errors.temp_option}</p>
                    )}
                </div>
            </div>

            {/* 저장 후 재고가 바뀌면 새 값으로 다시 표시 */}
            <Input
                key={menu?.stock}
                {...fieldProps("stock")}
                label="재고 (개, 0이면 품절)"
                type="number"
                min={0}
                defaultValue={menu?.stock ?? 100}
                required
            />
            {menu && <input type="hidden" name="shown_stock" value={menu.stock} />}

            <fieldset className="border-t border-[#e3e6ec] pt-4">
                <legend className="sr-only">옵션 그룹</legend>
                <p aria-hidden="true" className="text-sm font-medium text-[#151821]">
                    옵션 그룹
                </p>
                <p className="mt-1 mb-2 text-xs text-[#5E6472]">그룹명이 같은 옵션은 하나만 선택됩니다.</p>
                {optionGroups.length === 0 ? (
                    <p className="text-xs text-[#5E6472]">등록된 옵션 그룹이 없습니다.</p>
                ) : (
                    <ul className="flex flex-col gap-1">
                        {optionGroups.map(group => (
                            <li key={group.id}>
                                <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-[#151821] hover:bg-gray-50">
                                    <input
                                        type="checkbox"
                                        name="option_group_ids"
                                        value={group.id}
                                        checked={groupIds.includes(group.id)}
                                        onChange={e => toggleGroup(group, e.target.checked)}
                                        className="h-4 w-4 shrink-0 cursor-pointer accent-(--color-main)"
                                    />
                                    <span className="min-w-0 flex-1 truncate">{group.admin_name}</span>
                                    <span className="shrink-0 text-xs text-[#5E6472]">{getGroupSummary(group)}</span>
                                </label>
                            </li>
                        ))}
                    </ul>
                )}
                {state.errors.option_group_ids && (
                    <p role="alert" className="mt-1.5 text-xs text-red-600">
                        {state.errors.option_group_ids}
                    </p>
                )}
            </fieldset>

            <fieldset className="border-t border-[#e3e6ec] pt-4">
                <legend className="sr-only">영양 정보</legend>
                <div className="grid grid-cols-2 gap-3">
                    {NUTRITION_FIELDS.map(({ name, label, step }) => (
                        <Input
                            key={name}
                            {...fieldProps(name)}
                            label={label}
                            type="number"
                            min={0}
                            step={step}
                            defaultValue={menu?.[name]}
                            required
                        />
                    ))}
                </div>
            </fieldset>

            <div className="flex flex-col gap-4 border-t border-[#e3e6ec] pt-4">
                <Input
                    {...fieldProps("image_url")}
                    label="이미지 URL (선택)"
                    placeholder="https://"
                    defaultValue={menu?.image_url ?? ""}
                />
                <Input
                    {...fieldProps("source_url")}
                    label="출처 URL (선택)"
                    placeholder="https://"
                    defaultValue={menu?.source_url ?? ""}
                />
            </div>

            <p role="status" className="text-right text-xs text-[#5E6472] empty:hidden">
                {message}
            </p>

            <div className="flex justify-end gap-2">
                {menu && (
                    <Button className="text-red-600!" disabled={pending} onClick={() => setConfirmOpen(true)}>
                        삭제
                    </Button>
                )}
                <Button type="submit" variant="primary" disabled={pending}>
                    {saving ? "저장 중..." : menu ? "수정" : "등록"}
                </Button>
            </div>

            {menu && (
                <Modal
                    open={confirmOpen}
                    title="메뉴를 삭제할까요?"
                    confirmText={deleting ? "삭제 중..." : "삭제"}
                    pending={deleting}
                    onConfirm={handleDelete}
                    onClose={() => setConfirmOpen(false)}
                >
                    &lsquo;{menu.name}&rsquo; 메뉴가 삭제되며 되돌릴 수 없습니다. 회원 장바구니에 담긴 메뉴도 함께
                    삭제됩니다.
                </Modal>
            )}
        </form>
    );
}
