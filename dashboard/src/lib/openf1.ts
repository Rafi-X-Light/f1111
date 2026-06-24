const OPENF1_BASE = "https://api.openf1.org/v1";

export type FastF1Race = {
	round: number;
	name: string;
	officialName: string;
	country: string;
	location: string;
	date: string;
	sprint: boolean;
};

export type FastF1Driver = {
	number: string;
	firstName: string;
	lastName: string;
	tla: string;
	teamName: string;
	countryCode: string;
	seasonPoints: number;
};

export type FastF1DriverDetail = {
	number: string;
	driverName: string;
	tla: string;
	teamName: string;
	seasonPoints: number;
	seasonPosition: number;
	wins: number;
	podiums: number;
	results: FastF1RaceResult[];
};

export type FastF1RaceResult = {
	round: number;
	grandPrix: string;
	country: string;
	date: string;
	position: number;
	grid: number;
	points: number;
	status: string;
};

export type FastF1Team = {
	name: string;
	drivers: string[];
	totalPoints: number;
	wins: number;
	podiums: number;
	position: number;
};

export type FastF1TeamDetail = {
	name: string;
	seasonPoints: number;
	seasonPosition: number;
	wins: number;
	podiums: number;
	drivers: string[];
	results: FastF1TeamResult[];
};

export type FastF1TeamResult = {
	round: number;
	grandPrix: string;
	country: string;
	date: string;
	position: number;
	points: number;
	status: string;
};

const fetchCache = new Map<string, Promise<unknown>>();

async function fetchJson<T>(url: string): Promise<T> {
	if (fetchCache.has(url)) {
		return fetchCache.get(url) as Promise<T>;
	}

	const promise = fetch(url)
		.then(async (res) => {
			if (!res.ok) {
				fetchCache.delete(url);
				throw new Error(`OpenF1 API error: ${res.status}`);
			}
			return res.json() as Promise<T>;
		})
		.catch((error) => {
			fetchCache.delete(url);
			throw error;
		});

	fetchCache.set(url, promise);
	return promise;
}

type OpenF1Driver = {
	driver_number: number;
	broadcast_name: string;
	full_name: string;
	first_name: string;
	last_name: string;
	name_acronym: string;
	team_name: string;
	team_colour: string;
	headshot_url: string;
	country_code?: string;
};

type OpenF1ChampionshipDriver = {
	driver_number: number;
	points_current: number;
	position_current: number;
};

type OpenF1ChampionshipTeam = {
	team_name: string;
	points_current: number;
	position_current: number;
};

type OpenF1Session = {
	session_key: number;
	meeting_key: number;
	session_name: string;
	session_type: string;
	date_start: string;
	date_end: string;
	year: number;
};

type OpenF1Meeting = {
	meeting_key: number;
	meeting_name: string;
	meeting_official_name: string;
	country_name: string;
	date_start: string;
	date_end: string;
	year: number;
	location: string;
};

type OpenF1SessionResult = {
	driver_number: number;
	position: number;
	dnf: boolean;
	dns: boolean;
	dsq: boolean;
	gap_to_leader: number | string;
	number_of_laps: number;
	session_key: number;
	meeting_key: number;
};

const POINTS_SYSTEM = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];

function positionToPoints(pos: number | null): number {
	if (pos === null || pos < 1 || pos > 20) return 0;
	return POINTS_SYSTEM[pos - 1] || 0;
}

let _sessionCache: { year: number; raceSessions: OpenF1Session[]; meetings: OpenF1Meeting[] } | null = null;

async function getYearData(year: number) {
	if (_sessionCache?.year === year) return _sessionCache;
	const [sessions, meetings] = await Promise.all([
		fetchJson<OpenF1Session[]>(`${OPENF1_BASE}/sessions?year=${year}&session_type=Race`),
		fetchJson<OpenF1Meeting[]>(`${OPENF1_BASE}/meetings?year=${year}`),
	]);
	const raceSessions = sessions
		.filter((s) => s.session_type === "Race")
		.sort((a, b) => new Date(a.date_start).getTime() - new Date(b.date_start).getTime());
	_sessionCache = { year, raceSessions, meetings };
	return _sessionCache;
}

function meetingKeyToName(key: number, meetings: OpenF1Meeting[]): { grandPrix: string; country: string; date: string } {
	const m = meetings.find((m) => m.meeting_key === key);
	if (!m) return { grandPrix: "", country: "", date: "" };
	return {
		grandPrix: m.meeting_name,
		country: m.country_name,
		date: m.date_start?.split("T")[0] || "",
	};
}

function getLatestCompletedSession(raceSessions: OpenF1Session[]): OpenF1Session {
	const now = Date.now();
	const completed = raceSessions.filter((session) => new Date(session.date_start).getTime() <= now);
	return completed.length > 0 ? completed[completed.length - 1] : raceSessions[raceSessions.length - 1];
}

export async function getDrivers(year: number): Promise<FastF1Driver[]> {
	const { raceSessions } = await getYearData(year);
	if (raceSessions.length === 0) return [];

	const latest = getLatestCompletedSession(raceSessions);
	const [drivers, champ] = await Promise.all([
		fetchJson<OpenF1Driver[]>(`${OPENF1_BASE}/drivers?session_key=${latest.session_key}`),
		fetchJson<OpenF1ChampionshipDriver[]>(`${OPENF1_BASE}/championship_drivers?session_key=${latest.session_key}`),
	]);

	const pointsMap: Record<number, number> = {};
	champ.forEach((c) => {
		pointsMap[c.driver_number] = c.points_current;
	});

	return drivers.map((d) => ({
		number: String(d.driver_number),
		firstName: d.first_name || "",
		lastName: d.last_name || "",
		tla: d.name_acronym || d.broadcast_name || "",
		teamName: d.team_name || "",
		countryCode: d.country_code || "",
		seasonPoints: pointsMap[d.driver_number] || 0,
	}));
}

export async function getDriverDetail(year: number, driverNumber: string): Promise<FastF1DriverDetail> {
	const { raceSessions, meetings } = await getYearData(year);
	const num = parseInt(driverNumber);

	const sessionKeys = raceSessions.map((s) => s.session_key);
	const resultsUrl = sessionKeys.map((k) => `session_key=${k}`).join("&");
	const latest = getLatestCompletedSession(raceSessions);
	const [drivers, champ, allResults] = await Promise.all([
		fetchJson<OpenF1Driver[]>(`${OPENF1_BASE}/drivers?session_key=${latest.session_key}&driver_number=${num}`),
		fetchJson<OpenF1ChampionshipDriver[]>(`${OPENF1_BASE}/championship_drivers?session_key=${latest.session_key}&driver_number=${num}`),
		fetchJson<OpenF1SessionResult[]>(`${OPENF1_BASE}/session_result?${resultsUrl}`),
	]);

	const driver = drivers[0];
	const champEntry = champ[0];

	const driverResults = allResults.filter((r) => r.driver_number === num);

	const raceResults: FastF1RaceResult[] = [];
	let totalPoints = 0;
	let wins = 0;
	let podiums = 0;

	for (const session of raceSessions) {
		const sr = driverResults.find((r) => r.session_key === session.session_key);
		if (!sr) continue;

		const { grandPrix, country, date } = meetingKeyToName(session.meeting_key, meetings);
		const pos = sr.position;
		const pts = positionToPoints(pos);

		totalPoints += pts;
		if (pos === 1) wins++;
		if (pos <= 3) podiums++;

		raceResults.push({
			round: 0,
			grandPrix,
			country,
			date,
			position: pos,
			grid: 0,
			points: pts,
			status: sr.dnf ? "DNF" : "Finished",
		});
	}

	return {
		number: driverNumber,
		driverName: driver?.full_name || `${driver?.first_name || ""} ${driver?.last_name || ""}`.trim(),
		tla: driver?.name_acronym || driver?.broadcast_name || "",
		teamName: driver?.team_name || "",
		seasonPoints: champEntry?.points_current || totalPoints,
		seasonPosition: champEntry?.position_current || 1,
		wins,
		podiums,
		results: raceResults,
	};
}

export async function getTeams(year: number): Promise<FastF1Team[]> {
	const { raceSessions } = await getYearData(year);
	if (raceSessions.length === 0) return [];

	const latest = getLatestCompletedSession(raceSessions);

	const [drivers, champ] = await Promise.all([
		fetchJson<OpenF1Driver[]>(`${OPENF1_BASE}/drivers?session_key=${latest.session_key}`),
		fetchJson<OpenF1ChampionshipTeam[]>(`${OPENF1_BASE}/championship_teams?session_key=${latest.session_key}`),
	]);

	const teamDrivers: Record<string, string[]> = {};
	drivers.forEach((d) => {
		const teamName = d.team_name || "";
		if (!teamDrivers[teamName]) teamDrivers[teamName] = [];
		const full = `${d.first_name || ""} ${d.last_name || ""}`.trim();
		if (full && !teamDrivers[teamName].includes(full)) teamDrivers[teamName].push(full);
	});

	return champ.map((t) => ({
		name: t.team_name,
		drivers: teamDrivers[t.team_name] || [],
		totalPoints: t.points_current,
		wins: 0,
		podiums: 0,
		position: t.position_current,
	}));
}

export async function getTeamDetail(year: number, teamName: string): Promise<FastF1TeamDetail> {
	const { raceSessions, meetings } = await getYearData(year);
	const decodedName = decodeURIComponent(teamName);

	const sessionKeys = raceSessions.map((s) => s.session_key);
	const resultsUrl = sessionKeys.map((k) => `session_key=${k}`).join("&");

	const latest = getLatestCompletedSession(raceSessions);
	const [drivers, champ, allResults] = await Promise.all([
		fetchJson<OpenF1Driver[]>(`${OPENF1_BASE}/drivers?session_key=${latest.session_key}`),
		fetchJson<OpenF1ChampionshipTeam[]>(`${OPENF1_BASE}/championship_teams?session_key=${latest.session_key}`),
		fetchJson<OpenF1SessionResult[]>(`${OPENF1_BASE}/session_result?${resultsUrl}`),
	]);

	const champEntry = champ.find((t) => t.team_name === decodedName);
	const teamDrivers = drivers
		.filter((d) => d.team_name === decodedName)
		.map((d) => `${d.first_name || ""} ${d.last_name || ""}`.trim());

	const teamResults: FastF1TeamResult[] = [];
	let totalPoints = 0;
	let wins = 0;
	let podiums = 0;

	for (const session of raceSessions) {
		const sessionTeamEntries = allResults.filter((r) => r.session_key === session.session_key);
		const teamEntries = sessionTeamEntries.filter((r) =>
			drivers.some((d) => d.driver_number === r.driver_number && d.team_name === decodedName),
		);
		if (teamEntries.length === 0) continue;

		const roundPts = teamEntries.reduce((sum, r) => sum + positionToPoints(r.position), 0);
		const positions = teamEntries.map((r) => r.position).filter((p) => p !== null) as number[];
		const bestPos = positions.length > 0 ? Math.min(...positions) : 0;

		totalPoints += roundPts;
		if (bestPos === 1) wins++;
		if (bestPos >= 1 && bestPos <= 3) podiums++;

		const { grandPrix, country, date } = meetingKeyToName(session.meeting_key, meetings);
		teamResults.push({
			round: 0,
			grandPrix,
			country,
			date,
			position: bestPos,
			points: roundPts,
			status: "Finished",
		});
	}

	return {
		name: decodedName,
		seasonPoints: champEntry?.points_current || totalPoints,
		seasonPosition: champEntry?.position_current || 1,
		wins,
		podiums,
		drivers: teamDrivers,
		results: teamResults,
	};
}
