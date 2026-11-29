export function words(text) {
	return (
		text.toLocaleLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu) || []
	);
}
export function compare(expected, actual) {
	const a = words(expected),
		b = words(actual);
	if (a.length > 1200 || b.length > 1200)
		throw Error("Please compare shorter passages.");
	const d = Array.from(
		{ length: a.length + 1 },
		() => new Uint16Array(b.length + 1),
	);
	const matches = Array.from(
		{ length: a.length + 1 },
		() => new Uint16Array(b.length + 1),
	);
	for (let i = 0; i <= a.length; i++) d[i][0] = i;
	for (let j = 0; j <= b.length; j++) d[0][j] = j;
	// Prefer an alignment that keeps real matching words when edit costs tie.
	for (let i = 1; i <= a.length; i++)
		for (let j = 1; j <= b.length; j++) {
			const equal = a[i - 1] === b[j - 1],
				diagonal = d[i - 1][j - 1] + (equal ? 0 : 1),
				remove = d[i - 1][j] + 1,
				insert = d[i][j - 1] + 1;
			d[i][j] = Math.min(diagonal, remove, insert);
			matches[i][j] = Math.max(
				diagonal === d[i][j] ? matches[i - 1][j - 1] + (equal ? 1 : 0) : 0,
				remove === d[i][j] ? matches[i - 1][j] : 0,
				insert === d[i][j] ? matches[i][j - 1] : 0,
			);
		}
	let i = a.length,
		j = b.length;
	const missing = [],
		extra = [],
		alignment = [];
	while (i || j) {
		if (i && j && a[i - 1] === b[j - 1] && d[i][j] === d[i - 1][j - 1]) {
			alignment.push({ kind: "match", text: a[--i] });
			j--;
		} else if (
			i &&
			j &&
			d[i][j] === d[i - 1][j - 1] + 1 &&
			matches[i][j] === matches[i - 1][j - 1]
		) {
			extra.push(b[--j]);
			missing.push(a[--i]);
			alignment.push(
				{ kind: "extra", text: b[j] },
				{ kind: "missing", text: a[i] },
			);
		} else if (
			i &&
			d[i][j] === d[i - 1][j] + 1 &&
			matches[i][j] === matches[i - 1][j]
		) {
			missing.push(a[--i]);
			alignment.push({ kind: "missing", text: a[i] });
		} else {
			extra.push(b[--j]);
			alignment.push({ kind: "extra", text: b[j] });
		}
	}
	return {
		missing: missing.reverse(),
		extra: extra.reverse(),
		alignment: alignment.reverse(),
		accuracy: a.length
			? Math.max(0, Math.round(100 * (1 - d[a.length][b.length] / a.length)))
			: 0,
	};
}
export function practiceTip(result) {
	if (result.missing.length)
		return (
			"Try a shorter phrase with: " +
			result.missing.slice(0, 5).join(", ") +
			". Compare the words again when you are ready."
		);
	if (result.extra.length)
		return (
			"The version you entered adds " +
			result.extra.slice(0, 5).join(", ") +
			". Check whether those words belong in your original passage."
		);
	return "The words match. Try a longer passage or repeat this one from memory. Text comparison does not assess pronunciation.";
}
export function transcribeForm(blob) {
	const f = new FormData();
	f.append(
		"file",
		blob,
		blob.type.includes("ogg")
			? "recording.ogg"
			: blob.type.includes("mp4")
				? "recording.m4a"
				: "recording.webm",
	);
	f.append("model", "openai/whisper-large-v3");
	f.append("response_format", "verbose_json");
	f.append("temperature", "0");
	return f;
}
