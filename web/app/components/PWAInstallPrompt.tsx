"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import logo from "../assets/logo.webp";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function PWAInstallPrompt() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setPrompt(e as BeforeInstallPromptEvent);
      setShow(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (!show || !prompt) return null;

  async function handleInstall() {
    if (!prompt) return;
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === "accepted" || outcome === "dismissed") {
      setShow(false);
      setPrompt(null);
    }
  }

  return (
    <div className="fixed bottom-24 left-0 right-0 z-50 flex justify-center px-4">
      <div className="w-full max-w-sm rounded-3xl bg-white shadow-2xl border border-gray-100 p-4 flex items-center gap-3 animate-slide-up">
        <Image src={logo} alt="Chae-Neng" height={48} className="shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-gray-900">ដំឡើងកម្មវិធី</p>
          <p className="text-xs text-gray-500">Chae-Neng Construction Store</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => setShow(false)}
            className="px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-100 rounded-xl transition"
          >
            ក្រោយ
          </button>
          <button
            onClick={handleInstall}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-gray-900 hover:bg-gray-700 rounded-xl transition"
          >
            ដំឡើង
          </button>
        </div>
      </div>
    </div>
  );
}
