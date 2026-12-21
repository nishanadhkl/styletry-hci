# StyleTry-HCI

[**Try the live demo**](https://nishanadhkl.github.io/styletry-hci/) · [Architecture and contributions](https://nishanadhkl.github.io/styletry-hci/#/project) · [Compare notices](https://nishanadhkl.github.io/styletry-hci/#/research/practice?order=AB) · [View the research proposal](https://nishanadhkl.github.io/styletry-hci/#/research)

No installation or account required. Select **Try an outfit** and **Run pose detection on a sample** to see the model work without a webcam.

**What does a virtual fitting room need to see?** Explore how shoppers can understand camera use, control a preview and interpret a recommendation. The prototype combines browser-based pose estimation, an interactive notice comparison and a proposed usability study.

[Demo walkthrough](docs/pages.md) · [Study protocol](docs/study-protocol.md) · [Test evidence](docs/verification.md)

![Educational demo showing the garment gallery and three research questions](docs/showcase.png)

## Designing and evaluating privacy labels for AI-enabled cameras

This extension uses a virtual fitting room to explore whether notice layout changes understanding and control. The pilot is proposed. There are no participant results. The screenshot above shows an earlier version.

- **Compare privacy notices** starts a mannequin simulation. Try Cancel or Escape, then start and stop the simulation. Repeat with the same words arranged differently. No answers are collected.
- **Privacy Center** lets you trace an image through landmark estimation, garment placement and rendering.
- **Try an outfit** opens the fitting room. Check the camera status and permission guide. Live Camera shows the structured notice before a real request. Quick Preview needs no webcam.

[Research proposal and literature](docs/research-proposal.md) · [Run the standalone prototype locally](docs/pages.md#reproduce-locally)

The browser tests exercise simulated capture, delayed access after cancellation, multiple tracks, interrupted streams, permission denial, keyboard controls and identical notice text. The checks cover specific paths in Chrome. They cannot establish comprehension or guarantee privacy across devices. Browser processing alone gives no differential privacy guarantee.

## Overview

StyleTry began as a BCA full-stack fashion e-commerce project. This independent snapshot is the starting point for a human-centered research prototype. The original projects retain their own histories. The main branch preserves the baseline. The hci-privacy-extension branch contains the research prototype.

[Three-minute walkthrough](docs/demo.md) · [Verification notes](docs/verification.md) · [Release checklist](docs/release.md)

![The virtual fitting room pairing a black top with a cream skirt](docs/fitting-room.png)

## Current technology and architecture

A React 18 application built with Vite uses React Router for navigation and Axios for HTTP requests. Spring Boot 3.5 serves the REST API. Spring Security checks JWTs and admin roles. JPA and Hibernate manage the PostgreSQL schema. MediaPipe Pose and HTML5 Canvas run in the browser.

## Full-stack features available locally

- Register, sign in, browse products, select a size and color variant, and add it to the cart.
- Preview a garment on a mannequin and see a suggested pairing.
- Create a pending order, view it through My Orders and initiate eSewa sandbox checkout. No completed payment was tested.
- Sign in as an admin and view products, variants, orders and users. Open a product for editing to see its variants.

## Preview controls

Open [Privacy Center](https://nishanadhkl.github.io/styletry-hci/#/privacy) for the data flow or [Research](https://nishanadhkl.github.io/styletry-hci/#/research) for the proposed study. Start with Quick Preview. Upload Photo and Live Camera open a notice before the file picker or video request. Remove Photo and Stop Camera return to the mannequin. Changing modes or leaving the page also releases the media. Downloads remain on your device.

## Virtual try-on

This is **pose-assisted 2D virtual try-on**. Open a product, choose a variant and select Try On Virtual. In Live Camera use the size and vertical position sliders to fine-tune the overlay. The mannequin uses predefined placement. For photos and video, MediaPipe estimates landmarks such as shoulders and hips. Canvas draws a garment image over the preview. Pose detection can fail. Clothing alignment does not measure body dimensions or predict how fabric will sit.

Complete the Look filters catalog items and ranks them using color combinations, image availability and active status. Each card shows its rule-based match score and point breakdown. The score uses catalog rules, independent of pose data.

## Running locally

Use Node 20.19+ or 22.12+, npm, PostgreSQL 16 and Java 21 (the Maven compiler targets Java 17). Maven downloads through the included wrapper. Use a dedicated development database. Never point this project at a live store.

1. Create a database named `styletry_db` owned by your development role. In that database, run `CREATE SCHEMA styletry_hci;` as that role once. Hibernate creates tables on startup. Keep the schema parameter in the example URL to isolate the original application.
2. From the repository root run `cp backend/.env.example backend/.env` only on first setup. Fill in DB_USERNAME and DB_PASSWORD. Generate JWT_SECRET with `openssl rand -hex 48`. Use plain Java properties syntax without surrounding quotes. The file is ignored by Git.
3. For admin access, set ADMIN_EMAIL and a random ADMIN_PASSWORD before first launch. The local profile creates an account only if its email is unused. Changing the file will not reset an existing password. SEED_PRODUCTS=true fills in missing examples from a 12-piece sample catalog. Existing product images and sample SKUs are skipped. The two earlier placeholder descriptions are refreshed. Turn it off before removing sample items. The local profile also runs during context tests when enabled in the file.
4. Start the API with `./scripts/dev-backend.sh` or run `./mvnw spring-boot:run` inside backend. Check [products](http://localhost:8090/api/products). The API root can return 403.
5. In another terminal run `cd frontend`, `npm ci`, then `npm run dev`. Open [StyleTry](http://localhost:5173) or [admin login](http://localhost:5173/admin/login). Later, use `./scripts/dev-frontend.sh` from the root. Stop either process with Ctrl+C.

For a different API origin copy frontend/.env.example to frontend/.env and adjust VITE_API_BASE_URL. Vite variables are public. Keep secrets in backend configuration only. Leave mail settings empty to skip email. To test payment initiation configure ESEWA_SECRET_KEY with the sandbox key. Without it, submitting checkout can still save an order before signing fails.

Run `npm run build` inside frontend. With both development servers running and Chrome installed, run `npm run test:demo` there for a browser smoke test. Inside backend run `./mvnw test` and `./mvnw package` with the development database available. See [verification notes](docs/verification.md).

## Research direction

Human-Computer Interaction questions include how well people understand camera and image use, whether they can stop processing, and how explanations affect trust. The prototype explores usable privacy, transparency, user control, responsible AI communication and keyboard accessibility. No participant study is running.

Rehearse the camera notice with [paragraph first](https://nishanadhkl.github.io/styletry-hci/#/research/practice?order=AB) or [sections first](https://nishanadhkl.github.io/styletry-hci/#/research/practice?order=BA). Both use a sample mannequin without requesting a webcam. See the [moderator script](docs/study-protocol.md), [blank scoring sheet](docs/session-sheet.md) and [presentation walkthrough](docs/demo.md). In the real fitting room, hiding the tab stops live video.

## Limitations

Use synthetic data. The app stores sign-in tokens in browser local storage and pending checkout details in session storage. The frontend serves the sample images, fonts and MediaPipe assets. Remote images added through admin can contact other hosts. Live mode tracks a single garment. The overlay does not model fabric or occlusion. The payment flow creates orders before payment and lacks verified settlement. Do not accept real payments. Deployment requires dependency review, origin configuration, hosted database secrets and separate payment and mail settings. Only the static educational demo is published. The full shop runs locally.
