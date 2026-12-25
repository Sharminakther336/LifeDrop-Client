"use client";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Trash2, Bot } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { apiFetch } from "@/lib/api";
import { localChatReply } from "@/lib/utils";

const CHIPS = ["Blood lagbe, ki korbo?", "Donor hote chai", "Funding kivabe dibo?", "Am I eligible to donate?"];
const WELCOME = { from: "bot", text: "Assalamu alaikum! Ami LifeDrop assistant. Blood khujchen, donor hote chan, naki fund dite chan?" };

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, typing, open]);

  async function send(text) {
    const message = (text ?? input).trim();
    if (!message || typing) return;
    setMessages((m) => [...m, { from: "user", text: message }]);
    setInput(""); setTyping(true);
    let reply;
    try {
      const res = await apiFetch("/chat", { method: "POST", body: { message } });
      reply = res?.data?.reply || res?.reply || localChatReply(message);
    } catch { reply = localChatReply(message); }
    setTyping(false);
    setMessages((m) => [...m, { from: "bot", text: reply }]);
  }
  return (
    <div className="no-print fixed bottom-5 right-5 z-[70]">
      <AnimatePresence>{open && (
        <motion.section key="chat-panel" initial={{ opacity: 0, y: 26, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 18, scale: 0.94 }} transition={{ type: "spring", stiffness: 300, damping: 25 }} aria-label="LifeDrop assistant" className="life-card mb-3 flex h-[min(78vh,580px)] w-[min(94vw,420px)] origin-bottom-right flex-col overflow-hidden">
          <header className="flex items-center gap-3.5 gradient-main px-6 py-5 text-white">
            <span className="anim-float flex h-[52px] w-[52px] items-center justify-center rounded-2xl bg-white/20"><Bot size={26} /></span>
            <div className="flex-1"><h2 className="text-[26px] font-extrabold leading-tight">LifeDrop Assistant</h2><p className="text-[15px] font-semibold opacity-85">Banglish / English — ask me anything</p></div>
            <button aria-label="Clear chat" onClick={() => setMessages([WELCOME])} className="rounded-full p-1.5 hover:bg-white/20"><Trash2 size={22} /></button>
            <button aria-label="Close chat" onClick={() => setOpen(false)} className="rounded-full p-1.5 hover:bg-white/20"><X size={24} /></button>
          </header>
          <div className="flex-1 space-y-3.5 overflow-y-auto bg-pearl p-5">
            {messages.map((m, i) => (
              <motion.div key={i} layout initial={{ opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.3, ease: "easeOut" }} className={`max-w-[85%] rounded-3xl px-5 py-3.5 text-[17px] font-medium leading-[1.6] ${m.from === "user" ? "ml-auto gradient-btn text-white rounded-br-md" : "bg-[#ffffff] border border-[#f3d9de] rounded-bl-md"}`}>{m.text}</motion.div>
            ))}
            {typing && <p className="flex items-center gap-2 text-base font-semibold text-slate-500" role="status"><span aria-hidden><span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" /></span> Assistant is typing…</p>}
            <div ref={bottomRef} />
          </div>
          <div className="flex flex-wrap gap-2 px-4 pt-3">
            {CHIPS.map((c) => <button key={c} onClick={() => send(c)} className="rounded-full bg-cream px-4 py-2 text-sm font-bold text-wine transition duration-300 hover:-translate-y-0.5 hover:bg-sand active:scale-95">{c}</button>)}
          </div>
          <form className="flex gap-2.5 p-4" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <label className="sr-only" htmlFor="chat-input">Your message</label>
            <input id="chat-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type in Banglish or English…" className="life-input flex-1" />
            <button type="submit" aria-label="Send message" className="btn-life !min-h-[60px] !px-5"><Send size={24} /></button>
          </form>
          <p className="px-5 pb-4 text-[13px] font-medium leading-snug text-slate-400">General information only — not medical advice. Always confirm with the hospital or a doctor.</p>
        </motion.section>
      )}</AnimatePresence>
      <motion.button whileHover={{ scale: 1.08, rotate: -4 }} whileTap={{ scale: 0.92 }} onClick={() => setOpen(!open)} aria-label={open ? "Close assistant" : "Open assistant"} className={`${open ? "" : "fab-pulse"} ml-auto flex h-[72px] w-[72px] items-center justify-center rounded-full gradient-main text-white shadow-[0_18px_40px_rgba(143,10,32,0.45)]`}>
        <AnimatePresence mode="wait" initial={false}><motion.span key={open ? "close" : "open"} initial={{ opacity: 0, rotate: -60, scale: 0.6 }} animate={{ opacity: 1, rotate: 0, scale: 1 }} exit={{ opacity: 0, rotate: 60, scale: 0.6 }} transition={{ duration: 0.2 }} className="flex">{open ? <X size={32} /> : <MessageCircle size={32} />}</motion.span></AnimatePresence>
      </motion.button>
    </div>
  );
}