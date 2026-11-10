import { ReactNode } from "react";

export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/category`);
    if (!res.ok) return [{ id: "placeholder" }];
    const data = (await res.json()) as { id: string }[];
    return data.map((c) => ({ id: c.id }));
  } catch {
    return [{ id: "placeholder" }];
  }
}

export default function CategoryLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
