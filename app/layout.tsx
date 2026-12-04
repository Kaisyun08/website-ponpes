import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
// @ts-ignore
import LayoutWrapper from '@/components/layout/LayoutWrapper';

const inter = Inter({ subsets: ['latin']});

export const metadata: Metadata = {
  title: "Pondok Pesantren Al-Hikam PasirTanjung",
  description: "Website Resmi Pondok Pesantren Al-Hikam",
};

export default function RootLayout({ 
  children, 
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={inter.className}>
        <LayoutWrapper>{children}</LayoutWrapper>
        </body>
    </html>
  );
}
