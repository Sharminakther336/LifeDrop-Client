"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { HeartHandshake, Search, Users, HandHeart, ShieldCheck, Phone, MapPin, ArrowRight, ClipboardList, UserPlus, HeartPulse } from "lucide-react";
import Reveal from "@/components/Reveal";
import RequestCard from "@/components/RequestCard";
import { Loading, Empty } from "@/components/ui";
import { apiFetch } from "@/lib/api";
import { extractList } from "@/lib/utils";

const COMPAT = [
  ["O-", "Everyone"], ["O+", "O+, A+, B+, AB+"], ["A-", "A-, A+, AB-, AB+"], ["A+", "A+, AB+"],
  ["B-", "B-, B+, AB-, AB+"], ["B+", "B+, AB+"], ["AB-", "AB-, AB+"], ["AB+", "AB+ only"],
];

const heroStagger = { hidden: {}, show: { transition: { staggerChildren: 0.13, delayChildren: 0.08 } } };
const heroItem = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 0.8, 0.32, 1] } } };

export default function Home() {
  const [urgent, setUrgent] = useState(null);
  const [urgentError, setUrgentError] = useState("");
  const [contact, setContact] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);
  useEffect(() => {
    apiFetch("/donation-requests?page=1&limit=6&sort=date")
      .then((res) => setUrgent(extractList(res)))
      .catch((e) => { setUrgent([]); setUrgentError(e.message); });
  }, []);

  async function submitContact(e) {
    e.preventDefault(); setSending(true);
    try {
      await apiFetch("/contact", { method: "POST", body: contact });
      toast.success("Message sent. Dhonnobad! We will reply soon.");
      setContact({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err) { toast.error(err.message); } finally { setSending(false); }
  }

  return (
    <div>
      <section aria-label="LifeDrop banner" className="grid items-center gap-[34px] pb-4 pt-11 lg:grid-cols-[1.02fr_1.25fr]">
        <motion.div variants={heroStagger} initial="hidden" animate="show">
          <motion.span variants={heroItem} className="eyebrow"><HeartPulse size={16} className="anim-heartbeat" /> Voluntary Blood Donation Network</motion.span>
          <motion.h1 variants={heroItem} className="mt-6 text-[42px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#2b0f14] sm:text-[54px]">
            Your blood can give someone a <span className="text-[#c8102e]">second chance</span> at life.
          </motion.h1>
          <motion.p variants={heroItem} className="mt-6 max-w-[560px] text-lg font-medium leading-[1.65] text-[#7a5560]">LifeDrop connects patients who urgently need blood with voluntary donors in their own district and upazila — fast, free and trusted.</motion.p>
          <motion.div variants={heroItem} className="mt-9 flex flex-wrap gap-3">
            <Link href="/register" className="group inline-flex h-[60px] items-center gap-3 rounded-[14px] bg-[#c8102e] px-8 text-lg font-extrabold text-white shadow-[0_12px_26px_-12px_rgba(200,16,46,0.55)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#8f0a20] active:scale-[0.97]"><HeartHandshake size={24} className="transition duration-300 group-hover:scale-110 group-hover:-rotate-6" /> Join as a Donor</Link>
            <Link href="/search" className="group inline-flex h-[60px] items-center gap-3 rounded-[14px] border-[1.5px] border-[#c8102e] bg-white px-8 text-lg font-extrabold text-[#8f0a20] transition duration-300 hover:-translate-y-0.5 hover:bg-[#ffe4e8] active:scale-[0.97]"><Search size={24} className="transition duration-300 group-hover:scale-110 group-hover:rotate-6" /> Search Donors</Link>
          </motion.div>
          <motion.p variants={heroItem} className="mt-7 flex flex-wrap items-center gap-2.5 text-[17px] font-semibold text-[#7a5560]"><ShieldCheck size={20} className="text-[#c8102e]" /> Free forever · 64 districts covered · No real-money charges in funding test mode</motion.p>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 36, scale: 0.98 }} animate={{ opacity: 1, x: 0, scale: 1 }} transition={{ duration: 0.8, ease: [0.22, 0.8, 0.32, 1], delay: 0.15 }} className="overflow-hidden rounded-3xl border border-[#f3d9de] shadow-[0_10px_30px_rgba(143,10,32,0.10)]">
          {/* eslint-disable-next-line @next/next/no-img-element -- local banner illustration in public/ */}
          <img src="/hero.webp" alt="Illustration of a smiling woman donating blood beside a large red blood drop with a heartbeat line" className="aspect-[2.1/1] h-full w-full object-cover" />
        </motion.div>
      </section>

      <section aria-label="LifeDrop at a glance" className="mt-9 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[["64", "Districts"], ["495", "Upazilas"], ["8", "Blood Groups"], ["24/7", "Urgent Help"]].map(([n, l], i) => (
          <Reveal key={l} delay={i * 0.08} className="h-full"><div className="hover-lift h-full rounded-2xl border border-[#f3d9de] bg-white p-[18px] text-center shadow-[0_10px_30px_rgba(143,10,32,0.06)]"><p className="text-[28px] font-extrabold leading-tight text-[#c8102e]">{n}</p><p className="text-base font-semibold text-[#7a5560]">{l}</p></div></Reveal>
        ))}
      </section>

      <section aria-label="Why LifeDrop" className="grid auto-rows-fr gap-7 py-[100px] md:grid-cols-3">
        {[[Users, "A caring community", "Donors, volunteers and admins working together in every district."],
          [HandHeart, "Funding with transparency", "Support patients through Stripe test-mode funding and see every contribution."],
          [ShieldCheck, "Safe & verified flow", "Requests move pending → in progress → done, so nobody is left guessing."]].map(([Icon, t, d], i) => (
          <Reveal key={t} delay={i * 0.13} className="h-full"><article className="life-card hover-lift group relative flex h-full min-h-[320px] flex-col overflow-hidden p-8 sm:p-9"><span aria-hidden className="font-display absolute right-7 top-6 text-xl font-extrabold text-crimson/70">0{i + 1}</span><span className="icon-pop flex h-[72px] w-[72px] items-center justify-center rounded-[18px] bg-[#ffe4e8] text-crimson"><Icon size={36} /></span><h2 className="mt-7 line-clamp-2 min-h-[68px] text-[27px] font-extrabold leading-snug">{t}</h2><p className="mt-3.5 flex-1 text-[17px] font-medium leading-[1.65] text-slate-600">{d}</p></article></Reveal>
        ))}
      </section>

      <section className="rounded-3xl border border-[#f3d9de] bg-[#ffffff] px-5 py-[100px] shadow-[0_18px_45px_rgba(143,10,32,0.06)] sm:px-10" aria-labelledby="urgent-title">
        <Reveal><div className="mx-auto mb-14 max-w-2xl text-center"><span className="eyebrow">Urgent now</span><h2 id="urgent-title" className="section-title mt-4">Patients waiting for blood</h2><Link href="/donation-requests" className="btn-soft mt-8">View all requests <ArrowRight size={22} /></Link></div></Reveal>
        <div>
          {urgent === null ? <Loading text="Loading urgent requests…" />
            : urgent.length === 0 ? <Empty title="No pending requests right now" text={urgentError ? "We could not load live requests (is the server running?). Please check again soon." : "Alhamdulillah — nobody is waiting at this moment. Register as a donor so you are ready when someone needs you."} />
            : <div className="grid auto-rows-fr gap-7 sm:grid-cols-2 lg:grid-cols-3">{urgent.map((r, i) => <RequestCard key={r._id || r.id || i} request={r} index={i} />)}</div>}
        </div>
      </section>

      <section className="py-[100px]" aria-labelledby="how-title">
        <Reveal><div className="mx-auto mb-14 max-w-2xl text-center"><span className="eyebrow">Simple steps</span><h2 id="how-title" className="section-title mt-4">How LifeDrop works</h2></div></Reveal>
        <div className="grid auto-rows-fr gap-7 md:grid-cols-3">
          {[[UserPlus, "1 · Register", "Create your free account with blood group, district and upazila."],
            [ClipboardList, "2 · Request or respond", "Post a request for a patient, or answer a pending request near you."],
            [HeartHandshake, "3 · Donate & confirm", "Meet at the hospital, donate, and the request is marked done."]].map(([Icon, t, d], i) => (
            <Reveal key={t} delay={i * 0.13} className="h-full"><article className="life-card hover-lift group relative flex h-full min-h-[320px] flex-col overflow-hidden p-8 sm:p-9"><span aria-hidden className="absolute -right-2 -top-4 font-display text-[88px] font-semibold leading-none text-[#c8102e]/15 transition duration-500 group-hover:scale-110 group-hover:text-[#c8102e]/20">{i + 1}</span><span className="icon-pop relative flex h-[72px] w-[72px] items-center justify-center rounded-[18px] bg-[#ffe4e8] text-crimson"><Icon size={36} /></span><h3 className="relative mt-7 line-clamp-2 min-h-[68px] text-[27px] font-extrabold">{t}</h3><p className="relative mt-3.5 flex-1 text-[17px] font-medium leading-[1.65] text-slate-600">{d}</p></article></Reveal>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-[#f3d9de] bg-[#ffffff] px-5 py-[100px] shadow-[0_18px_45px_rgba(143,10,32,0.06)] sm:px-10" aria-labelledby="compat-title">
        <Reveal><div className="mx-auto mb-14 max-w-2xl text-center"><span className="eyebrow">Know your group</span><h2 id="compat-title" className="section-title mt-4">Who can you donate to?</h2>
        <p className="mt-5 text-lg font-medium leading-[1.65] text-slate-600">A quick guide only — the hospital always cross-matches before transfusion.</p></div></Reveal>
        <div className="grid auto-rows-fr grid-cols-2 gap-7 md:grid-cols-4">
          {COMPAT.map(([g, can], i) => (
            <Reveal key={g} delay={i * 0.06} className="h-full"><div className="life-card hover-lift group flex h-full min-h-[260px] flex-col items-center p-9 text-center">
              <span className="icon-pop mx-auto flex h-[76px] w-[76px] items-center justify-center rounded-[18px] bg-[#ffe4e8] font-display text-[26px] font-extrabold text-crimson">{g}</span>
              <p className="mt-6 text-[15px] font-extrabold uppercase tracking-[0.15em] text-slateblue">Can give to</p><p className="mt-2 text-[17px] font-bold leading-[1.55]">{can}</p>
            </div></Reveal>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden rounded-3xl px-6 py-[100px] text-center shadow-[0_30px_65px_rgba(143,10,32,0.30)] sm:px-10" style={{ background: "linear-gradient(145deg,#2b0f14,#8f0a20)" }}>
        <div aria-hidden className="anim-orb absolute -left-20 -top-24 h-72 w-72 rounded-full bg-[#c8102e]/25 blur-3xl" />
        <Reveal><div className="relative mx-auto max-w-2xl">
          <span className="eyebrow !bg-white/10 !text-[#f6d9de]">Join LifeDrop today</span>
          <h2 className="mt-4 text-[42px] font-extrabold leading-[1.05] tracking-[-0.03em] text-white md:text-[58px]">Ready to give someone a <span className="text-[#ffb3c0]">second chance</span> at life?</h2>
          <p className="mx-auto mt-5 max-w-[620px] text-lg font-medium leading-[1.65] text-white/85">Register as a donor in two minutes. When a patient near you needs your blood group, you will be the first to know.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link href="/register" className="group inline-flex h-[64px] items-center gap-3 rounded-2xl bg-white px-9 text-lg font-extrabold text-[#8f0a20] shadow-[0_16px_36px_rgba(35,32,43,0.30)] transition duration-300 hover:-translate-y-1 hover:bg-[#fff8f8] active:scale-[0.97]"><HeartHandshake size={21} className="transition duration-300 group-hover:scale-110 group-hover:-rotate-6" /> Join as a Donor</Link>
            <Link href="/donation-requests" className="group inline-flex h-[64px] items-center gap-3 rounded-2xl border border-white/40 px-9 text-lg font-extrabold text-white transition duration-300 hover:-translate-y-1 hover:bg-white/10 active:scale-[0.97]">See urgent requests <ArrowRight size={19} className="transition duration-300 group-hover:translate-x-1.5" /></Link>
          </div>
        </div></Reveal>
      </section>

      <section className="grid items-start gap-14 py-[110px] lg:grid-cols-[.85fr_1.15fr]" aria-labelledby="contact-title">
        <Reveal><div>
          <span className="eyebrow">Contact us</span><h2 id="contact-title" className="section-title mt-4">We are here to help</h2>
          <p className="mt-5 max-w-[560px] text-lg font-medium leading-[1.65] text-slate-600">Question, suggestion, or urgent need? Send a message — our admins read every one.</p>
          <ul className="mt-9 space-y-5 text-lg font-bold text-[#5c3a44]">
            <li className="group flex items-center gap-3"><span className="icon-pop flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ffe4e8] text-crimson"><Phone size={24} /></span> +880 1XXX-XXXXXX (9am–9pm)</li>
            <li className="group flex items-center gap-3"><span className="icon-pop flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ffe4e8] text-crimson"><MapPin size={24} /></span> Dhaka, Bangladesh</li>
          </ul>
        </div></Reveal>
        <Reveal delay={0.1}>
          <form onSubmit={submitContact} className="life-card grid gap-7 p-7 sm:grid-cols-2 sm:p-10">
            <div><label className="life-label" htmlFor="c-name">Your name *</label><input id="c-name" required className="life-input" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} /></div>
            <div><label className="life-label" htmlFor="c-email">Email *</label><input id="c-email" type="email" required className="life-input" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} /></div>
            <div><label className="life-label" htmlFor="c-phone">Phone</label><input id="c-phone" className="life-input" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></div>
            <div><label className="life-label" htmlFor="c-subject">Subject</label><input id="c-subject" className="life-input" value={contact.subject} onChange={(e) => setContact({ ...contact, subject: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="life-label" htmlFor="c-msg">Message *</label><textarea id="c-msg" required rows={4} className="life-input" value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} /></div>
            <button disabled={sending} className="btn-life !min-h-[64px] !text-lg sm:col-span-2">{sending ? "Sending…" : "Send message"}</button>
          </form>
        </Reveal>
      </section>
    </div>
  );
}