import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";

export const metadata: Metadata = {
  title: "Prato Macro | Análise Nutricional Inteligente com Base na TACO",
  description:
    "Fotografe sua refeição e receba estimativas auditáveis de calorias, proteínas, carboidratos e gorduras baseadas na Tabela Brasileira de Composição de Alimentos (TACO).",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Prato Macro",
  },
};

export const viewport: Viewport = {
  themeColor: "#10b981",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 antialiased pb-20 sm:pb-8 flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-4 sm:py-6">
          {children}
        </main>
        <BottomNav />
      </body>
    </html>
  );
}
