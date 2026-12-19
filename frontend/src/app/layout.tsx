import type { Metadata } from "next";
import { Inter, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { SERVER_URL } from "@/lib/constants";
import Header from "@/components/shared/header";
import Footer from "@/components/footer";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const inter = Inter({
  variable: "--font-inter-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: `%s | Novacart`,
    default: "Novacart",
  },
  description: "Modern Ecommerce website built using Next.js",
  metadataBase: new URL(SERVER_URL),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        inter.variable,
        "font-sans",
        geist.variable,
      )}
    >
      <body className="min-h-full flex flex-col">
        <Header />
        <main className="flex-1 wrapper"> {children}</main>
        <Footer />
      </body>
    </html>
  );
}
