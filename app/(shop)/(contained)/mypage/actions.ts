"use server";

import { revalidatePath } from "next/cache";
import { requireUserId } from "@/lib/auth";
import { redirect } from "next/navigation";
import { deleteSession } from "@/lib/session";

import {
  saveMemberProfile,
  cancelMyOrder,
  changeMemberPassword,
  deleteMemberAccount,
} from "@/lib/mypage";

import type {
  profileActionState,
  CancelOrderState,
  ChangePasswordState,
  DeleteAccountState,
} from "@/types/mypage";

// 회원정보 수정 서버 액션
export async function updateProfileAction(
  _prevState: profileActionState,
  formData: FormData,
): Promise<profileActionState> {
  const memberId = await requireUserId();

  const result = await saveMemberProfile(memberId, formData);

  if (result.success) {
    revalidatePath("/mypage");
  }

  return result;
}

// 주문 취소 서버 액션
export async function cancelOrderAction(
  orderId: number,
): Promise<CancelOrderState> {
  // 로그인 회원 ID 확인
  const memberId = await requireUserId();

  // 주문번호 유효성 검증
  if (!Number.isInteger(orderId) || orderId <= 0 || orderId > 2147483647) {
    return {
      success: false,
      message: "유효하지 않은 주문번호입니다.",
    };
  }

  try {
    // 주문 취소 요청
    const success = await cancelMyOrder(memberId, orderId);

    // 주문 취소 실패
    if (!success) {
      return {
        success: false,
        message: "취소할 수 없는 주문입니다.",
      };
    }

    // 관련 화면 갱신
    revalidatePath("/mypage/orders");
    revalidatePath(`/mypage/orders/${orderId}`);
    revalidatePath("/admin/orders");
    revalidatePath("/admin");

    return {
      success: true,
      message: "주문이 취소되었습니다.",
    };
  } catch (error) {
    console.error("주문 취소 실패", error);

    return {
      success: false,
      message: "주문 취소에 실패했습니다.",
    };
  }
}

// 비밀번호 변경 서버 액션
export async function changePasswordAction(
  _prevState: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  // 로그인 회원 ID 확인
  const memberId = await requireUserId();

  // 해싱 적용 전까지 개발 환경에서만 허용
  if (process.env.NODE_ENV !== "development") {
    return {
      success: false,
      message: "현재 비밀번호 변경 기능을 이용할 수 없습니다.",
    };
  }

  try {
    return await changeMemberPassword(memberId, formData);
  } catch {
    return {
      success: false,
      message: "비밀번호 변경에 실패했습니다.",
    };
  }
}

// 회원 탈퇴 서버 액션
export async function deleteAccountAction(): Promise<DeleteAccountState> {
  // 서버에서 로그인 회원 확인
  const memberId = await requireUserId();

  try {
    // 회원 탈퇴 처리
    const success = await deleteMemberAccount(memberId);

    if (!success) {
      return {
        success: false,
        message: "진행 중인 주문이 있거나 탈퇴할 수 없는 회원입니다.",
      };
    }
  } catch (error) {
    console.error("회원 탈퇴 실패", error);

    return {
      success: false,
      message: "회원 탈퇴 처리에 실패했습니다.",
    };
  }

  // 탈퇴 성공 시 기존 사용자 세션 삭제
  await deleteSession();

  // 관련 화면 갱신
  revalidatePath("/mypage");
  revalidatePath("/admin/members");
  revalidatePath("/admin");
  revalidatePath("/home");

  // 홈 화면으로 이동
  redirect("/home");
}
