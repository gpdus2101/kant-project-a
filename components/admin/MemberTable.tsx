// 관리자 회원 목록을 이름·이메일·가입일·주문 수 등의 열로 표시하고 각 회원 상세 페이지로 이동할 수 있도록 구성한다.

import type { Members } from "@/types/admin";
import Link from "next/link";

type MemberTableProps = {
  members: Members[];
};

export default function MemberTable({ members }: MemberTableProps) {
  return (
    <ul>
      {members.map((m) => (
        <li key={m.id}>
          {m.id} / <Link href={`/admin/members/${m.id}`}>{m.name}</Link> /{" "}
          {m.email} / {m.phone} /{m.created_at.toISOString().slice(0, 10)}
        </li>
      ))}
    </ul>
  );
}
