import "@/styles/globals.css";
import { Viewport } from "next";

import { Providers } from "../providers";


export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "white" },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  console.log('RootLayout');
  return (
    <html lang="en">
      <head />
      <body >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
