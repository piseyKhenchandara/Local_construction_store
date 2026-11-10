import { ReactNode } from "react";

export async function generateStaticParams() {
  return [];
}

export default function CategoryLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
