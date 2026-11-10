"use client";

import Image from "next/image";
import logo from "../assets/logo.webp";

export default function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="relative flex items-center justify-center">
        <div className="absolute h-20 w-20 rounded-full border-4 border-gray-200 border-t-gray-900 animate-spin" />
        <Image src={logo} alt="Logo" height={48} priority />
      </div>
    </div>
  );
}
