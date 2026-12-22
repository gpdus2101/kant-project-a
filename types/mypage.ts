// 마이페이지 회원정보 타입

export type MemberProfile = {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  address: string | null;
};

// 회원정보 수정 타입

export type UpdateMemberProfile = {
  name: string;
  phone: string | null;
  address: string | null;
};
