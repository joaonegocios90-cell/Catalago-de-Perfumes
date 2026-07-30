import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Painel Admin — Perfumaria",
  description: "Painel administrativo do catálogo de perfumes",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
