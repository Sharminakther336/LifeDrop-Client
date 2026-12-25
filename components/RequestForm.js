"use client";
// Create / edit donation request form (no status field — server sets "pending").
import { useState } from "react";
import { BLOOD_GROUPS, DISTRICTS, getUpazilas } from "@/data/locations";
import { pick } from "@/lib/utils";

export default function RequestForm({ user, initial = {}, submitLabel, onSubmit, busy }) {
  const [form, setForm] = useState({
    recipientName: pick(initial, "recipientName", "name"),
    district: pick(initial, "recipientDistrict", "district"), upazila: pick(initial, "recipientUpazila", "upazila"),
    hospitalName: pick(initial, "hospitalName", "hospital"),
    fullAddress: pick(initial, "fullAddress", "address"),
    bloodGroup: pick(initial, "bloodGroup"),
    donationDate: String(pick(initial, "donationDate", "date")).slice(0, 10),
    donationTime: pick(initial, "donationTime", "time"),
    requestMessage: pick(initial, "requestMessage", "message"),
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v, ...(k === "district" ? { upazila: "" } : {}) }));
  function submit(e) {
    e.preventDefault();
    // The Express API expects recipientDistrict / recipientUpazila.
    onSubmit({
      recipientName: form.recipientName,
      recipientDistrict: form.district,
      recipientUpazila: form.upazila,
      hospitalName: form.hospitalName,
      fullAddress: form.fullAddress,
      bloodGroup: form.bloodGroup,
      donationDate: form.donationDate,
      donationTime: form.donationTime,
      requestMessage: form.requestMessage,
    });
  }
  return (
    <form onSubmit={submit} className="life-card grid gap-4 p-6 sm:grid-cols-2 sm:p-7">
      <div><label className="life-label" htmlFor="requesterName">Requester name</label><input id="requesterName" readOnly className="life-input" value={user?.name || ""} /></div>
      <div><label className="life-label" htmlFor="requesterEmail">Requester email</label><input id="requesterEmail" readOnly className="life-input" value={user?.email || ""} /></div>
      <div><label className="life-label" htmlFor="recipientName">Recipient (patient) name *</label><input id="recipientName" required className="life-input" value={form.recipientName} onChange={(e) => set("recipientName", e.target.value)} /></div>
      <div><label className="life-label" htmlFor="bloodGroup">Blood group *</label>
        <select id="bloodGroup" required className="life-input" value={form.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)}><option value="">Select group</option>{BLOOD_GROUPS.map((g) => <option key={g}>{g}</option>)}</select></div>
      <div><label className="life-label" htmlFor="district">District *</label>
        <select id="district" required className="life-input" value={form.district} onChange={(e) => set("district", e.target.value)}><option value="">Select district</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</select></div>
      <div><label className="life-label" htmlFor="upazila">Upazila *</label>
        <select id="upazila" required disabled={!form.district} className="life-input" value={form.upazila} onChange={(e) => set("upazila", e.target.value)}><option value="">Select upazila</option>{getUpazilas(form.district).map((u) => <option key={u}>{u}</option>)}</select></div>
      <div><label className="life-label" htmlFor="hospitalName">Hospital name *</label><input id="hospitalName" required className="life-input" value={form.hospitalName} onChange={(e) => set("hospitalName", e.target.value)} /></div>
      <div><label className="life-label" htmlFor="fullAddress">Full address *</label><input id="fullAddress" required className="life-input" placeholder="Ward / road / area" value={form.fullAddress} onChange={(e) => set("fullAddress", e.target.value)} /></div>
      <div><label className="life-label" htmlFor="donationDate">Donation date *</label><input id="donationDate" type="date" required className="life-input" value={form.donationDate} onChange={(e) => set("donationDate", e.target.value)} /></div>
      <div><label className="life-label" htmlFor="donationTime">Donation time *</label><input id="donationTime" type="time" required className="life-input" value={form.donationTime} onChange={(e) => set("donationTime", e.target.value)} /></div>
      <div className="sm:col-span-2"><label className="life-label" htmlFor="requestMessage">Request message *</label>
        <textarea id="requestMessage" required rows={4} className="life-input" placeholder="Why is blood needed? Any details for the donor…" value={form.requestMessage} onChange={(e) => set("requestMessage", e.target.value)} /></div>
      <button disabled={busy} className="btn-life w-full !py-3 sm:col-span-2">{busy ? "Saving…" : submitLabel}</button>
    </form>
  );
}
