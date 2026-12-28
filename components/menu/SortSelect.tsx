// 값을 바꾸면 바로 적용되는 정렬 셀렉트박스
"use client";

import { useState } from "react";
import Select from "@/components/ui/Select";
import { SORT_OPTIONS, type SortValue } from "@/lib/menu-filters";

export default function SortSelect({ sort }: { sort: SortValue }) {
    const [value, setValue] = useState<string>(sort);
    const [prevSort, setPrevSort] = useState(sort);

    // 뒤로가기 등으로 URL이 바뀌면 값도 맞춤
    if (sort !== prevSort) {
        setPrevSort(sort);
        setValue(sort);
    }

    return (
        <Select
            name="sort"
            size="lg"
            aria-label="정렬 기준"
            value={value}
            options={SORT_OPTIONS}
            onChange={e => {
                setValue(e.target.value);
                e.target.form?.requestSubmit();
            }}
        />
    );
}
