import type { TempOption } from "@/types/menu";

const LOCAL_ICE_IMAGE_PATTERN = /^\/images\/products\/.+-ice\.webp$/;

/**
 * temp_option이 BOTH이고 로컬 제품 ICE 이미지 규칙(/images/products/*-ice.webp)에 맞는 경우
 * 대응하는 HOT 이미지 경로(-hot.webp)를 반환한다. 그 외(단일 온도, 외부 URL, 미등록 등)는 null을 반환한다.
 */
export function getHotImageUrl(
    imageUrl: string | null | undefined,
    tempOption: TempOption | null | undefined,
): string | null {
    if (tempOption !== "BOTH" || !imageUrl) return null;
    if (!LOCAL_ICE_IMAGE_PATTERN.test(imageUrl)) return null;
    return imageUrl.replace(/-ice\.webp$/, "-hot.webp");
}
