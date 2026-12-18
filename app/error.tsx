"use client";

// 페이지 렌더링 중 오류가 발생하면 사용자에게 오류 메시지와 재시도 방법을 안내하는 공통 오류 화면이다.

export default function Error({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <div>
      <p>오류가 발생했습니다. (작업 예정)</p>
      <button onClick={() => retry()}>다시 시도</button>
    </div>
  );
}
