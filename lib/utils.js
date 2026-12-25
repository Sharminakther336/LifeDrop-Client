// Small helpers shared by many pages (kept beginner-readable).

export const getId = (x) => x?._id || x?.id || "";
export const pick = (x, ...keys) => { for (const k of keys) if (x?.[k] !== undefined && x?.[k] !== null && x?.[k] !== "") return x[k]; return ""; };

// API may return data as an array, or data:{items:[...]} — normalise both.
export function extractList(payload) {
  const d = payload?.data ?? payload;
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.items)) return d.items;
  for (const k of ["requests", "users", "funds", "donors", "messages", "results"]) if (Array.isArray(d?.[k])) return d[k];
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
}
export function extractPagination(payload, listLength = 0) {
  const p = payload?.pagination || payload?.data?.pagination || {};
  return { page: p.page || 1, limit: p.limit || 10, total: p.total ?? p.totalItems ?? listLength, totalPages: p.totalPages || Math.max(1, Math.ceil((p.total ?? listLength) / (p.limit || 10))) };
}
export function formatDate(v) {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
export const initials = (name = "?") => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";

// Upload an avatar to ImageBB. Returns the hosted URL.
export async function uploadToImageBB(file) {
  const key = process.env.NEXT_PUBLIC_IMAGEBB_API_KEY;
  if (!key) throw new Error("ImageBB API key is missing. Add NEXT_PUBLIC_IMAGEBB_API_KEY to .env.local, or continue without a photo.");
  const form = new FormData();
  form.append("image", file);
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  const url = data?.data?.display_url || data?.data?.url;
  if (!res.ok || !url) throw new Error(data?.error?.message || "Image upload failed. Please try another photo.");
  return url;
}

// Friendly local chatbot answers (used when the server /chat endpoint is down).
export function localChatReply(raw = "") {
  const m = raw.toLowerCase();
  if (/(donate|donor|rokto dite|blood dite|join)/.test(m)) return "Donor hote chaile Register page e account khulun, blood group + district/upazila din. Tarpor Donation Requests theke pending request e Donate click korun. To donate: register, then open a pending request and press Donate.";
  if (/(search|khuj|find|lagbe|need|dorkar)/.test(m)) return "Blood lagle Search Donors page e blood group, district ar upazila diye search korun. You can also browse pending requests on the Donation Requests page.";
  if (/(fund|donation taka|money|stripe|payment)/.test(m)) return "Funding page theke Stripe test mode e fund dite parben — real taka katbe na. Test card: 4242 4242 4242 4242, any future date & CVC.";
  if (/(eligib|boyos|age|weight|ojon|parbo|can i)/.test(m)) return "Generally donors are 18–65, at least 50kg, and healthy. Eta general info — final decision hospital/doctor niben. Please confirm with the hospital.";
  if (/(request|create|post)/.test(m)) return "Login kore Dashboard → Create Donation Request e recipient, hospital, blood group, date/time diye request post korun.";
  if (/(hello|hi|salam|assalamu)/.test(m)) return "Assalamu alaikum! Ami LifeDrop assistant. Blood khujchen, donor hote chan, naki fund dite chan?";
  return "Bujhlam. Ami donor search, donation request, funding ar eligibility niye help korte pari. Ekta quick chip try korun, ba aro clear kore likhun.";
}
