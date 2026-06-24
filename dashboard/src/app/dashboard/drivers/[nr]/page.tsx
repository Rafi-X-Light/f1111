"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import clsx from "clsx";

import { getDriverDetail, type FastF1DriverDetail } from "@/lib/fastf1";
import { teams } from "@/lib/f1Data";

const CURRENT_YEAR = new Date().getFullYear();

export default function DriverDetailPage() {
	const params = useParams<{ nr: string }>();
	const [driver, setDriver] = useState<FastF1DriverDetail | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [year, setYear] = useState(CURRENT_YEAR);

	useEffect(() => {
		setLoading(true);
		setError(null);
		getDriverDetail(year, params.nr)
			.then((data) => {
				setDriver(data);
				setLoading(false);
			})
			.catch((err) => {
				setError("Failed to load driver details.");
				setDriver(null);
				setLoading(false);
			});
	}, [year, params.nr]);

	if (loading) {
		return (
			<div className="p-4">
				<div className="mb-6 h-32 animate-pulse rounded-2xl bg-zinc-800/60" />
				<div className="h-96 animate-pulse rounded-xl bg-zinc-800/60" />
			</div>
		);
	}

	if (!driver) {
		return (
			<div className="flex h-full items-center justify-center">
				<p className="text-zinc-500">{error ?? "Driver not found"}</p>
			</div>
		);
	}

	const team = teams.find(
		(t) => driver.teamName.toLowerCase().includes(t.name.toLowerCase().split(" ")[0].toLowerCase()),
	);
	const teamColor = team?.color || "#3f3f46";

	return (
		<div className="p-4">
			<div className="mb-4 flex items-center justify-between">
				<Link href="/dashboard" className="text-sm text-zinc-500 hover:text-white transition-colors">
					&larr; Back to Dashboard
				</Link>
				<select
					value={year}
					onChange={(e) => setYear(parseInt(e.target.value))}
					className="rounded-lg bg-zinc-800 px-3 py-1 text-sm text-zinc-300"
				>
					{[CURRENT_YEAR, CURRENT_YEAR - 1, CURRENT_YEAR - 2].map((y) => (
						<option key={y} value={y}>{y}</option>
					))}
				</select>
			</div>

			<div className="mb-6 flex items-start gap-6">
				<div
					className="flex h-20 w-20 items-center justify-center rounded-2xl"
					style={{ backgroundColor: teamColor + "20" }}
				>
					<span className="text-4xl font-black" style={{ color: teamColor }}>
						{driver.tla}
					</span>
				</div>
				<div className="flex-1">
					<div className="flex items-center gap-3">
						<h1 className="text-3xl font-bold text-white">{driver.driverName || driver.tla || `#${driver.number}`}</h1>
						<span className="font-mono text-lg text-zinc-600">#{driver.number}</span>
					</div>
					<p className="mt-1 text-lg" style={{ color: teamColor }}>
						{driver.teamName}
					</p>
					<div className="mt-3 flex gap-6">
						<div className="text-center">
							<p className="text-2xl font-bold text-white">{driver.seasonPosition}</p>
							<p className="text-xs text-zinc-500">Position</p>
						</div>
						<div className="text-center">
							<p className="text-2xl font-bold text-white">{driver.seasonPoints}</p>
							<p className="text-xs text-zinc-500">Points</p>
						</div>
						<div className="text-center">
							<p className="text-2xl font-bold text-white">{driver.wins}</p>
							<p className="text-xs text-zinc-500">Wins</p>
						</div>
						<div className="text-center">
							<p className="text-2xl font-bold text-white">{driver.podiums}</p>
							<p className="text-xs text-zinc-500">Podiums</p>
						</div>
					</div>
				</div>
			</div>

			<h2 className="mb-3 text-lg font-semibold text-white">{year} Race Results</h2>
			<div className="overflow-x-auto rounded-xl border border-zinc-800">
				<table className="w-full text-left text-sm">
					<thead>
						<tr className="border-b border-zinc-800 text-xs uppercase tracking-widest text-zinc-500">
							<th className="px-4 py-3 font-semibold">Round</th>
							<th className="px-4 py-3 font-semibold">Grand Prix</th>
							<th className="px-4 py-3 font-semibold">Date</th>
							<th className="px-4 py-3 font-semibold">Grid</th>
							<th className="px-4 py-3 font-semibold">Position</th>
							<th className="px-4 py-3 font-semibold">Points</th>
							<th className="px-4 py-3 font-semibold">Status</th>
						</tr>
					</thead>
					<tbody>
						{driver.results.length === 0 ? (
							<tr>
								<td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
									No race data available for {year}
								</td>
							</tr>
						) : (
							driver.results.map((race, idx) => (
								<tr key={idx} className="border-b border-zinc-800/50 last:border-0 hover:bg-zinc-800/20">
									<td className="px-4 py-3 text-zinc-500">{race.round}</td>
									<td className="px-4 py-3 font-medium text-white">{race.grandPrix}</td>
									<td className="px-4 py-3 text-zinc-400">{race.date}</td>
									<td className="px-4 py-3 text-zinc-400">{race.grid || "-"}</td>
									<td className="px-4 py-3">
										<span
											className={clsx(
												"font-mono font-bold",
												race.position === 1 && "text-purple-400",
												race.position > 1 && race.position <= 3 && "text-emerald-400",
												(race.position > 3 || !race.position) && "text-zinc-300",
											)}
										>
											{race.position ? `P${race.position}` : "DNF"}
										</span>
									</td>
									<td className="px-4 py-3 font-mono font-bold text-white">{race.points}</td>
									<td className="px-4 py-3">
										<span
											className={clsx(
												"rounded-full px-2 py-0.5 text-xs font-medium",
												race.status === "DNF"
													? "bg-red-900/30 text-red-400"
													: "bg-emerald-900/30 text-emerald-400",
											)}
										>
											{race.status}
										</span>
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>
		</div>
	);
}
