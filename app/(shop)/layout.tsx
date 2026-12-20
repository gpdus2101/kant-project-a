import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function ShopLayout({ children }: LayoutProps<"/">) {
    return (
        <>
            <Header />
            <main className="flex-1 mt-16">
                <div className="mx-auto w-full max-w-6xl px-4 py-8">{children}</div>
            </main>
            <Footer />
        </>
    );
}
