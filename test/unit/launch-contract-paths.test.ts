import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { describe, it } from "node:test";
import { canonicalLaunchExtensionIdentities } from "../../src/shared/launch-contract.ts";

describe("launch contract extension identities", () => {
	it("canonicalizes relative and symlinked extension paths to one physical identity", () => {
		const root = fs.mkdtempSync(path.join(os.tmpdir(), "pi-subagents-launch-paths-"));
		try {
			const physical = path.join(root, "physical");
			const linked = path.join(root, "linked");
			fs.mkdirSync(physical, { recursive: true });
			fs.writeFileSync(path.join(physical, "extension.ts"), "export default () => {};\n", "utf8");
			fs.symlinkSync(physical, linked, "dir");

			const direct = canonicalLaunchExtensionIdentities([path.join(physical, "extension.ts")], root);
			const throughLink = canonicalLaunchExtensionIdentities([path.join(linked, "extension.ts")], root);
			const relative = canonicalLaunchExtensionIdentities(["linked/extension.ts"], root);
			assert.deepEqual(throughLink, direct);
			assert.deepEqual(relative, direct);
		} finally {
			fs.rmSync(root, { recursive: true, force: true });
		}
	});
});
