import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

export const metadata: Metadata = {
  title: "GAPA'S — Our Digital Friendship Museum",
  description:
    "The official digital scrapbook of GAPA'S — Garv, Ayush, Parv, Aadhar & Sparsh. A warm, nostalgic collection of our best memories, inside jokes, and brotherhood.",
  keywords: ["GAPAS", "friendship", "memories", "scrapbook", "brotherhood"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,600&family=Lato:wght@300;400;700&family=Caveat:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="grain" style={{ background: '#FAF7F2', color: '#3D2B1F' }}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
