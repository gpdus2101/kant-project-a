// 옵션 그룹 등록·수정 폼
"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deleteOptionGroup, saveOptionGroup } from "@/app/admin/options/actions";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Table, { type TableColumn } from "@/components/ui/Table";
import { MAX_CHARGE, MAX_QUANTITY, MAX_SORT_ORDER } from "@/lib/menu-options";
import type { AdminOptionGroup, OptionGroupMenu } from "@/types/option";

const OPTIONS_URL = "/admin/options";

type OptionGroupFormProps = {
    group?: AdminOptionGroup; // 있으면 수정, 없으면 등록
    menus: OptionGroupMenu[]; // 이 그룹을 쓰는 메뉴
    nextSortOrder: number; // 등록할 때 표시 순서의 초깃값
};

// 화면에서 편집 중인 옵션 항목 (숫자는 지우고 다시 입력할 수 있도록 문자열로 관리)
type OptionRow = {
    key: string; // 새 항목은 id가 없어 화면 구분용 값을 따로 둔다
    id: number | null;
    name: string;
    summary: string;
    charge: string;
    maxQuantity: string;
};

const createRow = (key: string): OptionRow => ({
    key,
    id: null,
    name: "",
    summary: "",
    charge: "0",
    maxQuantity: "1",
});

// 빈 값이 0으로 저장되지 않도록 NaN으로 바꿔 서버 검증에서 걸러지게 한다
const toNumber = (value: string) => (value.trim() === "" ? NaN : Number(value));

// 다른 그룹을 고르거나 다른 화면에 다녀오면 입력값과 안내 문구를 초기화
export default function OptionGroupForm(props: OptionGroupFormProps) {
    const { bfcacheId } = useRouter();
    return <OptionGroupEditor key={`${props.group?.id ?? "new"}-${bfcacheId}`} {...props} />;
}

function OptionGroupEditor(props: OptionGroupFormProps) {
    const [message, setMessage] = useState("");
    const [resetCount, setResetCount] = useState(0);

    // 저장 후 DB 값이 바뀌거나 취소를 누르면 입력값만 다시 불러온다 (안내 문구는 유지)
    return (
        <OptionGroupFormBody
            key={`${resetCount}-${JSON.stringify(props.group)}`}
            {...props}
            message={message}
            onMessage={setMessage}
            onReset={() => {
                setMessage("");
                setResetCount(count => count + 1);
            }}
        />
    );
}

type OptionGroupFormBodyProps = OptionGroupFormProps & {
    message: string;
    onMessage: (message: string) => void;
    onReset: () => void;
};

function OptionGroupFormBody({ group, menus, nextSortOrder, message, onMessage, onReset }: OptionGroupFormBodyProps) {
    const router = useRouter();
    const formId = useId();

    const [name, setName] = useState(group?.name ?? "");
    const [adminName, setAdminName] = useState(group?.admin_name ?? "");
    const [sortOrder, setSortOrder] = useState(String(group?.sort_order ?? nextSortOrder));
    const [isRequired, setIsRequired] = useState(group?.is_required ?? true);
    const [iceOnly, setIceOnly] = useState(group?.ice_only ?? false);
    const [rows, setRows] = useState<OptionRow[]>(
        () =>
            group?.options.map(option => ({
                key: String(option.id),
                id: option.id,
                name: option.name,
                summary: option.summary ?? "",
                charge: String(option.charge),
                maxQuantity: String(option.max_quantity),
            })) ?? [createRow("new")],
    );
    const [defaultKey, setDefaultKey] = useState(() => {
        const defaultOption = group?.options.find(option => option.is_default);
        return defaultOption ? String(defaultOption.id) : null;
    });

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [saving, startSave] = useTransition();
    const [deleting, startDelete] = useTransition();
    const pending = saving || deleting;

    const updateRow = (key: string, changes: Partial<OptionRow>) =>
        setRows(prev => prev.map(row => (row.key === key ? { ...row, ...changes } : row)));

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        onMessage("");
        startSave(async () => {
            const result = await saveOptionGroup(group?.id ?? null, {
                name,
                admin_name: adminName,
                is_required: isRequired,
                ice_only: iceOnly,
                sort_order: toNumber(sortOrder),
                options: rows.map(row => ({
                    id: row.id,
                    name: row.name,
                    summary: row.summary,
                    charge: toNumber(row.charge),
                    is_default: row.key === defaultKey,
                    max_quantity: toNumber(row.maxQuantity),
                })),
            });

            if (!result.ok) onMessage(result.message);
            else if (group) onMessage("옵션 그룹이 수정되었습니다.");
            else router.replace(`${OPTIONS_URL}?groupId=${result.id}`, { scroll: false });
        });
    };

    const handleDelete = () => {
        if (!group) return;
        startDelete(async () => {
            const error = await deleteOptionGroup(group.id);
            if (error) {
                onMessage(error);
                setConfirmOpen(false);
            } else {
                router.replace(OPTIONS_URL, { scroll: false });
            }
        });
    };

    const handleCancel = () => {
        if (group) onReset();
        else router.replace(OPTIONS_URL, { scroll: false });
    };

    const columns: TableColumn<OptionRow>[] = [
        {
            key: "name",
            header: "옵션명",
            render: row => (
                <Input
                    aria-label="옵션명"
                    className="min-w-32"
                    value={row.name}
                    onChange={e => updateRow(row.key, { name: e.target.value })}
                    required
                />
            ),
        },
        {
            key: "summary",
            header: "주문 표시 문구",
            render: row => (
                <Input
                    aria-label="주문 표시 문구"
                    className="min-w-32"
                    value={row.summary}
                    placeholder={row.name || "옵션명과 동일"}
                    onChange={e => updateRow(row.key, { summary: e.target.value })}
                />
            ),
        },
        {
            key: "charge",
            header: "추가 금액 (원)",
            render: row => (
                <Input
                    aria-label="추가 금액 (원)"
                    className="min-w-24"
                    type="number"
                    min={0}
                    max={MAX_CHARGE}
                    value={row.charge}
                    onChange={e => updateRow(row.key, { charge: e.target.value })}
                    required
                />
            ),
        },
        // 필수 그룹은 기본값, 선택 그룹은 항목별 최대 수량을 정한다
        isRequired
            ? {
                  key: "is_default",
                  header: "기본값",
                  render: row => (
                      <input
                          type="radio"
                          name={`${formId}-default`}
                          aria-label={`${row.name || "새 옵션"} 기본값으로 지정`}
                          className="h-4 w-4 cursor-pointer align-middle accent-(--color-main)"
                          checked={row.key === defaultKey}
                          onChange={() => setDefaultKey(row.key)}
                          required
                      />
                  ),
              }
            : {
                  key: "max_quantity",
                  header: "최대 수량",
                  render: row => (
                      <Input
                          aria-label="최대 수량"
                          className="min-w-18"
                          type="number"
                          min={1}
                          max={MAX_QUANTITY}
                          value={row.maxQuantity}
                          onChange={e => updateRow(row.key, { maxQuantity: e.target.value })}
                          required
                      />
                  ),
              },
        {
            key: "actions",
            header: "관리",
            render: row => (
                <Button
                    size="sm"
                    aria-label={`${row.name || "새 옵션"} 삭제`}
                    disabled={pending || rows.length === 1}
                    onClick={() => setRows(prev => prev.filter(item => item.key !== row.key))}
                >
                    삭제
                </Button>
            ),
        },
    ];

    return (
        <Card>
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <header className="flex items-center justify-between gap-4">
                    <h3 className="text-lg font-bold text-[#151821]">
                        {group ? `옵션 그룹 수정 · ${group.admin_name}` : "옵션 그룹 추가"}
                    </h3>
                    {group && (
                        <button
                            type="button"
                            disabled={pending}
                            onClick={() => setConfirmOpen(true)}
                            className="shrink-0 cursor-pointer text-[13px] text-[#5E6472] underline hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            그룹 삭제
                        </button>
                    )}
                </header>

                <div className="grid gap-4 sm:grid-cols-[1fr_1fr_6rem]">
                    <Input label="그룹명" value={name} onChange={e => setName(e.target.value)} required />
                    <Input
                        label="관리용 이름 (중복 불가)"
                        value={adminName}
                        onChange={e => setAdminName(e.target.value)}
                        required
                    />
                    <Input
                        label="표시 순서"
                        type="number"
                        min={0}
                        max={MAX_SORT_ORDER}
                        value={sortOrder}
                        onChange={e => setSortOrder(e.target.value)}
                        required
                    />
                </div>

                <div className="flex flex-wrap gap-x-10 gap-y-4">
                    <ToggleField
                        legend="필수 여부"
                        name={`${formId}-required`}
                        labels={["필수", "선택"]}
                        value={isRequired}
                        onChange={setIsRequired}
                        hint={isRequired ? "손님이 1개만 고릅니다." : "손님이 여러 개를 수량으로 고릅니다."}
                    />
                    <ToggleField
                        legend="표시 조건"
                        name={`${formId}-ice`}
                        labels={["ICE만", "항상"]}
                        value={iceOnly}
                        onChange={setIceOnly}
                        hint={iceOnly ? "ICE를 골랐을 때만 보입니다." : "온도와 관계없이 보입니다."}
                    />
                </div>

                <section>
                    <h4 className="mb-2 text-sm font-bold text-[#151821]">옵션 항목</h4>
                    <Table columns={columns} data={rows} rowKey={row => row.key} />
                    <button
                        type="button"
                        disabled={pending}
                        onClick={() => setRows(prev => [...prev, createRow(`new-${Math.random()}`)])}
                        className="mt-3 cursor-pointer text-[13px] text-[#151821] underline hover:text-(--color-main) disabled:opacity-50"
                    >
                        + 옵션 항목 추가
                    </button>
                </section>

                {group && (
                    <section>
                        <h4 className="mb-2 text-sm font-bold text-[#151821]">이 옵션 그룹을 쓰는 메뉴 ({menus.length})</h4>
                        {menus.length === 0 ? (
                            <p className="text-xs text-[#5E6472]">연결된 메뉴가 없습니다.</p>
                        ) : (
                            <ul className="flex max-h-40 flex-wrap gap-2 overflow-y-auto">
                                {menus.map(menu => (
                                    <li key={menu.id}>
                                        <Link
                                            href={`/admin/menus?menuId=${menu.id}`}
                                            prefetch={false}
                                            className="block rounded-full border border-[#D7DBE3] px-3 py-1 text-xs text-[#151821] hover:border-(--color-main)"
                                        >
                                            {menu.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <p className="mt-2 text-xs text-[#5E6472]">메뉴별 적용은 메뉴 관리 화면에서 변경</p>
                    </section>
                )}

                <div className="flex items-center justify-end gap-2">
                    <p role="status" className="mr-2 text-xs text-[#5E6472]">
                        {message}
                    </p>
                    <Button disabled={pending} onClick={handleCancel}>
                        취소
                    </Button>
                    <Button type="submit" variant="primary" disabled={pending}>
                        {saving ? "저장 중..." : "저장"}
                    </Button>
                </div>
            </form>

            {group && (
                <Modal
                    open={confirmOpen}
                    title="옵션 그룹을 삭제할까요?"
                    confirmText={deleting ? "삭제 중..." : "삭제"}
                    pending={deleting}
                    onConfirm={handleDelete}
                    onClose={() => setConfirmOpen(false)}
                >
                    &lsquo;{group.admin_name}&rsquo; 그룹과 옵션 항목 {group.options.length}개가 삭제되며 되돌릴 수
                    없습니다. 메뉴 {menus.length}개에서도 이 옵션이 사라집니다.
                </Modal>
            )}
        </Card>
    );
}

type ToggleFieldProps = {
    legend: string;
    name: string;
    labels: [whenTrue: string, whenFalse: string];
    value: boolean;
    onChange: (value: boolean) => void;
    hint: string;
};

// 둘 중 하나를 고르는 버튼 모양 라디오
function ToggleField({ legend, name, labels, value, onChange, hint }: ToggleFieldProps) {
    return (
        <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-[#151821]">{legend}</legend>
            <div className="flex gap-2">
                {[true, false].map((choice, index) => (
                    <label key={labels[index]} className="relative cursor-pointer">
                        <input
                            type="radio"
                            name={name}
                            checked={value === choice}
                            onChange={() => onChange(choice)}
                            className="peer sr-only"
                        />
                        <span className="flex h-10 items-center rounded-lg border border-[#D7DBE3] bg-white px-4 text-sm font-medium text-[#151821] transition-colors hover:border-(--color-main) peer-checked:border-(--color-main) peer-checked:bg-(--color-main) peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-(--color-main)/40">
                            {labels[index]}
                        </span>
                    </label>
                ))}
            </div>
            <p className="mt-1.5 text-xs text-[#5E6472]">{hint}</p>
        </fieldset>
    );
}
