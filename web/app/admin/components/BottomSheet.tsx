"use client";

type Props = {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
};

export default function BottomSheet({ title, onClose, children }: Props) {
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl bg-white shadow-2xl animate-slide-up">
        <div className="flex justify-center pt-3 pb-1">
          <div className="h-1 w-10 rounded-full bg-gray-300" />
        </div>
        <div className="px-5 pb-2 pt-1">
          <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        </div>
        <div className="overflow-y-auto max-h-[80vh] px-5 pb-8">
          {children}
        </div>
      </div>
    </>
  );
}
