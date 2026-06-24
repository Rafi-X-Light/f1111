"use client";

import clsx from "clsx";
import { motion } from "motion/react";

import type { Driver, TimingDataDriver } from "@/types/state.type";

import { useSettingsStore } from "@/stores/useSettingsStore";
import { useDataStore } from "@/stores/useDataStore";

import DriverTag from "./DriverTag";
import DriverDRS from "./DriverDRS";
import DriverGap from "./DriverGap";
import DriverTire from "./DriverTire";
import DriverMiniSectors from "./DriverMiniSectors";
import DriverLapTime from "./DriverLapTime";
import DriverInfo from "./DriverInfo";
import DriverCarMetrics from "./DriverCarMetrics";

type Props = {
	position: number;
	driver: Driver;
	timingDriver: TimingDataDriver;
};

const hasDRS = (drs: number) => drs > 9;
const possibleDRS = (drs: number) => drs === 8;

const inDangerZone = (position: number, sessionPart: number) => {
	switch (sessionPart) {
		case 1: return position > 15;
		case 2: return position > 10;
		case 3: default: return false;
	}
};

export default function Driver({ driver, timingDriver, position }: Props) {
	const sessionPart = useDataStore((state) => state.state?.TimingData?.SessionPart);
	const timingStatsDriver = useDataStore((state) => state.state?.TimingStats?.Lines[driver.RacingNumber]);
	const appTimingDriver = useDataStore((state) => state.state?.TimingAppData?.Lines[driver.RacingNumber]);
	const carData = useDataStore((state) => (state?.carsData ? state.carsData[driver.RacingNumber].Channels : undefined));

	const hasFastest = timingStatsDriver?.PersonalBestLapTime.Position == 1;
	const carMetrics = useSettingsStore((state) => state.carMetrics);
	const favoriteDriver = useSettingsStore((state) => state.favoriteDrivers.includes(driver.RacingNumber));

	const teamColor = driver.TeamColour ? `#${driver.TeamColour}` : "#3f3f46";

	const isOut = timingDriver.KnockedOut || timingDriver.Retired || timingDriver.Stopped;
	const isDanger = sessionPart != undefined && inDangerZone(position, sessionPart);

	return (
		<motion.div
			layout="position"
			className={clsx(
				"driver-row-accent relative select-none rounded-lg border border-transparent pl-3 pr-2 py-2 transition-colors duration-200",
				{
					"opacity-40": isOut,
					"bg-sky-950/40 border-sky-800/30": favoriteDriver,
					"bg-violet-950/40 border-violet-800/30": hasFastest && !favoriteDriver,
					"bg-red-950/30 border-red-900/20": isDanger && !favoriteDriver && !hasFastest,
					"bg-zinc-900/60": !favoriteDriver && !hasFastest && !isDanger,
				},
			)}
			style={{ "--driver-team-color": teamColor } as React.CSSProperties}
		>
			{/* Desktop layout — full grid */}
			<div
				className="hidden sm:grid items-center gap-2"
				style={{
					gridTemplateColumns: carMetrics
						? "5.5rem 3.5rem 5.5rem 4rem 5rem 5.5rem auto 10.5rem"
						: "5.5rem 3.5rem 5.5rem 4rem 5rem 5.5rem auto",
				}}
			>
				<DriverTag className="min-w-full!" short={driver.Tla} teamColor={driver.TeamColour} position={position} />
				<DriverDRS
					on={carData ? hasDRS(carData[45]) : false}
					possible={carData ? possibleDRS(carData[45]) : false}
					inPit={timingDriver.InPit}
					pitOut={timingDriver.PitOut}
				/>
				<DriverTire stints={appTimingDriver?.Stints} />
				<DriverInfo timingDriver={timingDriver} gridPos={appTimingDriver ? parseInt(appTimingDriver.GridPos) : 0} />
				<DriverGap timingDriver={timingDriver} sessionPart={sessionPart} />
				<DriverLapTime last={timingDriver.LastLapTime} best={timingDriver.BestLapTime} hasFastest={hasFastest} />
				<DriverMiniSectors sectors={timingDriver.Sectors} bestSectors={timingStatsDriver?.BestSectors} />
				{carMetrics && carData && <DriverCarMetrics carData={carData} />}
			</div>

			{/* Mobile layout — compact two-row card */}
			<div className="flex sm:hidden flex-col gap-1.5">
				{/* Row 1: tag + tire + gap + lap time */}
				<div className="flex items-center gap-2">
					<DriverTag short={driver.Tla} teamColor={driver.TeamColour} position={position} />
					<div className="flex-1 min-w-0 flex items-center gap-2 overflow-hidden">
						<DriverTire stints={appTimingDriver?.Stints} />
						<div className="flex-1" />
						<DriverGap timingDriver={timingDriver} sessionPart={sessionPart} />
						<DriverLapTime last={timingDriver.LastLapTime} best={timingDriver.BestLapTime} hasFastest={hasFastest} />
					</div>
					<DriverDRS
						on={carData ? hasDRS(carData[45]) : false}
						possible={carData ? possibleDRS(carData[45]) : false}
						inPit={timingDriver.InPit}
						pitOut={timingDriver.PitOut}
					/>
				</div>

				{/* Row 2: mini sectors + info */}
				<div className="flex items-center gap-2">
					<div className="flex-1 overflow-x-auto no-scrollbar">
						<DriverMiniSectors sectors={timingDriver.Sectors} bestSectors={timingStatsDriver?.BestSectors} />
					</div>
					<DriverInfo timingDriver={timingDriver} gridPos={appTimingDriver ? parseInt(appTimingDriver.GridPos) : 0} />
				</div>
			</div>
		</motion.div>
	);
}
