import "@/styles/globals.css";
import { Viewport } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { Providers } from "../providers";

import { SESSION_KEY } from "@/constants";


export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: light)", color: "white" },
  ],
};

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  
  return (
    <html suppressHydrationWarning lang="en">
      <head />
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
