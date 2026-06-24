"use client";

import { useEffect, useState } from "react";
import Link from "next/link";


import { getDrivers, type FastF1Driver } from "@/lib/fastf1";
import { teams } from "@/lib/f1Data";

const CURRENT_YEAR = new Date().getFullYear();

export default function DriversView() {
	const [drivers, setDrivers] = useState<FastF1Driver[]>([]);
	const [loading, setLoading] = useState(true);
	const [year, setYear] = useState(CURRENT_YEAR);

	useEffect(() => {
		setLoading(true);
		getDrivers(year)
			.then((data) => {
				setDrivers(data);
				setLoading(false);
			})
			.catch(() => {
				setDrivers([]);
				setLoading(false);
			});
	}, [year]);

	return (
		<div className="p-4">
			<div className="mb-4 flex items-center justify-between">
				<h2 className="text-lg font-semibold text-white">Drivers</h2>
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
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
					{Array.from({ length: 20 }).map((_, i) => (
						<div key={i} className="h-24 animate-pulse rounded-xl bg-zinc-800/60" />
					))}
				</div>
			) : (
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
					{drivers.map((driver) => {
						const team = teams.find(
							(t) => driver.teamName.toLowerCase().includes(t.name.toLowerCase().split(" ")[0].toLowerCase()),
						);
						const teamColor = team?.color || "#3f3f46";
						const teamName = team?.name || driver.teamName;

						return (
							<Link key={driver.number} href={`/dashboard/drivers/${driver.number}`} className="block">
								<div className="group relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 transition-all duration-200 hover:border-zinc-600 hover:bg-zinc-900">
									<div className="absolute top-0 left-0 h-1 w-full" style={{ backgroundColor: teamColor }} />
									<div className="mt-1 flex items-start justify-between">
										<div>
											<p className="text-2xl font-bold text-white">{driver.tla}</p>
											<p className="text-sm text-zinc-400">
												{driver.firstName} {driver.lastName}
											</p>
										</div>
										<div className="flex flex-col items-end gap-1">
											<span className="text-xs font-bold uppercase" style={{ color: teamColor }}>
												{teamName}
											</span>
											<span className="font-mono text-2xl font-black text-zinc-700">
												{driver.number}
											</span>
										</div>
									</div>
									<div className="mt-3 flex items-center gap-2">
										<span className="text-xs text-zinc-500">
											{driver.seasonPoints} pts
										</span>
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
