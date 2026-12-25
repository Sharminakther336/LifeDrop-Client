import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-md pt-20 text-center">
      <p className="text-6xl font-extrabold text-crimson">404</p>
      <h1 className="mt-3 text-2xl font-extrabold">Page not found</h1>
      <p className="mt-2 text-slate-600">This page may have moved. Let us take you back home.</p>
      <Link href="/" className="btn-life mt-6">Go to home</Link>
    </div>
  );
}
