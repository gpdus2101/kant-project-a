// 값을 바꾸면 바로 폼이 제출되어 URL 쿼리(?sort=...)에 반영되는 관리자 주문 정렬 셀렉트박스
"use client";

import { useState } from "react";
import Select from "@/components/ui/Select";
import { ORDER_SORT_OPTIONS, type OrderSortValue } from "@/types/order";

export default function OrderSortSelect({ sort }: { sort: OrderSortValue }) {
  const [value, setValue] = useState<string>(sort);
  const [prevSort, setPrevSort] = useState(sort);

  // 뒤로가기·초기화 등으로 URL의 sort 값이 바뀌면 화면 선택값도 함께 맞춘다.
  if (sort !== prevSort) {
    setPrevSort(sort);
    setValue(sort);
  }

  return (
    <Select
      name="sort"
      size="md"
      aria-label="주문 정렬 기준"
      value={value}
      options={ORDER_SORT_OPTIONS}
      onChange={(e) => {
        setValue(e.target.value);
        e.target.form?.requestSubmit();
      }}
    />
  );
}
