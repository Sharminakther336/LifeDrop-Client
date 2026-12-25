"use client";
import Link from "next/link";
import { MapPin, CalendarDays, Clock, Eye, Droplets } from "lucide-react";
import { motion } from "framer-motion";
import { StatusBadge } from "./ui";
import { formatDate, getId, pick } from "@/lib/utils";

// Beautiful blood-donation photos, a different one for each card (RentForge-style card top).
const CARD_PHOTOS = [
  "https://images.pexels.com/photos/12820069/pexels-photo-12820069.jpeg?auto=compress&cs=tinysrgb&w=900",
  "https://images.pexels.com/photos/12820063/pexels-photo-12820063.jpeg?auto=compress&cs=tinysrgb&w=900",
  "https://images.pexels.com/photos/12820067/pexels-photo-12820067.jpeg?auto=compress&cs=tinysrgb&w=900",
  "https://images.pexels.com/photos/12820060/pexels-photo-12820060.jpeg?auto=compress&cs=tinysrgb&w=900",
  "https://images.pexels.com/photos/4531304/pexels-photo-4531304.jpeg?auto=compress&cs=tinysrgb&w=900",
  "https://images.pexels.com/photos/4531319/pexels-photo-4531319.jpeg?auto=compress&cs=tinysrgb&w=900",
  "https://images.pexels.com/photos/5206978/pexels-photo-5206978.jpeg?auto=compress&cs=tinysrgb&w=900",
  "https://images.pexels.com/photos/6629390/pexels-photo-6629390.jpeg?auto=compress&cs=tinysrgb&w=900",
];

export const reqFields = (r) => ({
  id: getId(r),
  recipient: pick(r, "recipientName", "recipient_name", "name") || "Patient",
  blood: pick(r, "bloodGroup", "blood_group"),
  district: pick(r, "recipientDistrict", "district"), upazila: pick(r, "recipientUpazila", "upazila"),
  date: pick(r, "donationDate", "date"), time: pick(r, "donationTime", "time"),
  hospital: pick(r, "hospitalName", "hospital"), status: r?.status || "pending",
});

export default function RequestCard({ request, index = 0 }) {
  const f = reqFields(request);
  const photo = CARD_PHOTOS[index % CARD_PHOTOS.length];
  return (
    <motion.article initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: Math.min(index * 0.07, 0.35), duration: 0.55, ease: [0.22, 0.8, 0.32, 1] }} className="life-card hover-lift group flex h-full min-h-[500px] flex-col overflow-hidden">
      <div className="relative h-[210px] shrink-0 overflow-hidden sm:h-[225px]">
        {/* eslint-disable-next-line @next/next/no-img-element -- external Pexels photo */}
        <img src={photo} alt="Blood donation" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
        <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#2b0f14]/35 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#2b0f14]/85 px-4 py-2 text-sm font-extrabold text-white backdrop-blur"><Droplets size={16} /> {f.blood || "?"} Needed</span>
        <span className="absolute right-4 top-4 rounded-full bg-white/95 shadow"><StatusBadge status={f.status} /></span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="line-clamp-2 min-h-[62px] break-words text-[26px] font-extrabold leading-[1.15] tracking-[-0.02em] text-ink">{f.recipient}</h3>
        <p className="mt-2 line-clamp-2 min-h-[46px] break-words text-[17px] font-semibold leading-[1.35] text-slate-500">{f.hospital || "Hospital to confirm"}</p>
        <p className="mt-2 flex items-center gap-2 text-base font-semibold text-slate-500"><MapPin size={18} className="shrink-0 text-crimson" /><span className="line-clamp-1">{f.upazila}{f.upazila && f.district ? ", " : ""}{f.district}</span></p>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#f3d9de] pt-5">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-500"><CalendarDays size={16} /> Donation Date</p>
            <p className="mt-1 truncate text-lg font-extrabold text-ink">{formatDate(f.date)}</p>
            {f.time && <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-500"><Clock size={15} /> {f.time}</p>}
          </div>
          <Link href={`/donation-requests/${f.id}`} className="btn-life shrink-0 !min-h-[52px] !rounded-xl !px-5 !text-base"><Eye size={20} /> View Details</Link>
        </div>
      </div>
    </motion.article>
  );
}