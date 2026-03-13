import PorscheScroll from "@/components/PorscheScroll";

export const metadata = {
    title: "Porsche 718 Cayman GT4 | Engineering Showcase",
    description: "Experience the precision and performance of the Porsche 718 Cayman GT4 through a cinematic scrollytelling journey.",
};

export default function Home() {
    return (
        <main className="min-h-screen bg-[#050505]">
            {/* Hero / Animation Section */}
            <PorscheScroll />

            {/* Footer / Final Notes */}
            <footer className="py-20 px-10 text-center bg-[#050505] border-t border-white/5">
                <p className="text-white/20 text-xs tracking-widest uppercase font-light">
                    © {new Date().getFullYear()} Precision Engineering. Inspired by Porsche.
                </p>
            </footer>
        </main>
    );
}
