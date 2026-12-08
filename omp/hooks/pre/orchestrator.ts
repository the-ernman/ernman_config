import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ExtensionAPI, ExtensionContext } from "@oh-my-pi/pi-coding-agent";

const STATE_TYPE = "ernman.orchestrator.mode";
const DEFINITION_PATH = join(import.meta.dir, "..", "..", "agents", "orchestrator.md");
const FRONTMATTER_PATTERN = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;
const EXCLUSIVE_MODES = ["plan", "vibe"] as const;
const MISSING_DELEGATION_REASON = "No subagent calls detected. You MUST delegate via task.";

interface Definition {
	tools: string[];
	spawns: string[];
	body: string;
}

interface ModeState {
	active: boolean;
	savedTools: string[];
}

let state: ModeState = { active: false, savedTools: [] };
let definition: Definition | undefined;

export default function orchestrator(pi: ExtensionAPI): void {
	pi.registerCommand("orchestrate", {
		description: "Toggle orchestrator mode; with a prompt, enable it and send the prompt",
		handler: async (args, ctx) => {
			const blocking = findBlockingMode(ctx);
			if (blocking) {
				ctx.ui.notify(`Orchestrator unavailable while ${blocking} mode is active.`, "warning");
				return;
			}
			const prompt = args.trim();
			if (state.active && !prompt) {
				await disableMode(pi, ctx);
				return;
			}
			if (!state.active && !(await enableMode(pi, ctx))) return;
			if (prompt) pi.sendUserMessage(prompt);
		},
	});

	for (const event of ["session_start", "session_switch", "session_branch", "session_tree"] as const) {
		pi.on(event, async (_event, ctx) => restoreMode(pi, ctx));
	}

	pi.on("before_agent_start", async (event, ctx) => {
		if (!isOrchestrating(ctx) || !definition) return;
		return { systemPrompt: [...event.systemPrompt, definition.body] };
	});

	pi.on("session_stop", async (event, ctx) => {
		if (!isOrchestrating(ctx) || event.stop_hook_active) return;
		if (hasTaskCall(ctx)) return;
		return { decision: "block", reason: MISSING_DELEGATION_REASON };
	});

	pi.on("before_subagent_spawn", async (event, ctx) => {
		if (!isOrchestrating(ctx) || !definition) return;
		if (definition.spawns.includes(event.agent)) return;
		return {
			block: true,
			reason: `Agent '${event.agent}' is not in the orchestrator roster. Allowed: ${definition.spawns.join(", ")}.`,
		};
	});
}

function isOrchestrating(ctx: ExtensionContext): boolean {
	return state.active && ctx.agent.kind === "main";
}

function findBlockingMode(ctx: ExtensionContext): string | undefined {
	const modes = ctx.sessionModes?.getState();
	if (!modes) return undefined;
	return EXCLUSIVE_MODES.find(mode => modes[mode] !== "inactive");
}

function parseDefinition(source: string): Definition {
	const match = FRONTMATTER_PATTERN.exec(source);
	if (!match) throw new Error("orchestrator.md has no frontmatter");
	const tools = readList(match[1], "tools");
	const spawns = readList(match[1], "spawns");
	if (tools.length === 0 || spawns.length === 0) {
		throw new Error("orchestrator.md frontmatter must declare tools and spawns");
	}
	return { tools, spawns, body: match[2].trim() };
}

function readList(frontmatter: string, key: string): string[] {
	const line = frontmatter.split(/\r?\n/).find(row => row.startsWith(`${key}:`));
	if (!line) return [];
	return line
		.slice(key.length + 1)
		.split(",")
		.map(name => name.trim())
		.filter(Boolean);
}

function loadDefinition(ctx: ExtensionContext): Definition | undefined {
	try {
		return parseDefinition(readFileSync(DEFINITION_PATH, "utf8"));
	} catch (error) {
		ctx.ui.notify(`Orchestrator definition unavailable: ${(error as Error).message}`, "error");
		return undefined;
	}
}

async function restrictTools(pi: ExtensionAPI, tools: string[]): Promise<void> {
	const available = new Set(pi.getAllTools().map(tool => tool.name));
	await pi.setActiveTools(tools.filter(name => available.has(name)));
}

async function enableMode(pi: ExtensionAPI, ctx: ExtensionContext): Promise<boolean> {
	const loaded = loadDefinition(ctx);
	if (!loaded) return false;
	const savedTools = pi.getActiveTools();
	await restrictTools(pi, loaded.tools);
	definition = loaded;
	state = { active: true, savedTools };
	pi.appendEntry(STATE_TYPE, state);
	ctx.ui.notify(`Orchestrator mode on. Tools: ${loaded.tools.join(", ")}.`, "info");
	return true;
}

async function disableMode(pi: ExtensionAPI, ctx: ExtensionContext): Promise<void> {
	await pi.setActiveTools(state.savedTools);
	state = { active: false, savedTools: [] };
	definition = undefined;
	pi.appendEntry(STATE_TYPE, state);
	ctx.ui.notify("Orchestrator mode off. Tools restored.", "info");
}

function readPersistedState(ctx: ExtensionContext): ModeState {
	let latest: ModeState = { active: false, savedTools: [] };
	for (const entry of ctx.sessionManager.getBranch()) {
		if (entry.type === "custom" && entry.customType === STATE_TYPE) latest = entry.data as ModeState;
	}
	return latest;
}

async function restoreMode(pi: ExtensionAPI, ctx: ExtensionContext): Promise<void> {
	if (ctx.agent.kind !== "main") return;
	const persisted = readPersistedState(ctx);
	const loaded = persisted.active ? loadDefinition(ctx) : undefined;
	if (!loaded) {
		if (state.active) await pi.setActiveTools(state.savedTools);
		state = { active: false, savedTools: [] };
		definition = undefined;
		return;
	}
	await restrictTools(pi, loaded.tools);
	definition = loaded;
	state = persisted;
}

function hasTaskCall(ctx: ExtensionContext): boolean {
	return ctx.sessionManager.getBranch().some(entry => {
		if (entry.type !== "message" || entry.message.role !== "assistant") return false;
		return entry.message.content.some(block => block.type === "toolCall" && block.name === "task");
	});
}
