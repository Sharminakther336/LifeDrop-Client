"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { LayoutDashboard, User, ClipboardList, PlusCircle, Users, Droplets, Mail, Menu, X, LogOut, HandHeart } from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import { Avatar } from "@/components/ui";
import { motion, AnimatePresence } from "framer-motion";
import { useSession, signOut } from "@/lib/auth-client";

function Shell({ children }) {
  const { data: session } = useSession();
  const user = session?.user || {};
  const role = user.role || "donor";
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/dashboard", label: "Dashboard Home", icon: LayoutDashboard, show: true },
    { href: "/dashboard/profile", label: "My Profile", icon: User, show: true },
    { href: "/dashboard/my-donation-requests", label: "My Donation Requests", icon: ClipboardList, show: role !== "volunteer" },
    { href: "/dashboard/create-donation-request", label: "Create Donation Request", icon: PlusCircle, show: role !== "volunteer" },
    { href: "/dashboard/all-users", label: "All Users", icon: Users, show: role === "admin" },
    { href: "/dashboard/all-blood-donation-request", label: "All Blood Donation Requests", icon: Droplets, show: role === "admin" || role === "volunteer" },
    { href: "/dashboard/contact-messages", label: "Contact Messages", icon: Mail, show: role === "admin" },
    { href: "/funding", label: "Funding", icon: HandHeart, show: true },
  ].filter((l) => l.show);

  async function logout() { await signOut(); toast.success("Logged out."); router.push("/"); router.refresh(); }
  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-4 border-b border-[#f3d9de] p-7">
        <Avatar user={user} size={68} />
        <div className="min-w-0"><p className="truncate font-display text-[27px] font-extrabold text-ink">{user.name}</p>
          <p className="text-[17px] font-semibold capitalize text-[#7a5560]">{role}{user.bloodGroup ? ` · ${user.bloodGroup}` : ""}</p></div>
      </div>
      <nav className="flex-1 space-y-1.5 overflow-y-auto p-4" aria-label="Dashboard">
        {links.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} onClick={() => setOpen(false)}
            className={`group flex items-center gap-4 rounded-2xl px-5 py-4 text-lg font-bold transition-all duration-300 hover:translate-x-1 ${pathname === href ? "gradient-main text-white shadow-[0_12px_26px_-12px_rgba(200,16,46,0.65)]" : "text-[#5c3a44] hover:bg-[#ffffff] hover:text-ink"}`}>
            <Icon size={26} className="transition duration-300 group-hover:scale-110 group-hover:-rotate-6" /> {label}</Link>
        ))}
      </nav>
      <div className="border-t border-[#f3d9de] p-4">
        <button onClick={logout} className="group flex w-full items-center gap-4 rounded-2xl px-5 py-4 text-lg font-bold text-wine transition-all duration-300 hover:translate-x-1 hover:bg-[#ffe4e8]"><LogOut size={26} className="transition duration-300 group-hover:-translate-x-0.5" /> Logout</button>
      </div>
    </div>
  );
  return (
    <div className="pt-[64px] lg:grid lg:grid-cols-[330px_1fr] lg:gap-9">
      <div className="life-card mb-6 flex items-center justify-between p-4 lg:hidden">
        <span className="flex items-center gap-3 text-lg font-extrabold"><Avatar user={user} size={44} /> {user.name} <span className="font-semibold capitalize text-slate-500">({role})</span></span>
        <button onClick={() => setOpen(true)} aria-label="Open dashboard menu" className="btn-ghost-life"><Menu /></button>
      </div>
      <AnimatePresence>{open && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <motion.button aria-label="Close menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-ink/45" onClick={() => setOpen(false)} />
          <motion.aside initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", stiffness: 300, damping: 30 }} className="absolute left-0 top-0 h-full w-[88vw] max-w-sm shadow-2xl" style={{ background: "linear-gradient(170deg,#ffffff 0%,#fff8f8 58%,#fff1f2 100%)" }}>
            <button onClick={() => setOpen(false)} aria-label="Close dashboard menu" className="btn-ghost-life absolute right-2 top-2 z-10"><X /></button>
            {sidebar}
          </motion.aside>
        </div>
      )}</AnimatePresence>
      <motion.aside initial={{ opacity: 0, x: -28 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: [0.22, 0.8, 0.32, 1] }} className="sticky top-[112px] hidden h-[calc(100vh-8.5rem)] overflow-hidden rounded-3xl border border-[#f3d9de] shadow-[0_10px_30px_rgba(143,10,32,0.10)] lg:block" style={{ background: "linear-gradient(170deg,#ffffff 0%,#fff8f8 58%,#fff1f2 100%)" }}>{sidebar}</motion.aside>
      <motion.section key={pathname} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 0.8, 0.32, 1] }} className="min-w-0 pb-4">{children}</motion.section>
    </div>
  );
}
export default function DashboardLayout({ children }) {
  return <PrivateRoute><Shell>{children}</Shell></PrivateRoute>;
}