import ProfileForm from '@/components/mypage/ProfileForm';
import ChangePasswordForm from '@/components/mypage/ChangePasswordForm';
import DeleteAccountModal from '@/components/mypage/DeleteAccountModal';
import { requireUserId } from '@/lib/auth';
import { getMemberProfile } from '@/lib/mypage';

// 마이페이지 회원정보 화면
export default async function ShopMypagePage() {
  // 로그인 회원 ID 확인
  const memberId = await requireUserId();

  // 로그인 회원정보 조회
  const member = await getMemberProfile(memberId);

  // 회원정보가 없는 경우
  if (!member) {
    return <p>회원정보를 찾을 수 없습니다.</p>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">계정 설정</h1>

      {/* 회원정보 수정 */}
      <section>
        <ProfileForm member={member} />
      </section>

      {/* 비밀번호 변경 */}
      <section>
        <ChangePasswordForm />
      </section>

      {/* 회원 탈퇴 */}
      <section>
        <DeleteAccountModal />
      </section>
    </div>
  );
}
