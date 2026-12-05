// Turn a Solution into a CSV export (name + 1-indexed table number).
import type { Problem, Solution } from "./model.js";

function csvField(s: string): string {
	return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Forename only; `Forename S.` when the forename is shared by several guests. */
function displayName(name: string, forenameCounts: Map<string, number>): string {
	const parts = name.trim().split(/\s+/);
	const forename = parts[0] ?? name;
	const surname = parts[1];
	if ((forenameCounts.get(forename) ?? 0) > 1 && surname) {
		return `${forename} ${surname[0]}.`;
	}
	return forename;
}

/**
 * CSV with two columns: `name` and `table` (1-indexed position of the table
 * in the config). Rows are grouped by table, guests in assignment order.
 * The name is the forename, disambiguated with a surname initial when the
 * forename is not unique among all guests.
 */
export function exportCsv(problem: Problem, sol: Solution): string {
	const forenameCounts = new Map<string, number>();
	for (const p of problem.persons) {
		const f = p.name.trim().split(/\s+/)[0] ?? p.name;
		forenameCounts.set(f, (forenameCounts.get(f) ?? 0) + 1);
	}
	const byTableId = new Map(sol.assignments.map((a) => [a.table.id, a.persons]));
	const lines: string[] = ["name,table"];
	for (const [ti, table] of problem.tables.entries()) {
		const persons = byTableId.get(table.id) ?? [];
		for (const p of persons)
			lines.push(`${csvField(displayName(p.name, forenameCounts))},${ti + 1}`);
	}
	return lines.join("\n") + "\n";
}

/** UTF-8 with BOM so Excel detects the encoding (guest names have umlauts). */
export const CSV_BOM = "\uFEFF";
