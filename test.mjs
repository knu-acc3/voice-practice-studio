import test from "node:test";
import assert from "node:assert/strict";
import { words, compare, practiceTip, transcribeForm } from "./core.mjs";
test("supports Russian, punctuation and casing", () =>
	assert.deepEqual(words("Привет, МИР!"), ["привет", "мир"]));
test("finds dropped and added words", () => {
	const x = compare("I love bright stars", "I like bright stars today");
	assert.deepEqual(x.missing, ["love"]);
	assert.deepEqual(x.extra, ["like", "today"]);
});
test("perfect match and empty reference", () => {
	assert.equal(compare("Hello world", "hello WORLD").accuracy, 100);
	assert.equal(compare("", "hello").accuracy, 0);
});
test("creates standard Whisper multipart form", () => {
	const f = transcribeForm(new Blob(["audio"], { type: "audio/webm" }));
	assert.equal(f.get("model"), "openai/whisper-large-v3");
	assert.equal(f.get("response_format"), "verbose_json");
	assert.equal(f.get("file").name, "recording.webm");
});

test("word trail preserves substitution, insertion and deletion order", () => {
	const result = compare("I love bright stars", "I like stars today");
	assert.deepEqual(result.alignment, [
		{ kind: "match", text: "i" },
		{ kind: "missing", text: "love" },
		{ kind: "missing", text: "bright" },
		{ kind: "extra", text: "like" },
		{ kind: "match", text: "stars" },
		{ kind: "extra", text: "today" },
	]);
	assert.ok(practiceTip(result).includes("love"));
	assert.ok(practiceTip(compare("hello", "hello")).includes("match"));
});
test("text comparison bounds work and never interpret markup as executable content", () => {
	assert.throws(() => compare("word ".repeat(1201), "word"));
	assert.ok(
		compare("<script>hello</script>", "hello").alignment.every(
			(item) => typeof item.text === "string",
		),
	);
});
