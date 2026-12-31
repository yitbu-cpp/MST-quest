import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MST Quest — Learn by connecting the dots",
  description:
    "Master Minimum Spanning Trees through interactive graph challenges.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
