import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AutoMosaic - Create Beautiful Image Slideshows",
  description: "Drag and drop images to create stunning, randomized mosaic slideshows with professional layouts and transitions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
