import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Snowfall from "@/components/Snowfall";

export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Snowfall />
      <Header />
      <main className="mx-auto w-full max-w-[1180px] flex-1 px-5">{children}</main>
      <Footer />
    </>
  );
}
