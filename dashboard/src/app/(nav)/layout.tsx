import { type ReactNode } from "react";
import Link from "next/link";

import Footer from "@/components/Footer";

type Props = { children: ReactNode };

export default function Layout({ children }: Props) {
	return (
		<>
			<nav className="sticky top-0 left-0 z-10 flex h-12 w-full items-center justify-between gap-4 border-b border-zinc-800/80 bg-zinc-950/80 px-4 backdrop-blur-lg">
				<div className="flex items-center gap-1">
					{/* Logo / brand */}
					<Link
						href="/"
						className="mr-3 text-sm font-bold tracking-tight text-white hover:text-zinc-300 transition-colors"
					>
						F1 <span className="text-red-500">Tele</span>
					</Link>

					<NavLink href="/dashboard">Dashboard</NavLink>
					<NavLink href="/schedule">Schedule</NavLink>
					<NavLink href="/help">Help</NavLink>
				</div>

				<div className="flex items-center gap-3 text-sm text-zinc-400">
					<a
						href="https://github.com/Rafi-X-Light/F1-telemetry"
						target="_blank"
						rel="noopener noreferrer"
						className="hidden sm:flex items-center gap-1.5 hover:text-white transition-colors"
					>
						<GithubIcon />
						<span>GitHub</span>
					</a>
				</div>
			</nav>

			<main className="container mx-auto max-w-(--breakpoint-lg) px-4">
				{children}
				<Footer />
			</main>
		</>
	);
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
	return (
		<Link
			href={href}
			className="rounded-md px-3 py-1.5 text-sm text-zinc-400 hover:bg-zinc-800/60 hover:text-white transition-colors duration-150"
		>
			{children}
		</Link>
	);
}

function GithubIcon() {
	return (
		<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
			<path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
		</svg>
	);
}
