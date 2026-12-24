// 회원 ID·이메일·이름·연락처·주소·회원/관리자 역할 등 회원 및 인증 관련 데이터의 공통 타입을 정의한다.

export type Users = {
  id: number;
  email: string;
  name: string;
  created_at: Date;
  address: string;
  phone: string;
};
