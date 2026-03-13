import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Porsche 718 Cayman GT4 | Engineering Showcase",
  description: "Experience the precision and performance of the Porsche 718 Cayman GT4 through a cinematic scrollytelling journey.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased bg-[#050505] text-white`}>
        {children}
      </body>
    </html>
  );
}
