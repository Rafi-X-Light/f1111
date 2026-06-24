export default function Footer() {
	return (
		<footer className="my-8 text-sm text-zinc-500">
			<p className="mb-2">
				F1 Tele — open-source real-time Formula 1 timing.{" "}
				<a
					className="text-zinc-400 underline underline-offset-4 hover:text-white transition-colors"
					href="https://github.com/Rafi-X-Light/F1-telemetry"
					target="_blank"
					rel="noopener noreferrer"
				>
					View on GitHub
				</a>
				.
			</p>
			<p className="text-xs leading-relaxed text-zinc-600">
				This project is unofficial and is not associated in any way with the Formula 1 companies. F1, FORMULA ONE,
				FORMULA 1, FIA FORMULA ONE WORLD CHAMPIONSHIP, GRAND PRIX and related marks are trademarks of Formula One
				Licensing B.V.
			</p>
		</footer>
	);
}
