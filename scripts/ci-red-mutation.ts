// THROWAWAY, never merge. It removes the password check of `type` and `key` from
// the checked-out helper sources, so the self-test step must fail after it.
if (process.env.GITHUB_ACTIONS !== "true") throw new Error("only on a CI runner");
const path = "minimal-agent-plugins/ma-computer-use-plugin/native/Sources/InputRoutes.swift";
const text = await Bun.file(path).text();
const last = "\n            }\n";
const at = text.indexOf("            switch SecureField.keyboardGate(");
const end = text.indexOf(last, at);
if (at < 0 || end < 0) throw new Error("the password check was not found");
await Bun.write(path, `${text.slice(0, at)}            _ = focusReader.read()\n            return nil\n${text.slice(end + last.length)}`);
console.log("removed the password check of type and key");
export {};
