import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CSV SQL Analyzer",
  description: "Upload CSV files, run SQL queries, and visualize your data",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
