import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import "./globals.css";

import { CartProvider } from "@/components/landing/CartContext";

export const metadata: Metadata = {
  title: "THE GENT CO | Premium ties",
  description:
    "THE GENT CO is a premium tie brand that offers a wide range of high-quality ties for every occasion. Our collection includes classic, modern, and trendy designs, crafted from the finest materials to ensure style and durability. Whether you're dressing for a formal event or adding a touch of elegance to your everyday look, THE GENT CO has the perfect tie for you.",
  generator: "v0.app",

  icons: {
    icon: [
      { url: "/favicon.ico", type: "image/x-icon" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      {
        url: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#6B001B" }],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="antialiased bg-background text-foreground">
        <CartProvider>
          {children}
          {process.env.NODE_ENV === "production" && <Analytics />}
        </CartProvider>
      </body>
    </html>
  );
}
