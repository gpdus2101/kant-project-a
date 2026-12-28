// 홈 띠 배너
import Link from "next/link";

type Theme = "pink" | "blue";

type PromoBannerProps = {
    href: string;
    title: string;
    description: string;
    linkText: string;
    theme: Theme;
};

const themeClass: Record<Theme, { box: string; button: string; stripes: string[] }> = {
    pink: {
        box: "bg-[#FFB1C9] text-[#14183A]",
        button: "bg-(--color-main) text-white",
        stripes: ["bg-(--color-main)", "bg-[#FFDE7D]", "bg-[#F2628E]", "bg-[#C8D5FF]"],
    },
    blue: {
        box: "bg-(--color-main) text-white",
        button: "bg-[#FFDE7D] text-[#14183A]",
        stripes: ["bg-white", "bg-[#FFDE7D]", "bg-[#FFB1C9]", "bg-[#C8D5FF]"],
    },
};

export default function PromoBanner({ href, title, description, linkText, theme }: PromoBannerProps) {
    const { box, button, stripes } = themeClass[theme];

    return (
        <Link href={href} className={`block overflow-hidden ${box}`}>
            <div className="mx-auto flex max-w-6xl items-stretch justify-between gap-6 px-4">
                <div className="py-10 md:py-14">
                    <h2 className="text-2xl font-bold md:text-4xl">{title}</h2>
                    <p className="mt-3 text-sm md:text-base">{description}</p>
                    <span className={`mt-6 inline-block px-5 py-3 text-sm font-bold ${button}`}>{linkText}</span>
                </div>
                <div aria-hidden="true" className="hidden w-72 -skew-x-6 sm:flex">
                    {stripes.map(stripe => (
                        <span key={stripe} className={`flex-1 ${stripe}`} />
                    ))}
                </div>
            </div>
        </Link>
    );
}
