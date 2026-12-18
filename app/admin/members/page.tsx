// 회원 목록

import { getMembers } from "@/lib/dal";
import { isValidAdminId } from "@/lib/dal";

export async function GetMembers() {
  const members = await getMembers();
  return (
    <ul>
      {members.map((m) => (
        <li key={m.id}>
          {m.name} ({m.email})
        </li>
      ))}
    </ul>
  );
}
