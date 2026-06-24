import type { Metadata } from "next";

const title = "F1 Tele | Formula 1 Live Timing";
const description =
	"Real-time Formula 1 telemetry and timing. Live leaderboards, lap times, sector splits, tire strategy, gaps, and team radios.";

const url = "https://f1tele.com";

export const metadata: Metadata = {
	generator: "Next.js",
	applicationName: "F1 Tele",
	title,
	description,
	icons: `${url}/favicon.png`,
	openGraph: {
		title,
		description,
		url,
		type: "website",
		siteName: "F1 Tele",
		images: [
			{
				alt: "F1 Tele — Real-time Formula 1 Dashboard",
				url: `${url}/og-image.png`,
				width: 1200,
				height: 630,
			},
		],
	},
	twitter: {
		title,
		description,
		card: "summary_large_image",
		images: [
			{
				url: `${url}/twitter-image.png`,
				alt: "F1 Tele — Real-time Formula 1 Dashboard",
				width: 1200,
				height: 630,
			},
		],
	},
	category: "Sports & Recreation",
	referrer: "strict-origin-when-cross-origin",
	keywords: ["Formula 1", "F1 live timing", "F1 telemetry", "F1 dashboard", "real-time F1"],
	metadataBase: new URL(url),
	alternates: { canonical: url },
	appleWebApp: {
		capable: true,
		title: "F1 Tele",
		statusBarStyle: "black-translucent",
	},
	formatDetection: { email: false, address: false, telephone: false },
	manifest: "/manifest.json",
};
