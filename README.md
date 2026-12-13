# Voice Cues

**“I said the second draft.”** Which word did the speaker stress?

A transcript loses that distinction. Voice Cues measures pitch and level around each likely accent, tracks pauses and pace, and compares a recording with the speaker's own history. It can name a word if you supply reliable timing and both versions of the transcript. With audio alone it reports the time.

## Try it in a terminal

With Node.js 22 or later, run the demo from a fresh clone. It synthesizes its own signal and needs no microphone, API key, downloads or package installation.

```sh
git clone https://github.com/daTuzzo/voice-cues.git
cd voice-cues
node demo.cjs
node demo.cjs 145 --details
```

The demo runs the same clip twice. The first run knows nothing about the speaker. The second has a synthetic history in which morning pitch runs lower than afternoon pitch. A pitch that looks low against recent recordings can be ordinary for the same hour. The last run removes upper harmonics to show when the engine withholds comparisons.

## Use a local file

Install FFmpeg on your path. Supply a transcript if you want words per minute. This command decodes locally and retains no profile.

```sh
node tools/voice-cues.cjs recording.wav transcript.txt
```

## Embed it

```js
const engine = require("./web/lib/prosody.js")(require("./web/lib/yin.js"));
const history = [];

function describePrompt(chunks, transcript, recordingEndMs) {
  const clip = engine.recording();
  for (const pcm of chunks) clip.push(pcm); // mono Float32Array, 16 kHz, -1 to 1
  const sample = clip.finish(engine.countWords(transcript), recordingEndMs);
  if (!sample) return null;
  const summary = engine.describe(sample, history);
  if (summary.usable) {
    history.push({ point: sample.point, detail: sample.detail });
    if (history.length > 96) history.shift();
  }
  return summary;
}
```

Capture the recording end in Unix milliseconds before transcription. Omit it for an undated recording. Start a fresh clip for each utterance. Call `clip.clear()` on cancellation. In a browser, load `web/lib/yin.js` followed by `web/lib/prosody.js` as classic scripts and call `voiceAnalysis(yinInto)`.

`summary.note` holds a concise description. `summary.measurements` contains numeric estimates and quality flags. `limited` means the recording may be distorted. Use the words alone in that case. For word alignment, pass `{raw, cleaned, timings}` as the third argument to `describe`. Each timing has a lowercase English `word`, `start` and `end` in seconds from recording start, and `conf` from zero to one. The engine checks both transcripts for a unique match and a matching neighbor.

Keep the transcript in the editor. If the speaker opts in, include the measurements as uncertain context in the same model request. Preserve the wording and any negation. A change in pitch cannot establish anger, sarcasm, urgency or consent. See [the measurement guide and research](docs/VOICE-CUES.md) and [the T3 integration](https://github.com/daTuzzo/daT3uzzo).

## Privacy and contributions

The library has no network calls or automatic storage. Applications choose what to keep or send. Profiles and word-level observations can identify somebody. Use synthetic signals in issues and pull requests. The example profile is in memory and expires with the process. Keep a separate history for each speaker and microphone setup.

The portable source mirrors the corresponding paths in daT3uzzo. Changes to the estimator should include a synthetic case in `tests/prosody.test.cjs`. MIT licensed. The bundled YIN implementation retains its original license in [yin.js](web/lib/yin.js).

Run `node --test tests/prosody.test.cjs` to verify the engine.
