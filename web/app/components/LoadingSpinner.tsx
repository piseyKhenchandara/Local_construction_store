"use client";

import Image from "next/image";
import logo from "../assets/logo.png";

export default function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f5f7]">
      <div className="relative flex items-center justify-center">
        {/* Spinning ring */}
        <div className="absolute h-20 w-20 rounded-full border-4 border-gray-200 border-t-gray-900 animate-spin" />
        {/* Static logo */}
        <Image src={logo} alt="Logo" height={48} priority />
      </div>
    </div>
  );
}
