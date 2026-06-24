"use client";

import { motion } from "motion/react";
import clsx from "clsx";

import type { DashboardView } from "@/stores/useViewStore";
import { useViewStore } from "@/stores/useViewStore";

const views: { id: DashboardView; label: string }[] = [
	{ id: "live", label: "Live" },
	{ id: "drivers", label: "Drivers" },
	{ id: "teams", label: "Teams" },
];

type Props = {
	className?: string;
};

export default function ViewSelector({ className }: Props) {
	const view = useViewStore((s) => s.view);
	const setView = useViewStore((s) => s.setView);

	return (
		<div className={clsx("flex gap-1 rounded-lg bg-zinc-900 p-1", className)}>
			{views.map((v) => (
				<button
					key={v.id}
					onClick={() => setView(v.id)}
					className={clsx(
						"relative rounded-md px-3 py-1 text-sm font-medium transition-colors duration-150",
						view === v.id ? "text-white" : "text-zinc-500 hover:text-zinc-300",
					)}
				>
					{view === v.id && (
						<motion.div
							layoutId="view-selector-active"
							className="absolute inset-0 rounded-md bg-zinc-700"
							transition={{ type: "spring", bounce: 0.2, duration: 0.3 }}
						/>
					)}
					<span className="relative z-10">{v.label}</span>
				</button>
			))}
		</div>
	);
}
