"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { getTeams, getDrivers, type FastF1Team, type FastF1Driver } from "@/lib/fastf1";
import { teams as teamColors } from "@/lib/f1Data";

const CURRENT_YEAR = new Date().getFullYear();

export default function TeamsView() {
	const [teams, setTeams] = useState<FastF1Team[]>([]);
	const [allDrivers, setAllDrivers] = useState<FastF1Driver[]>([]);
	const [loading, setLoading] = useState(true);
	const [year, setYear] = useState(CURRENT_YEAR);

	useEffect(() => {
		setLoading(true);
		Promise.all([getTeams(year), getDrivers(year)])
			.then(([teamsData, driversData]) => {
				setTeams(teamsData);
				setAllDrivers(driversData);
				setLoading(false);
			})
			.catch(() => {
				setTeams([]);
				setAllDrivers([]);
				setLoading(false);
			});
	}, [year]);

	const getTeamColor = (teamName: string) => {
		const match = teamColors.find(
			(t) => teamName.toLowerCase().includes(t.name.toLowerCase().split(" ")[0].toLowerCase()),
		);
		return match?.color || "#3f3f46";
	};

	const getTeamDrivers = (teamName: string) => {
		return allDrivers.filter((d) =>
			d.teamName.toLowerCase().includes(teamName.toLowerCase().split(" ")[0].toLowerCase()),
		);
	};

	return (
		<div className="p-4">
			<div className="mb-4 flex items-center justify-between">
				<h2 className="text-lg font-semibold text-white">Teams</h2>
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

			{loading ? (
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{Array.from({ length: 10 }).map((_, i) => (
						<div key={i} className="h-40 animate-pulse rounded-xl bg-zinc-800/60" />
					))}
				</div>
			) : (
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{teams.map((team) => {
						const color = getTeamColor(team.name);
						const teamDrivers = getTeamDrivers(team.name);
						return (
							<Link key={team.name} href={`/dashboard/teams/${encodeURIComponent(team.name)}`} className="block">
								<div className="group relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 transition-all duration-200 hover:border-zinc-600 hover:bg-zinc-900">
									<div className="absolute top-0 left-0 h-1 w-full" style={{ backgroundColor: color }} />
									<div className="mt-2 flex items-center justify-between">
										<h3 className="text-lg font-bold text-white" style={{ color }}>
											{team.name}
										</h3>
										<div className="text-right">
											<span className="text-xs text-zinc-500">P{team.position}</span>
											<p className="text-sm font-bold text-white">{team.totalPoints} pts</p>
										</div>
									</div>
									<div className="mt-4 space-y-2">
										{teamDrivers.map((driver) => (
											<div
												key={driver.number}
												className="flex items-center justify-between rounded-lg bg-zinc-800/40 px-3 py-2"
											>
												<div className="flex items-center gap-3">
													<span className="font-mono text-sm font-bold text-zinc-500">
														#{driver.number}
													</span>
													<span className="text-sm text-zinc-300">
														{driver.firstName} {driver.lastName}
													</span>
												</div>
												<span className="font-mono text-xs font-bold text-zinc-600">
													{driver.tla}
												</span>
											</div>
										))}
									</div>
								</div>
							</Link>
						);
					})}
				</div>
			)}
		</div>
	);
}
