import "./globals.css";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "react-hot-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Chatbot from "@/components/Chatbot";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata = {
  title: "LifeDrop — Blood Donation, Bangladesh",
  description: "Find blood donors, post donation requests and give funding across Bangladesh.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="lifedrop" className={jakarta.variable}>
      <body className="min-h-screen antialiased">
        <Navbar />
        <main className="page-fade mx-auto w-full max-w-[1320px] px-4 sm:px-8 lg:px-10">{children}</main>
        <Footer />
        <Chatbot />
        <Toaster position="top-center" toastOptions={{ style: { background: "#ffffff", color: "#2b0f14", border: "1px solid rgba(143,10,32,0.13)", borderRadius: "16px", fontSize: "17px", fontWeight: 700, boxShadow: "0 16px 40px rgba(143,10,32,0.18)" } }} />
      </body>
    </html>
  );
}