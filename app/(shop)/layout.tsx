import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function ShopLayout({ children }: LayoutProps<"/">) {
    return (
        <>
            <Header />
            <main className="flex-1 mt-16">{children}</main>
            <Footer />
        </>
    );
}
