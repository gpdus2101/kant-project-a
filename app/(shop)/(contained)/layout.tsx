export default function ContainedLayout({ children }: LayoutProps<"/">) {
    return <div className="mx-auto w-full max-w-6xl px-4 py-8">{children}</div>;
}
