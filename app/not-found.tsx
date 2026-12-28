import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col justify-between bg-ink p-edge text-white">
      <h1 className="text-title">This page is not here yet.</h1>
      <Link href="/" className="link w-fit">
        Back to the looks
      </Link>
    </main>
  );
}
