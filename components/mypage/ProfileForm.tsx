import type { MemberProfile } from "@/types/mypage";

type ProfileFormProps = {
  member: MemberProfile;
};

// 회원정보 수정 폼
export default function ProfileForm({ member }: ProfileFormProps) {
  return (
    <form>
      <div>
        <label htmlFor="email">이메일</label>
        <input id="email" type="email" defaultValue={member.email} readOnly />
      </div>

      <div>
        <label htmlFor="name">이름</label>
        <input id="name" name="name" defaultValue={member.name} required />
      </div>

      <div>
        <label htmlFor="phone">연락처</label>
        <input
          id="phone"
          name="phone"
          type="tel"
          defaultValue={member.phone ?? ""}
        />
      </div>

      <div>
        <label htmlFor="address">주소</label>
        <input
          id="address"
          name="address"
          defaultValue={member.address ?? ""}
        />
      </div>

      <button type="button" disabled>
        회원정보 수정
      </button>
    </form>
  );
}
