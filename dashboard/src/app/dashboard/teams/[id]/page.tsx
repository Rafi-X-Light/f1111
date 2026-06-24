"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import clsx from "clsx";

import { getTeamDetail, getDrivers, type FastF1TeamDetail, type FastF1Driver } from "@/lib/fastf1";
import { teams as teamColors } from "@/lib/f1Data";

const CURRENT_YEAR = new Date().getFullYear();

export default function TeamDetailPage() {
	const params = useParams<{ id: string }>();
	const [team, setTeam] = useState<FastF1TeamDetail | null>(null);
	const [teamDrivers, setTeamDrivers] = useState<FastF1Driver[]>([]);
	const [loading, setLoading] = useState(true);
	const [year, setYear] = useState(CURRENT_YEAR);

	useEffect(() => {
		setLoading(true);
		const teamName = decodeURIComponent(params.id);
		Promise.all([getTeamDetail(year, teamName), getDrivers(year)])
			.then(([teamData, driversData]) => {
				setTeam(teamData);
			setTeamDrivers(
				driversData.filter((d) =>
					teamData.drivers.some((td) =>
						td.toLowerCase() === `${d.firstName} ${d.lastName}`.toLowerCase(),
					),
				),
			);
				setLoading(false);
			})
			.catch(() => {
				setTeam(null);
				setTeamDrivers([]);
				setLoading(false);
			});
	}, [year, params.id]);

	const teamName = decodeURIComponent(params.id);
	const teamColorInfo = teamColors.find(
		(t) => teamName.toLowerCase().includes(t.name.toLowerCase().split(" ")[0].toLowerCase()),
	);
	const color = teamColorInfo?.color || "#3f3f46";

	if (loading) {
		return (
			<div className="p-4">
				<div className="mb-6 h-32 animate-pulse rounded-2xl bg-zinc-800/60" />
				<div className="h-96 animate-pulse rounded-xl bg-zinc-800/60" />
			</div>
		);
	}

	if (!team) {
		return (
			<div className="flex h-full items-center justify-center">
				<p className="text-zinc-500">Team not found</p>
			</div>
		);
	}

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
				<div className="flex h-20 w-20 items-center justify-center rounded-2xl" style={{ backgroundColor: color + "20" }}>
					<span className="text-3xl font-black" style={{ color }}>
						{team.name.split(" ")[0]}
					</span>
				</div>
				<div className="flex-1">
					<h1 className="text-3xl font-bold" style={{ color }}>
						{team.name}
					</h1>
					<div className="mt-3 flex gap-6">
						<div className="text-center">
							<p className="text-2xl font-bold text-white">{team.seasonPosition}</p>
							<p className="text-xs text-zinc-500">Position</p>
						</div>
						<div className="text-center">
							<p className="text-2xl font-bold text-white">{team.seasonPoints}</p>
							<p className="text-xs text-zinc-500">Points</p>
						</div>
						<div className="text-center">
							<p className="text-2xl font-bold text-white">{team.wins}</p>
							<p className="text-xs text-zinc-500">Wins</p>
						</div>
						<div className="text-center">
							<p className="text-2xl font-bold text-white">{team.podiums}</p>
							<p className="text-xs text-zinc-500">Podiums</p>
						</div>
					</div>
				</div>
			</div>

			{teamDrivers.length > 0 && (
				<>
					<h2 className="mb-3 text-lg font-semibold text-white">Drivers</h2>
					<div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
						{teamDrivers.map((driver) => (
							<Link
								key={driver.number}
								href={`/dashboard/drivers/${driver.number}`}
								className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 transition-colors hover:border-zinc-600"
							>
								<div className="flex items-center justify-between">
									<div>
										<p className="text-lg font-bold text-white">
											{driver.firstName} {driver.lastName}
										</p>
										<p className="font-mono text-sm text-zinc-500">#{driver.number}</p>
									</div>
									<span className="text-xl font-black" style={{ color }}>
										{driver.tla}
									</span>
								</div>
							</Link>
						))}
					</div>
				</>
			)}

			<h2 className="mb-3 text-lg font-semibold text-white">{year} Race Results</h2>
			<div className="overflow-x-auto rounded-xl border border-zinc-800">
				<table className="w-full text-left text-sm">
					<thead>
						<tr className="border-b border-zinc-800 text-xs uppercase tracking-widest text-zinc-500">
							<th className="px-4 py-3 font-semibold">Round</th>
							<th className="px-4 py-3 font-semibold">Grand Prix</th>
							<th className="px-4 py-3 font-semibold">Date</th>
							<th className="px-4 py-3 font-semibold">Position</th>
							<th className="px-4 py-3 font-semibold">Points</th>
						</tr>
					</thead>
					<tbody>
						{team.results.length === 0 ? (
							<tr>
								<td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
									No race data available for {year}
								</td>
							</tr>
						) : (
							team.results.map((race, idx) => (
								<tr key={idx} className="border-b border-zinc-800/50 last:border-0 hover:bg-zinc-800/20">
									<td className="px-4 py-3 text-zinc-500">{race.round}</td>
									<td className="px-4 py-3 font-medium text-white">{race.grandPrix}</td>
									<td className="px-4 py-3 text-zinc-400">{race.date}</td>
									<td className="px-4 py-3">
										<span
											className={clsx(
												"font-mono font-bold",
												race.position === 1 && "text-purple-400",
												race.position > 1 && race.position <= 3 && "text-emerald-400",
												race.position > 3 && "text-zinc-300",
											)}
										>
											P{race.position}
										</span>
									</td>
									<td className="px-4 py-3 font-mono font-bold text-white">{race.points}</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>
		</div>
	);
}
