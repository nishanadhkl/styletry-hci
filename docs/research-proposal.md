# Designing and evaluating privacy labels for AI-enabled camera applications
## A virtual fitting room case study

**Status** · The prototype and simulated tasks are implemented. The study is proposed. No participant results or ethics approval are claimed.

### Motivation

A shopper presses Stop Camera. Has the site stopped receiving frames? Could it start again without another browser prompt? What happened to the points inferred from their body? A single “off” indicator cannot answer all three questions.

StyleTry separates capture, inference and permission. The design question is whether grouping the same information into a short label helps someone explain those differences and act on them. Someone who understands the notice may reasonably decline access.

### Related work and design choices

- [Zhang et al. (2021), “Did You Know This Camera Tracks Your Mood?”](https://doi.org/10.2478/popets-2021-0028) examines expectations and preferences around video analytics. The notice names the inference and the visible input separately. The follow-up asks what happens to derived points.
- [Dibia et al. (2025), SoK: Usability Studies in Differential Privacy](https://doi.org/10.56553/popets-2025-0162) motivates examining how understanding is evaluated. Here a recall score, observed control tasks and subjective ratings address different questions.
- [Dibia, Lu, Bhattacharjee, Near and Feng (2026), “We Need a Standard”](https://doi.org/10.56553/popets-2026-0004) explores an expert-informed label for differential privacy. StyleTry borrows the idea of organizing disclosures into predictable categories. Its six categories are design choices for this application. StyleTry implements no differential privacy mechanism.

The comparison isolates a narrow question in this setting. When wording and available actions stay fixed, does a structured layout change what people can explain immediately after closing the notice? This pilot would not establish a universal camera-label standard.

### Proposed evaluation

| Question | Task | Proposed measure |
| --- | --- | --- |
| RQ1 · Does layout affect immediate comprehension? | Close the notice and explain processing location, transfer to the shop, recording and how to stop. | One point per correct answer, 0–4. Distinguish uncertainty from skipped items. |
| RQ2 · Can people exercise control? | Decline, then reopen, start and stop a simulation using the keyboard. | Independent completion by action, assistance and perceived control. |
| RQ3 · How do trust and ease vary with layout? | Rate trust in the described handling and ease of operating the controls. | Separate 1–5 distributions alongside recall. Trust alone does not establish comprehension. |

After institutional review and any required approval, invite 6–8 adults for individual 15-minute sessions with informed consent and the option to skip or withdraw. Alternate AB and BA starting orders. A is one paragraph. B groups the identical words under Purpose, Processing, Sharing, Retention, Control and Leaving. Both have the same technical disclosure, buttons and sample mannequin. Hold viewport, device, prompts and input method constant within a pair. Start directly in practice to avoid teaching the answers.

Use the [moderator script](study-protocol.md) and [blank sheet](session-sheet.md) only under an approved process. The app has no response fields or submission endpoint for this exercise. For complete pairs, summarize the median B minus A recall difference and counts in each direction, including ties. Report missingness and denominators. Examine first exposures separately because seeing the words twice can teach the answers. Ask about landmarks and permission after both rounds. These probes are exploratory. Ratings are custom items with no validation claim.

### Implementation and observed boundaries

The static Vite build uses React, fragment routes and a bundled catalog. The local shop also uses Spring Boot and PostgreSQL for shopping features. Both use the same fitting room. [PreviewNotice](../frontend/src/components/PreviewNotice.jsx) renders one text source in both layouts. [Practice](../frontend/src/pages/Information.jsx) changes simulated state only. [PosePipeline](../frontend/src/components/PosePipeline.jsx) illustrates processing with a diagram.

| Mode | What the reviewed code does |
| --- | --- |
| Quick Preview | Places a garment on a mannequin using presets. The standalone sample button separately runs MediaPipe on a bundled image. |
| Photo | Opens a picker after confirmation. A temporary object URL provides the image for browser processing. Placement guides support manual adjustments. Removal releases the URL. The original and any explicitly downloaded PNG remain separate. |
| Live Camera | Requests video without audio after confirmation. MediaPipe estimates body points. Shoulder or hip geometry guides the Canvas overlay. The preview uses frames in memory with no recording or pose history in the app. |
| Stop or leave | [The preview hook](../frontend/src/hooks/usePosePreview.js) stops the preview’s tracks, including a stream granted after cancellation. Hiding the tab also stops capture. Browser permission may persist. Other applications and tabs control their own streams. |

Source review and [Chrome checks](../frontend/tests/pages.mjs) found no preview-media or landmark upload path in the tested flows. Static tests restricted network requests to site GETs and allowed local blob and data URLs. Hosts still receive asset requests, and browsers may cache assets. The local shop has separate account and cart traffic and can load externally hosted catalog images. The checks do not audit extensions, operating-system memory, hosting logs or future code changes. Releasing a reference cannot guarantee immediate erasure.

### Run and inspect

From the repository root with Node and npm, run the following for the standalone version.

```sh
cd frontend
npm ci
npm run build:pages
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist/pages
```

1. Open [paragraph first](http://127.0.0.1:4173/styletry-hci/#/research/practice?order=AB) or [label first](http://127.0.0.1:4173/styletry-hci/#/research/practice?order=BA). Decline with Escape, then start and stop the simulation. Change layouts.
2. Step through [Privacy Center](http://127.0.0.1:4173/styletry-hci/#/privacy). Compare the illustrated landmarks with [the sample fitting room](http://127.0.0.1:4173/styletry-hci/#/try/blackTop). Choose **Run pose detection on a sample**. No personal image is needed.
3. In a second terminal in frontend, run `npm run test:pages` with Chrome installed. [Privacy checks](../frontend/tests/privacy.mjs) use simulated streams. See the [README](../README.md) for full-stack setup and tests.

### Limits and next questions

A flat overlay can misalign with motion, occlusion and changes in framing. It cannot establish garment fit or size. Simulated decisions have lower stakes than sharing a personal image. Scrolling and reading order may differ across screen sizes. A small pilot can guide revisions but cannot establish population effects.

A follow-up could compare delayed recall of permission and landmark handling with separate groups to reduce practice effects. Before expanding, test the disclosure with screen readers and real mobile browsers and repeat the data-flow review after any model or hosting change.
