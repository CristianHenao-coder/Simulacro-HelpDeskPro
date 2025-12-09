
import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/src/contexts/AuthContext";
import NavMain from "@/src/components/navMain";
import Footer from "@/src/components/footer";

import { ToastContainer } from "react-toastify";


export const metadata: Metadata = {
  title: "HelpDeskPro",
  description: "Sistema de tickets de soporte con Next.js y MongoDB",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
 return (
    <html lang="es">
      <body className="bg-slate-950 text-slate-100 min-h-screen flex flex-col">
        <AuthProvider>
          <NavMain />

          <main className="flex-1">{children}</main>

          <Footer />
          
          <ToastContainer />
        </AuthProvider>
      </body>
    </html>
  );
}