# Say It Again

A frontend-only speaking practice studio for [Pollinations quest #20022](https://github.com/pollinations/pollinations/issues/20022). Record a short passage, listen, and opt into transcription and a practical next-step suggestion. Free text practice compares a typed or existing transcript against the passage without a microphone, login or API request. Word-by-word highlights show matches, omissions and extras. A live recording timer and the last six session scores help track practice; session history is in memory only. A free handwritten example also works before login. The word match is transcript-based and is not a pronunciation score.

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

## Use

Open the hosted HTTPS page, choose a phrase, record, stop, and listen. Connect through Pollinations, review the budget and permissions, and click Analyse. The first request sends the recording to the Pollinations Whisper transcription endpoint, and the second sends the transcript and practice text to a text model for a short suggestion. Each request may consume the user's authorized balance. There are no automatic retries. Audio is held locally in the tab before submission and is not stored by this app; Pollinations and its providers process submitted audio and text under their own policies. Recordings can contain sensitive information; use content you are comfortable sending.

Chrome, Firefox and Safari with MediaRecorder and HTTPS microphone access are supported where the transcription provider accepts their recording formats. Model availability, browser formats and actual consent flow can vary. AI and transcription can make errors and cannot determine pronunciation quality from transcript alone. This is language practice, not assessment.

## Development

Serve the directory over HTTPS or localhost. No build or server required. Run `node --test test.mjs`. The Connect element uses Pollinations Pay with an optional app key omitted; users authorize their own budget. `npm` dependencies are not required.

Live paid model generation and microphone permissions require a browser session and have not been verified by the automated tests.
