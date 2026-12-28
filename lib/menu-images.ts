/**
 * [파일 역할]
 * 제품 이미지 경로 규칙(/images/products/{3자리ID}-{영문슬러그}-{ice|hot}.webp)에 맞춰
 * HOT/ICE 양쪽 온도가 가능한(BOTH) 메뉴의 호버용 HOT 이미지 경로를 계산한다.
 * - DB(public.products)에 별도 hot_image_url 컬럼을 두지 않고,
 *   기본 image_url(-ice.webp)에서 파일명 규칙으로 대응하는 -hot.webp 경로를 도출한다.
 * - 사용처: components/menu/MenuCard.tsx
 */

import type { TempOption } from "@/types/menu";

// 외부 URL이나 확장자가 다른 이미지를 잘못 치환하지 않도록 로컬 제품 WebP ICE 이미지 경로만 허용한다.
const LOCAL_ICE_IMAGE_PATTERN = /^\/images\/products\/.+-ice\.webp$/;

/**
 * [함수 역할]
 * temp_option이 BOTH이고 로컬 제품 ICE 이미지 규칙(/images/products/*-ice.webp)에 맞는 경우
 * 대응하는 HOT 이미지 경로(-hot.webp)를 반환한다.
 * - 단일 온도 메뉴(ICE/HOT), 미등록 이미지(null/undefined), 외부 URL 등은 null을 반환해
 *   호버 시 불필요한 이미지 전환이나 잘못된 요청이 발생하지 않도록 막는다.
 */
export function getHotImageUrl(
    imageUrl: string | null | undefined,
    tempOption: TempOption | null | undefined,
): string | null {
    // 1단계(온도·경로 존재 확인): BOTH가 아니거나 기본 이미지 경로가 없으면 HOT 이미지가 필요 없다.
    if (tempOption !== "BOTH" || !imageUrl) return null;

    // 2단계(로컬 파일명 규칙 검사): 외부 URL이나 규칙 외 경로는 치환해도 실제 파일이 없으므로 차단한다.
    if (!LOCAL_ICE_IMAGE_PATTERN.test(imageUrl)) return null;

    // 3단계(경로 치환): 파일명 끝의 -ice.webp만 -hot.webp로 교체해 반환한다.
    return imageUrl.replace(/-ice\.webp$/, "-hot.webp");
}
