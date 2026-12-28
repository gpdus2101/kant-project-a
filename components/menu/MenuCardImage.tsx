/**
 * [파일 역할]
 * 메뉴 카드의 썸네일 영역을 렌더링하고, HOT 이미지가 있는 BOTH 메뉴에 한해
 * 카드 호버(group-hover) 및 키보드 포커스(group-focus-visible) 시 ICE → HOT 이미지 전환을 처리한다.
 * - MenuCard를 Server Component로 유지하면서도 next/image의 onError 콜백과 useState를 사용해
 *   HOT 이미지 로드 실패 시 깨진 이미지 대신 기본 ICE 이미지를 유지하기 위해 Client Component로 분리했다.
 */

"use client";

import { useState } from "react";
import Image from "next/image";

type MenuCardImageProps = {
    imageUrl: string | null; // 기본 노출 이미지 경로 (ICE 또는 단일 온도 대표 이미지)
    hotImageUrl: string | null; // BOTH 메뉴의 호버용 HOT 이미지 경로 (해당 없으면 null)
    soldOut?: boolean; // 품절이면 이미지를 흐리게 덮고 문구 표시
    alt: string; // 스크린 리더·이미지 로드 실패 시 표시할 메뉴명
};

export default function MenuCardImage({ imageUrl, hotImageUrl, soldOut = false, alt }: MenuCardImageProps) {
    // 로드에 실패한 HOT 이미지 URL 자체를 저장한다.
    // boolean 대신 URL 문자열을 저장하면, 부모에서 hotImageUrl이 다른 메뉴로 바뀔 때
    // 별도 useEffect로 상태를 초기화하지 않아도 새 경로를 자동으로 다시 시도할 수 있다.
    const [failedHotSrc, setFailedHotSrc] = useState<string | null>(null);
    const showHotImage = Boolean(hotImageUrl && failedHotSrc !== hotImageUrl);

    return (
        // overflow-hidden으로 호버 확대(scale-105) 시 이미지가 카드 둥근 모서리 밖으로 넘치지 않게 잘라낸다.
        <div className="relative aspect-square overflow-hidden bg-gray-50">
            {imageUrl ? (
                <>
                    {/* 기본 노출 이미지 (ICE 또는 단일 온도 대표 이미지) */}
                    <Image
                        src={imageUrl}
                        alt={alt}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {/* BOTH 메뉴 전용 오버레이 HOT 이미지:
                        - alt="" / aria-hidden="true": 기본 이미지와 중복으로 스크린 리더에 읽히지 않도록 장식 처리한다.
                        - pointer-events-none: 상위 Link의 클릭·호버 이벤트를 가로채지 않게 한다.
                        - opacity-0 → group-hover/group-focus-visible:opacity-100 으로 자연스럽게 교차 페이드된다. */}
                    {showHotImage && hotImageUrl && (
                        <Image
                            src={hotImageUrl}
                            alt=""
                            aria-hidden="true"
                            fill
                            unoptimized
                            sizes="(max-width: 768px) 50vw, 25vw"
                            onError={() => setFailedHotSrc(hotImageUrl)}
                            className="pointer-events-none object-cover opacity-0 transition-[opacity,transform] duration-300 group-hover:scale-105 group-hover:opacity-100 group-focus-visible:opacity-100"
                        />
                    )}
                </>
            ) : (
                <span className="absolute inset-0 flex items-center justify-center text-sm text-gray-500">
                    이미지 준비 중
                </span>
            )}
            {soldOut && (
                <span className="absolute inset-0 flex items-center justify-center bg-white/65">
                    <span className="rounded-full bg-[#151821] px-4 py-1.5 text-sm font-bold text-white">품절</span>
                </span>
            )}
        </div>
    );
}
