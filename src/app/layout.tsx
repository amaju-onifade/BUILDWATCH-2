import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BuildWatch | Diaspora Homeowner Project Monitoring",
  description: "Secure, transparent monitoring for Diaspora construction projects in Nigeria. AI-driven reports and trust-based audit trails.",
  manifest: "/manifest.json",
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
        <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono&display=swap" rel="stylesheet" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
