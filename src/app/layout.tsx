import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import Header from "@/components/Header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Personal Portfolio - Creative Front-end Developer",
  description: "A modern portfolio website showcasing creative front-end development work with 3D effects and responsive design.",
  keywords: ["Portfolio", "Front-end", "Developer", "Next.js", "React", "3D", "Creative"],
  authors: [{ name: "Creative Front-end Developer" }],
  openGraph: {
    title: "Personal Portfolio",
    description: "Creative Front-end Developer Portfolio",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Personal Portfolio",
    description: "Creative Front-end Developer Portfolio",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground min-h-screen`}
      >
        <Header />
        <main className="pt-20">
          {children}
        </main>
        <Toaster />
      </body>
    </html>
  );
}
