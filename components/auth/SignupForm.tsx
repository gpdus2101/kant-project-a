/**
 * [파일 역할]
 * 사용자의 가입 정보를 입력받고, 이메일 형식 클라이언트 검증과 서버 액션(signupUser) 검증 결과,
 * 제출 중(pending) 상태를 표시하는 회원가입 폼이다.
 * - 브라우저 기본 <input type="email"> 검증은 test@test처럼 도메인 확장자(.com 등)가 없는 값도 허용하므로,
 *   공용 isValidEmail 유틸로 클라이언트 검증을 보완하고 서버 액션에서 동일한 기준으로 한 번 더 차단한다.
 */

"use client";

import { useActionState, useRef, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import { isValidEmail, MIN_PASSWORD_LENGTH } from "@/lib/utils";

type UserSignupFormProps = {
  action: (prev: string, formData: FormData) => Promise<string>;
};

// 이메일 형식 검증 실패 시 인라인으로 표시할 안내 문구 (blur·submit에서 공통 사용)
const EMAIL_ERROR_MESSAGE =
  "올바른 이메일 형식을 입력해 주세요. (예: user@example.com)";

const inputClass =
  "h-11 w-full rounded-lg border border-[#D7DBE3] bg-white px-3.5 text-sm text-[#151821] placeholder:text-[#A0A6B3] outline-none duration-200 focus:border-(--color-main) focus:ring-2 focus:ring-(--color-main)/15";

// 이메일 오류 발생 시 테두리와 포커스 링을 빨간색으로 강조하기 위한 스타일
const errorInputClass =
  "h-11 w-full rounded-lg border border-red-500 bg-white px-3.5 text-sm text-[#151821] placeholder:text-[#A0A6B3] outline-none duration-200 focus:border-red-500 focus:ring-2 focus:ring-red-500/15";

export default function SignupForm({ action }: UserSignupFormProps) {
  // 서버 액션 반환 메시지(state), 폼 action 래퍼, 제출 진행 여부(pending)
  const [state, formAction, pending] = useActionState(action, "");
  // 제어 컴포넌트로 이메일을 관리해 즉시 검증하고, 서버 검증 실패 후에도 입력값을 유지한다.
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  // 잘못된 이메일로 제출했을 때 사용자가 바로 수정할 수 있도록 이메일 입력창으로 포커스를 돌려보낸다.
  const emailInputRef = useRef<HTMLInputElement>(null);

  // 제출 직전 클라이언트 이메일 형식 검사: 형식이 틀리면 서버 액션 호출을 막고 오류 문구 표시 + 포커스 이동
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    if (!isValidEmail(email)) {
      e.preventDefault();
      setEmailError(EMAIL_ERROR_MESSAGE);
      emailInputRef.current?.focus();
    }
  }

  return (
    <form action={formAction} onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="userEmailSignup"
          className="text-sm font-medium text-[#151821]"
        >
          이메일 *
        </label>
        <input
          ref={emailInputRef}
          id="userEmailSignup"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="user@example.com"
          required
          value={email}
          // 입력 중에는 과도하게 오류를 띄우지 않고, 이미 오류가 표시된 상태에서
          // 값을 비우거나 올바른 형식으로 고치면 즉시 오류를 해제해 쾌적한 UX를 유지한다.
          onChange={(e) => {
            const nextValue = e.target.value;
            setEmail(nextValue);
            if (
              emailError &&
              (nextValue.trim().length === 0 || isValidEmail(nextValue))
            ) {
              setEmailError("");
            }
          }}
          // 입력창을 벗어날 때(onBlur) 값이 입력되어 있다면 형식을 검사해 제출 전 미리 안내한다.
          onBlur={() => {
            if (email.trim().length > 0 && !isValidEmail(email)) {
              setEmailError(EMAIL_ERROR_MESSAGE);
            } else {
              setEmailError("");
            }
          }}
          // 스크린 리더가 오류 상태와 연결된 오류 메시지를 읽을 수 있도록 ARIA 속성을 지정한다.
          aria-invalid={emailError ? true : undefined}
          aria-describedby={emailError ? "userEmailSignup-error" : undefined}
          className={emailError ? errorInputClass : inputClass}
        />
        {emailError && (
          <p
            id="userEmailSignup-error"
            role="alert"
            className="text-xs text-red-600"
          >
            {emailError}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="userPasswordSignup"
          className="text-sm font-medium text-[#151821]"
        >
          비밀번호 *
        </label>
        <input
          id="userPasswordSignup"
          type="password"
          name="password"
          autoComplete="new-password"
          minLength={MIN_PASSWORD_LENGTH}
          placeholder={`${MIN_PASSWORD_LENGTH}자 이상 입력하세요`}
          required
          className={inputClass}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="userPasswordConfirm"
          className="text-sm font-medium text-[#151821]"
        >
          비밀번호 확인 *
        </label>
        <input
          id="userPasswordConfirm"
          type="password"
          name="password-confirm"
          autoComplete="new-password"
          minLength={MIN_PASSWORD_LENGTH}
          placeholder="같은 비밀번호를 입력하세요"
          required
          className={inputClass}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="userNameSignup"
          className="text-sm font-medium text-[#151821]"
        >
          이름 *
        </label>
        <input
          id="userNameSignup"
          type="text"
          name="name"
          autoComplete="name"
          placeholder="2~20자로 입력해 주세요"
          required
          minLength={2}
          maxLength={20}
          className={inputClass}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="userPhoneSignup"
          className="text-sm font-medium text-[#151821]"
        >
          전화번호
        </label>
        <input
          id="userPhoneSignup"
          type="text"
          name="phone"
          autoComplete="tel"
          placeholder="010-1234-5678"
          className={inputClass}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="userAddressSignup"
          className="text-sm font-medium text-[#151821]"
        >
          주소지
        </label>
        <input
          id="userAddressSignup"
          type="text"
          name="address"
          autoComplete="street-address"
          placeholder="주소를 입력하세요"
          className={inputClass}
        />
      </div>
      {state && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
        >
          {state}
        </p>
      )}
      <Button
        type="submit"
        disabled={pending}
        variant="primary"
        className="mt-1 h-11 w-full text-[15px]"
      >
        {pending ? "회원가입 중..." : "회원가입 완료"}
      </Button>
    </form>
  );
}
