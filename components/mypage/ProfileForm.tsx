import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import type { MemberProfile } from "@/types/mypage";

type ProfileFormProps = {
  member: MemberProfile;
};

// 공통 입력 필드 스타일
const inputClass = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm";

// 회원정보 수정 폼
export default function ProfileForm({ member }: ProfileFormProps) {
  return (
    <Card>
      <h2 className="mb-5 text-lg font-bold">회원정보 수정</h2>

      <form className="space-y-4">
        {/* 이메일 */}
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium">
            이메일
          </label>

          <input
            id="email"
            type="email"
            defaultValue={member.email}
            readOnly
            className={`${inputClass} bg-gray-100 text-gray-500`}
          />
        </div>

        {/* 이름 */}
        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium">
            이름
          </label>

          <input
            id="name"
            name="name"
            defaultValue={member.name}
            required
            className={inputClass}
          />
        </div>

        {/* 연락처 */}
        <div className="space-y-2">
          <label htmlFor="phone" className="text-sm font-medium">
            연락처
          </label>

          <input
            id="phone"
            name="phone"
            type="tel"
            defaultValue={member.phone ?? ""}
            className={inputClass}
          />
        </div>

        {/* 주소 */}
        <div className="space-y-2">
          <label htmlFor="address" className="text-sm font-medium">
            주소
          </label>

          <input
            id="address"
            name="address"
            defaultValue={member.address ?? ""}
            className={inputClass}
          />
        </div>

        {/* 회원정보 수정 버튼 */}
        <div className="flex justify-end">
          <Button variant="primary" size="md" type="button" disabled>
            회원정보 수정
          </Button>
        </div>
      </form>
    </Card>
  );
}
