"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Droplets, Menu, X, LayoutDashboard, User, LogOut, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession, signOut } from "@/lib/auth-client";
import { Avatar } from "./ui";

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="LifeDrop home">
      <span className="flex h-[52px] w-[52px] items-center justify-center rounded-2xl gradient-main text-white shadow-[0_12px_26px_rgba(200,16,46,0.35)] transition duration-300 group-hover:-rotate-6 group-hover:scale-110"><Droplets size={28} className="transition duration-300 group-hover:scale-110" /></span>
      <span className="font-display text-[32px] font-extrabold tracking-[-0.03em] text-ink">Life<span className="gradient-text">Drop</span></span>
    </Link>
  );
}

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const links = [
    { href: "/donation-requests", label: "Donation Requests" },
    ...(user ? [{ href: "/funding", label: "Funding" }] : [{ href: "/search", label: "Search Donors" }]),
  ];
  async function logout() {
    await signOut();
    toast.success("Logged out. Valo thakben!");
    setMenu(false); setOpen(false);
    router.push("/"); router.refresh();
  }
  const linkCls = (href) => `rounded-full px-5 py-2.5 text-lg font-bold transition-colors duration-300 hover:bg-[#ffe4e8] hover:text-[#8f0a20] ${pathname === href ? "bg-[#ffe4e8] text-[#8f0a20]" : "text-[#5c3a44]"}`;
  return (
    <motion.header initial={{ y: -96, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.65, ease: [0.22, 0.8, 0.32, 1] }} className="no-print sticky top-0 z-50 border-b border-[#f3d9de] bg-white/[0.92] shadow-[0_10px_35px_rgba(143,10,32,0.08)] backdrop-blur-[10px]">
      <nav className="mx-auto flex h-[92px] max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10" aria-label="Main">
        <Logo />
        <div className="hidden items-center gap-10 md:flex">
          {links.map((l) => <Link key={l.href} href={l.href} className={linkCls(l.href)}>{l.label}</Link>)}
          {isPending ? <span className="px-4 text-base font-bold text-slate-400">…</span> : user ? (
            <div className="relative ml-2">
              <button onClick={() => setMenu(!menu)} aria-haspopup="menu" aria-expanded={menu} className="flex h-[60px] items-center gap-3 rounded-2xl border border-[#f3d9de] bg-white py-1.5 pl-2 pr-4 text-lg font-bold shadow-sm hover:bg-cream">
                <Avatar user={user} size={44} /><span className="max-w-[140px] truncate">{user.name}</span><ChevronDown size={20} className={`transition duration-300 ${menu ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>{menu && (
                <motion.div role="menu" initial={{ opacity: 0, y: 10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.97 }} transition={{ duration: 0.22, ease: "easeOut" }} className="life-card absolute right-0 mt-3 w-72 origin-top-right p-2.5">
                  <Link role="menuitem" href="/dashboard" onClick={() => setMenu(false)} className="flex items-center gap-2.5 rounded-2xl px-5 py-4 text-lg font-bold hover:bg-cream"><LayoutDashboard size={22} /> Dashboard</Link>
                  <Link role="menuitem" href="/dashboard/profile" onClick={() => setMenu(false)} className="flex items-center gap-2.5 rounded-2xl px-5 py-4 text-lg font-bold hover:bg-cream"><User size={22} /> Profile</Link>
                  <button role="menuitem" onClick={logout} className="flex w-full items-center gap-2.5 rounded-xl px-4 py-3 text-left text-base font-semibold text-wine hover:bg-[#ffe4e8]"><LogOut size={22} /> Logout</button>
                </motion.div>
              )}</AnimatePresence>
            </div>
          ) : (
            <><Link href="/login" className={linkCls("/login")}>Login</Link><Link href="/register" className="btn-life !min-h-[60px] !px-8">Register</Link></>
          )}
        </div>
        <button className="btn-ghost-life md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
      </nav>
      <AnimatePresence>{open && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.32, ease: [0.22, 0.8, 0.32, 1] }} className="overflow-hidden border-t border-[#f3d9de] px-5 pb-5 pt-3 md:hidden">
          <div className="flex flex-col gap-2">
            {links.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={linkCls(l.href)}>{l.label}</Link>)}
            {user ? <>
              <Link href="/dashboard" onClick={() => setOpen(false)} className={linkCls("/dashboard")}>Dashboard</Link>
              <Link href="/dashboard/profile" onClick={() => setOpen(false)} className={linkCls("/dashboard/profile")}>Profile</Link>
              <button onClick={logout} className="py-3 text-left text-lg font-bold text-wine">Logout</button>
            </> : <>
              <Link href="/login" onClick={() => setOpen(false)} className={linkCls("/login")}>Login</Link>
              <Link href="/register" onClick={() => setOpen(false)} className="btn-life mt-3 !min-h-[60px]">Register</Link>
            </>}
          </div>
        </motion.div>
      )}</AnimatePresence>
    </motion.header>
  );
}