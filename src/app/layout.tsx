import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/manrope";
import "@fontsource-variable/dm-sans";
import "./globals.css";


export const metadata: Metadata = {
  title: "MediVance Healthcare",
  description: "Specialist consultations online and in person.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-brand-background font-sans text-brand-ink antialiased">
        {children}
      </body>
    </html>
  );
}
