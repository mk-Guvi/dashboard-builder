import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";
import ModalProvider from "./providers/modalProvider";
import DrawerProvider from "./providers/drawerProvider";

const DMSans = DM_Sans({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Dashboard builder",
  description: "Dashboard builder.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={DMSans.className}>
        <DrawerProvider>
          <ModalProvider>{children}</ModalProvider>
        </DrawerProvider>
      </body>
    </html>
  );
}
