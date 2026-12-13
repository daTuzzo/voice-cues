"use strict";
const voice = require("./web/lib/prosody.js")(require("./web/lib/yin.js"));
const synth = require("./tests/utterance.cjs");
const pitch = Number(process.argv[2] || 110);
if (!Number.isFinite(pitch) || pitch < 85 || pitch > 240)
  throw Error("Choose a synthetic pitch between 85 and 240 Hz.");
const end = new Date(2026, 4, 18, 9).getTime();
const minute = 60000;
const history = [];
function record(hz, at, opts = {}) {
  const clip = voice.recording();
  clip.push(synth({ pitch: hz, ...opts }));
  return clip.finish(15, at);
}
for (let d = 7; d > 0; d--) {
  const morning = end - d * 86400000;
  for (const [offset, hz] of [[-45, 110], [0, 110], [360, 137], [390, 135], [420, 133]]) {
    const sample = record(hz, morning + offset * minute);
    if (voice.describe(sample, history).usable) history.push(sample);
  }
}
history.push(record(130, end - 45 * minute));
console.log("Synthetic signal only. One pitch change, one quiet interval and a rising finish.");
for (const [name, rows, opts] of [
  ["First recording", [], {}], ["Same audio with history", history, {}],
  ["Same pattern with upper harmonics removed", history, { muffled: true }]
]) {
  const result = voice.describe(record(pitch, end, opts), rows);
  console.log("\n" + name + "\n" + result.note);
  if (process.argv.includes("--details")) console.log(result.measurements);
}
