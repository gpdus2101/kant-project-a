import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function AuthLayout({ children }: LayoutProps<"/">) {
    return (
        <>
            <Header />
            <main className="mt-16 flex flex-1 flex-col">
                <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8">{children}</div>
            </main>
            <Footer />
        </>
    );
}
