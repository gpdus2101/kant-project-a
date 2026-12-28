"use client";

import { useState } from "react";
import Image from "next/image";

type MenuCardImageProps = {
    imageUrl: string | null;
    hotImageUrl: string | null;
    alt: string;
};

export default function MenuCardImage({ imageUrl, hotImageUrl, alt }: MenuCardImageProps) {
    const [failedHotSrc, setFailedHotSrc] = useState<string | null>(null);
    const showHotImage = Boolean(hotImageUrl && failedHotSrc !== hotImageUrl);

    return (
        <div className="relative aspect-square overflow-hidden bg-gray-50">
            {imageUrl ? (
                <>
                    <Image
                        src={imageUrl}
                        alt={alt}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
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
        </div>
    );
}
