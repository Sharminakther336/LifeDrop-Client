import Link from "next/link";
import { Droplets, Phone, Mail, MapPin, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="no-print mt-[100px] bg-[#2b0f14] text-[#f6d9de]">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-[100px] sm:px-8 lg:px-10 md:grid-cols-4">
        <div>
          <div className="group flex items-center gap-2.5"><span className="flex h-[52px] w-[52px] items-center justify-center rounded-2xl gradient-main text-white shadow-lg transition duration-300 group-hover:-rotate-6 group-hover:scale-110"><Droplets size={28} /></span><span className="font-display text-[32px] font-extrabold tracking-[-0.03em] text-[#f6d9de]">Life<span className="text-[#ff7285]">Drop</span></span></div>
          <p className="mt-6 max-w-sm text-lg font-medium leading-[1.65] text-[#d8a7b1]">Connecting willing blood donors with patients across Bangladesh — quickly, safely, with heart.</p>
        </div>
        <nav aria-label="Explore"><h3 className="text-[28px] font-extrabold text-[#f6d9de]">Explore</h3><ul className="mt-6 space-y-4 text-lg font-semibold text-[#d8a7b1]">
          <li><Link className="footer-link hover:text-white" href="/donation-requests">Donation Requests</Link></li>
          <li><Link className="footer-link hover:text-white" href="/search">Search Donors</Link></li>
          <li><Link className="footer-link hover:text-white" href="/funding">Give Funding</Link></li>
          <li><Link className="footer-link hover:text-white" href="/register">Join as a Donor</Link></li></ul></nav>
        <nav aria-label="Account"><h3 className="text-[28px] font-extrabold text-[#f6d9de]">Account</h3><ul className="mt-6 space-y-4 text-lg font-semibold text-[#d8a7b1]">
          <li><Link className="footer-link hover:text-white" href="/login">Login</Link></li>
          <li><Link className="footer-link hover:text-white" href="/dashboard">Dashboard</Link></li>
          <li><Link className="footer-link hover:text-white" href="/dashboard/create-donation-request">Create Request</Link></li>
          <li><Link className="footer-link hover:text-white" href="/dashboard/profile">My Profile</Link></li></ul></nav>
        <div><h3 className="text-[28px] font-extrabold text-[#f6d9de]">Contact</h3><ul className="mt-6 space-y-4 text-lg font-semibold text-[#d8a7b1]">
          <li className="flex gap-2"><Phone size={22} className="mt-1 shrink-0 text-[#ff7285]" /> +880 1XXX-XXXXXX</li>
          <li className="flex gap-2"><Mail size={22} className="mt-1 shrink-0 text-[#ff7285]" /> hello@lifedrop.example</li>
          <li className="flex gap-2"><MapPin size={22} className="mt-1 shrink-0 text-[#ff7285]" /> Dhaka, Bangladesh</li></ul></div>
      </div>
      <div className="border-t border-white/10 py-7 text-center text-base font-semibold text-[#d8a7b1]">© {new Date().getFullYear()} LifeDrop · Made with <Heart size={18} className="anim-heartbeat inline text-[#ff7285]" aria-label="love" /> for blood donors of Bangladesh</div>
    </footer>
  );
}