import { create } from "zustand";

export type DashboardView = "live" | "drivers" | "teams";

type ViewStore = {
	view: DashboardView;
	setView: (view: DashboardView) => void;
};

export const useViewStore = create<ViewStore>((set) => ({
	view: "drivers",
	setView: (view: DashboardView) => set({ view }),
}));
