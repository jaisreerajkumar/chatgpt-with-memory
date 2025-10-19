import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "ChatGPT with Memory | AI that Never Forgets",
  description: "A ChatGPT clone with persistent memory powered by RAG technology. Free and open source.",
  keywords: ["chatgpt", "ai", "memory", "rag", "openai", "chat", "assistant"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased bg-[#343541]`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
