import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sujal Salunkhe — AI/ML Developer & Builder",
  description: "Portfolio of Sujal Salunkhe, AIML student, developer and community builder.",
  metadataBase: new URL("https://sujal-portfolio.vercel.app"),
  openGraph: { title: "Sujal Salunkhe — AI/ML Developer", description: "Building intelligence. Creating impact.", type: "website" }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}