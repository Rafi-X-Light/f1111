import Link from "next/link";
import Button from "@/components/ui/Button";
import ScrollHint from "@/components/ScrollHint";

export default function Home() {
	return (
		<div>
			{/* Hero */}
			<section className="relative flex h-screen w-full flex-col items-center justify-center gap-8 px-6 text-center">
				{/* Subtle red glow */}
				<div
					className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-72 w-72 rounded-full opacity-[0.07] blur-3xl"
					style={{ background: "radial-gradient(circle, #e8002d 0%, transparent 70%)" }}
				/>

				<div className="relative z-10 flex flex-col items-center gap-5">
					<p className="text-xs font-semibold tracking-[0.2em] uppercase text-zinc-600">
						Open-source · Real-time
					</p>

					<h1 className="text-5xl font-bold leading-tight tracking-tight text-white sm:text-6xl">
						F1{" "}
						<span className="text-red-500">Tele</span>
					</h1>

					<p className="max-w-sm text-base text-zinc-400 leading-relaxed">
						Live lap times, sector splits, tire strategy, gaps, and team radios — all in real time.
					</p>
				</div>

				<div className="relative z-10 flex flex-wrap justify-center gap-3">
					<Link href="/dashboard">
						<Button className="rounded-xl! border-2 border-transparent px-6 py-3 font-semibold">
							Open Dashboard
						</Button>
					</Link>
					<Link href="/schedule">
						<Button className="rounded-xl! border-2 border-zinc-700 bg-transparent! px-6 py-3 font-semibold text-zinc-300 hover:border-zinc-500">
							Race Schedule
						</Button>
					</Link>
				</div>

				<ScrollHint />
			</section>

			{/* Info sections */}
			<div className="mx-auto max-w-2xl px-2 pb-32 space-y-16">
				<Section title="What is F1 Tele?">
					F1 Tele is an open-source real-time telemetry and timing dashboard for Formula 1. See live lap times,
					sector splits, tire choices, gaps between drivers, and team radios — all updating as the session
					unfolds.
				</Section>

				<Section title="Why no position data or car metrics?">
					Formula 1 locked positional and car data behind a subscription. Rather than work around it, F1 Tele
					uses mini-sectors for approximate on-track positions. Less precise, but still useful.
				</Section>

				<Section title="Open source">
					F1 Tele is free and open source.{" "}
					<a
						href="https://github.com/Rafi-X-Light/F1-telemetry"
						target="_blank"
						rel="noopener noreferrer"
						className="text-white underline underline-offset-4 hover:text-zinc-300"
					>
						View the source on GitHub
					</a>
					.
				</Section>
			</div>
		</div>
	);
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
	return (
		<section>
			<h2 className="mb-3 text-xl font-semibold text-white">{title}</h2>
			<p className="text-base leading-relaxed text-zinc-400">{children}</p>
		</section>
	);
}
