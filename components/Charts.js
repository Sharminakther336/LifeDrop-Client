"use client";
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";

const COLORS = ["#c8102e", "#8f0a20", "#e35d74", "#0e7c4a", "#b45309", "#1d5fc4", "#f2a0ae", "#5c3a44"];
const toArray = (v) => Array.isArray(v) ? v : v && typeof v === "object" ? Object.entries(v).map(([name, value]) => ({ name, value: Number(value) || 0 })) : [];

export default function Charts({ stats }) {
  const trend = toArray(stats?.chartData || stats?.monthlyData).map((d) => ({ name: d.name || d.date || d.day || d.month || "", requests: Number(d.requests ?? d.count ?? d.value ?? d.total) || 0 }));
  const byStatus = toArray(stats?.requestsByStatus).map((d) => ({ name: d.name || d.status || d._id, value: Number(d.value ?? d.count ?? d.total) || 0 }));
  const byBlood = toArray(stats?.requestsByBloodGroup).map((d) => ({ name: d.name || d.bloodGroup || d._id, value: Number(d.value ?? d.count ?? d.total) || 0 }));
  const panel = "life-card flex h-full min-h-[420px] flex-col p-7 sm:p-9";
  const title = "mb-5 text-[28px] font-extrabold leading-tight";
  const empty = <p className="flex flex-1 items-center justify-center py-12 text-center text-base font-semibold text-slate-500">No chart data yet.</p>;
  return (
    <div className="grid auto-rows-fr gap-7 lg:grid-cols-2">
      <section className={`${panel} lg:col-span-2`}><h3 className={title}>Requests — last 14 days / monthly</h3>
        {trend.length ? <ResponsiveContainer width="100%" height={320}><LineChart data={trend}><CartesianGrid stroke="#f3d9de" /><XAxis dataKey="name" tick={{ fontSize: 15, fontWeight: 600 }} /><YAxis allowDecimals={false} tick={{ fontSize: 15, fontWeight: 600 }} /><Tooltip /><Legend /><Line type="monotone" dataKey="requests" stroke="#c8102e" strokeWidth={3} dot={{ r: 3 }} /></LineChart></ResponsiveContainer> : empty}</section>
      <section className={panel}><h3 className={title}>Requests by status</h3>
        {byStatus.length ? <ResponsiveContainer width="100%" height={320}><PieChart><Pie data={byStatus} dataKey="value" nameKey="name" outerRadius={100} label>{byStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer> : empty}</section>
      <section className={panel}><h3 className={title}>Requests by blood group</h3>
        {byBlood.length ? <ResponsiveContainer width="100%" height={320}><BarChart data={byBlood}><CartesianGrid stroke="#f3d9de" /><XAxis dataKey="name" tick={{ fontSize: 15, fontWeight: 600 }} /><YAxis allowDecimals={false} tick={{ fontSize: 15, fontWeight: 600 }} /><Tooltip /><Bar dataKey="value" name="Requests" radius={[8, 8, 0, 0]}>{byBlood.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Bar></BarChart></ResponsiveContainer> : empty}</section>
    </div>
  );
}