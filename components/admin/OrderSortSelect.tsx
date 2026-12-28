/**
 * [컴포넌트 역할]
 * 관리자 주문 관리(/admin/orders) 검색 폼 안에서 사용하는 정렬 셀렉트박스.
 * - 선택 값을 바꾸면 별도로 "검색" 버튼을 누르지 않아도 부모 <form>을 즉시 제출(requestSubmit)하여
 *   현재 status·from·to·q 조건을 유지한 채 URL의 ?sort=... 쿼리만 갱신한다.
 * - 브라우저 이벤트(onChange)와 상태 동기화를 사용하므로 클라이언트 컴포넌트("use client")로 작성한다.
 * - 사용자 메뉴 목록의 components/menu/SortSelect.tsx와 동일한 패턴을 따른다.
 */
"use client";

import { useState } from "react";
import Select from "@/components/ui/Select";
import { ORDER_SORT_OPTIONS, type OrderSortValue } from "@/types/order";

export default function OrderSortSelect({ sort }: { sort: OrderSortValue }) {
  // 현재 화면에 선택된 정렬 값과 직전 props(sort) 값을 함께 보관해 URL 변경 여부를 감지한다.
  const [value, setValue] = useState<string>(sort);
  const [prevSort, setPrevSort] = useState(sort);

  // 뒤로가기·초기화 링크 클릭 등으로 URL의 sort 값이 바뀌면 화면 선택값도 함께 맞춘다.
  if (sort !== prevSort) {
    setPrevSort(sort);
    setValue(sort);
  }

  return (
    // size="md": 관리자 검색 폼의 Input·Button(md)과 높이를 맞춘다.
    <Select
      name="sort"
      size="md"
      aria-label="주문 정렬 기준"
      value={value}
      options={ORDER_SORT_OPTIONS}
      onChange={(e) => {
        setValue(e.target.value);
        // form.requestSubmit()으로 제출하면 hidden input(status)과 날짜·검색어 값이 모두 함께 URL에 실린다.
        e.target.form?.requestSubmit();
      }}
    />
  );
}
