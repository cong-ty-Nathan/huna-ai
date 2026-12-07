import { ClerkProvider } from '@clerk/nextjs';
import "./globals.css";
import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import Provider from './provider';
import { Toaster } from "@/components/ui/toast"
export const metadata: Metadata = {
  title: "Huna AI — Automate Your Daily Tasks",
  description: "Automate repetitive work with AI agents, connected tools, and a cloud browser.",
};

const figtree = Figtree({ subsets: ['latin'] })


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {



  return (
    <ClerkProvider>
      <html lang="vi" suppressHydrationWarning>
        <body style={{ margin: 0, padding: 0 }} className={figtree.className}>
          <Provider>
            {children}
            <Toaster />
          </Provider>
        </body>
      </html>
    </ClerkProvider >
  );
}
