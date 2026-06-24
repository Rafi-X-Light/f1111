import { AnimatePresence, LayoutGroup } from "motion/react";
import clsx from "clsx";

import { useSettingsStore } from "@/stores/useSettingsStore";
import { useDataStore } from "@/stores/useDataStore";
import { sortPos } from "@/lib/sorting";
import Driver from "@/components/driver/Driver";

export default function LeaderBoard() {
	const drivers = useDataStore(({ state }) => state?.DriverList);
	const driversTiming = useDataStore(({ state }) => state?.TimingData);
	const showTableHeader = useSettingsStore((state) => state.tableHeaders);

	return (
		<div className="flex w-fit flex-col gap-1">
			{showTableHeader && <TableHeaders />}

			{(!drivers || !driversTiming) &&
				new Array(20).fill("").map((_, i) => <SkeletonDriver key={`driver.loading.${i}`} />)}

			<LayoutGroup key="drivers">
				{drivers && driversTiming && (
					<AnimatePresence>
						{Object.values(driversTiming.Lines)
							.sort(sortPos)
							.map((timingDriver, index) => (
								<Driver
									key={`leaderBoard.driver.${timingDriver.RacingNumber}`}
									position={index + 1}
									driver={drivers[timingDriver.RacingNumber]}
									timingDriver={timingDriver}
								/>
							))}
					</AnimatePresence>
				)}
			</LayoutGroup>
		</div>
	);
}

const TableHeaders = () => {
	const carMetrics = useSettingsStore((state) => state.carMetrics);

	return (
		<div
			className="hidden sm:grid items-center gap-2 px-3 py-1.5 text-[10px] font-semibold tracking-widest uppercase text-zinc-600"
			style={{
				gridTemplateColumns: carMetrics
					? "5.5rem 3.5rem 5.5rem 4rem 5rem 5.5rem auto 10.5rem"
					: "5.5rem 3.5rem 5.5rem 4rem 5rem 5.5rem auto",
			}}
		>
			<p>Position</p>
			<p>DRS</p>
			<p>Tire</p>
			<p>Info</p>
			<p>Gap</p>
			<p>Lap Time</p>
			<p>Sectors</p>
			{carMetrics && <p>Car Metrics</p>}
		</div>
	);
};

const SkeletonDriver = () => {
	const carMetrics = useSettingsStore((state) => state.carMetrics);
	const pulse = "h-7 animate-pulse rounded-md bg-zinc-800/80";

	return (
		<>
			{/* Desktop skeleton */}
			<div
				className="hidden sm:grid items-center gap-2 rounded-lg bg-zinc-900/60 px-3 py-2"
				style={{
					gridTemplateColumns: carMetrics
						? "5.5rem 3.5rem 5.5rem 4rem 5rem 5.5rem auto 10.5rem"
						: "5.5rem 3.5rem 5.5rem 4rem 5rem 5.5rem auto",
				}}
			>
				<div className={pulse} />
				<div className={pulse} />
				<div className="flex w-full gap-2">
					<div className={clsx(pulse, "w-8")} />
					<div className="flex flex-1 flex-col gap-1">
						<div className={clsx(pulse, "h-4!")} />
						<div className={clsx(pulse, "h-3! w-2/3")} />
					</div>
				</div>
				{new Array(2).fill(null).map((_, i) => (
					<div key={i} className="flex w-full flex-col gap-1">
						<div className={clsx(pulse, "h-4!")} />
						<div className={clsx(pulse, "h-3! w-2/3")} />
					</div>
				))}
				<div className="flex w-full flex-col gap-1">
					<div className={clsx(pulse, "h-3! w-4/5")} />
					<div className={clsx(pulse, "h-4!")} />
				</div>
				<div className="flex w-full gap-1">
					{new Array(3).fill(null).map((_, i) => (
						<div key={i} className="flex w-full flex-col gap-1">
							<div className={clsx(pulse, "h-4!")} />
							<div className={clsx(pulse, "h-3! w-2/3")} />
						</div>
					))}
				</div>
			</div>

			{/* Mobile skeleton */}
			<div className="flex sm:hidden flex-col gap-1.5 rounded-lg bg-zinc-900/60 px-3 py-2">
				<div className="flex gap-2">
					<div className={clsx(pulse, "w-20")} />
					<div className={clsx(pulse, "flex-1")} />
				</div>
				<div className={clsx(pulse, "h-4! w-3/4")} />
			</div>
		</>
	);
};
