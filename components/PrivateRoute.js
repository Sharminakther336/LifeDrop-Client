"use client";
// Guard for private pages: wait while the session loads (page reload),
// only redirect to /login when we are sure there is no session.
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { Loading } from "./ui";

export default function PrivateRoute({ children }) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (!isPending && !session) router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`);
  }, [isPending, session, pathname, router]);
  if (isPending) return <Loading text="Checking your session…" />;
  if (!session) return <Loading text="Redirecting to login…" />;
  return children;
}
