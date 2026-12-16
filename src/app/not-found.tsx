import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap flex min-h-screen flex-col items-start justify-center gap-6 py-24">
      <p className="eyebrow">Error 404</p>
      <h1 className="text-[clamp(3rem,9vw,7rem)] leading-[0.96] font-semibold tracking-[-0.06em]">
        This page is <span className="mark">not here</span>.
      </h1>
      <p className="max-w-md text-lg text-muted-foreground">
        The address may have changed, or the project may have been renamed.
      </p>
      <Link href="/" className="btn btn-primary">
        Back to the home page
      </Link>
    </main>
  );
}
