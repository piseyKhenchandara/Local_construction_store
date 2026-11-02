import { ReactNode } from "react";

export async function generateStaticParams() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/product`, { cache: "no-store" });
    const products = await res.json();
    return (products as { id: string }[]).map((p) => ({ id: p.id }));
  } catch {
    return [];
  }
}

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
