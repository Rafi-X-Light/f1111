'use client';

import { type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';

import { useDataEngine } from '@/hooks/useDataEngine';
import { useWakeLock } from '@/hooks/useWakeLock';
import { useStores } from '@/hooks/useStores';
import { useSocket } from '@/hooks/useSocket';

import { useSettingsStore } from '@/stores/useSettingsStore';
import { useSidebarStore } from '@/stores/useSidebarStore';
import { useDataStore } from '@/stores/useDataStore';

import Sidebar from '@/components/Sidebar';
import SidenavButton from '@/components/SidenavButton';
import SessionInfo from '@/components/SessionInfo';
import WeatherInfo from '@/components/WeatherInfo';
import TrackInfo from '@/components/TrackInfo';
import DelayInput from '@/components/DelayInput';
import DelayTimer from '@/components/DelayTimer';
import ConnectionStatus from '@/components/ConnectionStatus';
import ViewSelector from '@/components/dashboard/ViewSelector';

type Props = { children: ReactNode };

export default function DashboardLayout({ children }: Props) {
	const stores = useStores();
	const { handleInitial, handleUpdate, maxDelay } = useDataEngine(stores);
	const { connected } = useSocket({ handleInitial, handleUpdate });

	const delay = useSettingsStore((state) => state.delay);
	const syncing = delay > maxDelay;

	useWakeLock();

	const ended = useDataStore(({ state }) => state?.SessionStatus?.Status === 'Ends');

	return (
		<div className="flex h-screen w-full md:pt-2 md:pr-2 md:pb-2">
			<Sidebar key="sidebar" connected={connected} />

			<motion.div layout="size" className="flex h-full w-full flex-1 flex-col md:gap-2">
				<DesktopStaticBar show={!syncing || ended} />
				<MobileStaticBar show={!syncing || ended} connected={connected} />

				<div className={!syncing || ended ? 'no-scrollbar w-full flex-1 overflow-auto md:rounded-lg' : 'hidden'}>
					<MobileDynamicBar />
					{children}
				</div>

				<div
					className={
						syncing && !ended
							? 'flex h-full flex-1 flex-col items-center justify-center gap-3 border-zinc-800 md:rounded-lg md:border'
							: 'hidden'
					}
				>
					<div className="text-center">
						<h1 className="text-4xl font-bold">Syncing</h1>
						<p className="mt-2 text-zinc-400">
							Wait {delay - maxDelay}s or reduce your delay.
						</p>
					</div>
				</div>
			</motion.div>
		</div>
	);
}

function MobileDynamicBar() {
	return (
		<div className="flex flex-col divide-y divide-zinc-800/60 border-b border-zinc-800/60 md:hidden">
			<div className="px-3 py-2">
				<SessionInfo />
			</div>
			<div className="px-3 py-2">
				<WeatherInfo />
			</div>
		</div>
	);
}

function MobileStaticBar({ show, connected }: { show: boolean; connected: boolean }) {
	const open = useSidebarStore((state) => state.open);

	return (
		<div className="flex w-full flex-col border-b border-zinc-800/60 md:hidden">
			<div className="flex items-center justify-between gap-2 px-3 py-2">
				<div className="flex items-center gap-2">
					<SidenavButton key="mobile" onClick={() => open()} />
					<span className="text-sm font-bold tracking-tight text-white">
						F1 <span className="text-red-500">Tele</span>
					</span>
					<DelayInput saveDelay={500} />
					<DelayTimer />
					<ConnectionStatus connected={connected} />
				</div>
				{show && <TrackInfo />}
			</div>
			<div className="flex justify-center px-3 pb-2">
				<ViewSelector />
			</div>
		</div>
	);
}

function DesktopStaticBar({ show }: { show: boolean }) {
	const pinned = useSidebarStore((state) => state.pinned);
	const pin = useSidebarStore((state) => state.pin);

	return (
		<div className="hidden w-full flex-row justify-between overflow-hidden rounded-lg border border-zinc-800/60 bg-zinc-950/40 px-3 py-2 md:flex">
			<div className="flex items-center gap-2">
				<AnimatePresence>
					{!pinned && <SidenavButton key="desktop" className="shrink-0" onClick={() => pin()} />}
					<motion.div key="session-info" layout="position">
						<SessionInfo />
					</motion.div>
				</AnimatePresence>
			</div>
			<div className="flex items-center">
				<ViewSelector />
			</div>
			<div className="flex items-center gap-2">
				<div className="hidden md:items-center lg:flex">{show && <WeatherInfo />}</div>
				{show && <TrackInfo />}
			</div>
		</div>
	);
}
