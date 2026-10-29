"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import ProductForm from "../product-form";

export default function NewProductPage() {
  const router = useRouter();

  useEffect(() => {
    if (!localStorage.getItem("token")) router.push("/login");
  }, [router]);

  return <ProductForm />;
}
