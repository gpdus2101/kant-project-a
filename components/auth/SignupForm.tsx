// 사용자의 가입 정보를 입력받고 비밀번호 확인·이메일 중복 등 서버 검증 결과와 제출 중 상태를 표시하는 회원가입 폼이다.

"use client";

import { useActionState, useRef, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import { isValidEmail } from "@/lib/utils";

type UserSignupFormProps = {
  action: (prev: string, formData: FormData) => Promise<string>;
};

const EMAIL_ERROR_MESSAGE =
  "올바른 이메일 형식을 입력해 주세요. (예: user@example.com)";

const inputClass =
  "h-11 w-full rounded-lg border border-[#D7DBE3] bg-white px-3.5 text-sm text-[#151821] placeholder:text-[#A0A6B3] outline-none duration-200 focus:border-(--color-main) focus:ring-2 focus:ring-(--color-main)/15";

const errorInputClass =
  "h-11 w-full rounded-lg border border-red-500 bg-white px-3.5 text-sm text-[#151821] placeholder:text-[#A0A6B3] outline-none duration-200 focus:border-red-500 focus:ring-2 focus:ring-red-500/15";

export default function SignupForm({ action }: UserSignupFormProps) {
  const [state, formAction, pending] = useActionState(action, "");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const emailInputRef = useRef<HTMLInputElement>(null);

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
          onBlur={() => {
            if (email.trim().length > 0 && !isValidEmail(email)) {
              setEmailError(EMAIL_ERROR_MESSAGE);
            } else {
              setEmailError("");
            }
          }}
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
          placeholder="비밀번호를 입력하세요"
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
