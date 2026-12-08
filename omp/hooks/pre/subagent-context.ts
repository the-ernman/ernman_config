import { existsSync } from "node:fs";
import { join } from "node:path";
import type { ExtensionAPI, ExtensionContext } from "@oh-my-pi/pi-coding-agent";

const CONTEXT_TYPE = "ernman.subagent-context";
const PROJECT_INSTRUCTION_FILES = ["AGENTS.md", ".omp/AGENTS.md"];
const RETURN_GUIDANCE =
	"Return concrete, actionable output. If you cannot complete the task, explain exactly what is missing so the caller can provide it.";

export default function subagentContext(pi: ExtensionAPI): void {
	pi.on("before_agent_start", async (event, ctx) => {
		if (ctx.agent.kind !== "sub" || event.reason === "revive") return;

		return {
			message: {
				customType: CONTEXT_TYPE,
				content: (await buildContextLines(pi, ctx)).join(" "),
				display: false,
				details: {},
			},
		};
	});
}

async function buildContextLines(pi: ExtensionAPI, ctx: ExtensionContext): Promise<string[]> {
	const branch = await readGitBranch(pi, ctx.cwd);
	return [
		`You are running as subagent '${ctx.agent.name}' (id: ${ctx.agent.id}).`,
		`Git branch: ${branch}.`,
		...describeInstructionFiles(ctx.cwd),
		RETURN_GUIDANCE,
	];
}

async function readGitBranch(pi: ExtensionAPI, cwd: string): Promise<string> {
	try {
		const result = await pi.exec("git", ["-C", cwd, "rev-parse", "--abbrev-ref", "HEAD"]);
		const branch = result.stdout.trim();
		return result.code === 0 && branch ? branch : "unknown";
	} catch {
		return "unknown";
	}
}

function describeInstructionFiles(cwd: string): string[] {
	return PROJECT_INSTRUCTION_FILES.filter(file => existsSync(join(cwd, file))).map(
		file => `Project instructions file not preloaded for subagents: ${file}. Read it before editing.`,
	);
}
