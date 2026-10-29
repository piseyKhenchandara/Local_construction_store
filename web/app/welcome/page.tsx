import Link from "next/link";

export default function WelcomePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="text-center space-y-6">
        <h1 className="text-3xl font-bold">LocalCon</h1>
        <p className="text-gray-500">សូមជ្រើសរើសរបៀបបន្ត</p>
        <div className="flex flex-col gap-3 w-64 mx-auto">
          <Link
            href="/"
            className="rounded-lg border border-gray-300 py-3 text-sm font-medium hover:bg-gray-50 text-center"
          >
            មើលផលិតផល
          </Link>
          <Link
            href="/login"
            className="rounded-lg bg-gray-900 text-white py-3 text-sm font-medium hover:bg-gray-800 text-center"
          >
            ចូលប្រើប្រាស់ Admin
          </Link>
        </div>
      </div>
    </div>
  );
}
