export default function ContainedLayout({ children }: LayoutProps<"/">) {
    return <div className="mx-auto w-full max-w-6xl px-4 pt-10 pb-15">{children}</div>;
}
