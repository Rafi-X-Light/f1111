"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import Link from "next/link";
import clsx from "clsx";

import { useSidebarStore } from "@/stores/useSidebarStore";
import { useSettingsStore } from "@/stores/useSettingsStore";

import ConnectionStatus from "@/components/ConnectionStatus";
import DelayInput from "@/components/DelayInput";
import SidenavButton from "@/components/SidenavButton";
import DelayTimer from "@/components/DelayTimer";

const liveTimingItems = [
	{ href: "/dashboard", name: "Dashboard" },
	{ href: "/dashboard/track-map", name: "Track Map" },
	{ href: "/dashboard/standings", name: "Standings" },
	{ href: "/dashboard/weather", name: "Weather" },
	{ href: "/dashboard/drivers", name: "Drivers" },
	{ href: "/dashboard/teams", name: "Teams" },
];

type Props = { connected: boolean };

export default function Sidebar({ connected }: Props) {
	const { opened, pinned } = useSidebarStore();
	const close = useSidebarStore((state) => state.close);
	const open = useSidebarStore((state) => state.open);
	const pin = useSidebarStore((state) => state.pin);
	const unpin = useSidebarStore((state) => state.unpin);
	const oledMode = useSettingsStore((state) => state.oledMode);

	useEffect(() => {
		const handleResize = () => {
			if (window.innerWidth < 768) unpin();
		};
		window.addEventListener("resize", handleResize);
		handleResize();
		return () => window.removeEventListener("resize", handleResize, false);
	}, [unpin]);

	return (
		<div>
			<motion.div className="hidden md:block" style={{ width: 216 }} animate={{ width: pinned ? 216 : 8 }} />

			{/* Mobile backdrop */}
			<AnimatePresence>
				{opened && (
					<motion.div
						onTouchEnd={() => close()}
						className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
					/>
				)}
			</AnimatePresence>

			<motion.div
				className="no-scrollbar fixed top-0 bottom-0 left-0 z-40 flex overflow-y-auto"
				onHoverEnd={!pinned ? () => close() : undefined}
				onHoverStart={!pinned ? () => open() : undefined}
				animate={{ left: pinned || opened ? 0 : -216 }}
				transition={{ type: "spring", bounce: 0.1 }}
			>
				<nav
					className={clsx("m-2 flex w-52 flex-col p-2 gap-0.5", {
						"rounded-xl border border-zinc-800/80 shadow-xl shadow-black/40": !pinned,
						"bg-black": oledMode,
						"bg-zinc-950": !oledMode,
					})}
				>
					{/* Header row */}
					<div className="mb-1 flex items-center justify-between gap-2 pb-2 border-b border-zinc-800/70">
						<div className="flex items-center gap-2">
							<DelayInput saveDelay={500} />
							<DelayTimer />
							<ConnectionStatus connected={connected} />
						</div>
						<SidenavButton className="hidden md:flex" onClick={() => (pinned ? unpin() : pin())} />
						<SidenavButton className="md:hidden" onClick={() => close()} />
					</div>

					{/* Brand in sidebar */}
					<div className="px-2 py-1 mb-1">
						<span className="text-sm font-bold tracking-tight text-white">
							F1 <span className="text-red-500">Tele</span>
						</span>
					</div>

					<NavGroup label="Live Timing">
						{liveTimingItems.map((item) => <Item key={item.href} item={item} />)}
					</NavGroup>

					<NavGroup label="General">
						<Item item={{ href: "/dashboard/settings", name: "Settings" }} />
						<Item target="_blank" item={{ href: "/schedule", name: "Schedule" }} />
						<Item target="_blank" item={{ href: "/help", name: "Help" }} />
						<Item target="_blank" item={{ href: "/", name: "Home" }} />
					</NavGroup>

					<NavGroup label="Links">
						<Item
							target="_blank"
							item={{ href: "https://github.com/Rafi-X-Light/F1-telemetry", name: "GitHub" }}
						/>
					</NavGroup>
				</nav>
			</motion.div>
		</div>
	);
}

function NavGroup({ label, children }: { label: string; children: React.ReactNode }) {
	return (
		<div className="mt-3 flex flex-col gap-0.5">
			<p className="px-2 pb-1 text-[10px] font-semibold tracking-widest uppercase text-zinc-600">{label}</p>
			{children}
		</div>
	);
}

type ItemProps = { target?: string; item: { href: string; name: string } };

const Item = ({ target, item }: ItemProps) => {
	const active = usePathname() === item.href;

	return (
		<Link href={item.href} target={target}>
			<div
				className={clsx(
					"rounded-lg px-2 py-1.5 text-sm transition-colors duration-150",
					active
						? "bg-zinc-800 text-white font-medium"
						: "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200",
				)}
			>
				{item.name}
			</div>
		</Link>
	);
};
