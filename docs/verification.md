# Local verification, 20 December 2026

## Original snapshot

Both source checkouts were clean before and after the run. The original wrapper is stored without its executable bit, so Bash ran mvnw directly. Vite 5.4.21 ran on localhost port 5173 without startup warnings. Spring Boot 3.5.15 ran on loopback port 8090 under Corretto 21. The root returned 403 and GET /api/products returned 200 with an empty array. PostgreSQL 16 started empty. Hibernate created users, products, variants, carts, cart_items, orders and order_items. Warnings included explicit dialect selection, skipped missing constraints on first creation, authentication provider configuration and open-in-view.

The original backend seeds an administrator only. A local browser test used that login and created two synthetic products and variants through the admin API. The original database retains the generated admin, test user, catalog and pending order. Keep this schema isolated. The original source includes reusable defaults and logs credentials on initialization. Never publish its history.

## Chrome checks

An isolated headless Chrome session blocked third-party requests except pose assets. It used a simulated camera and a bundled mannequin image. No personal image or payment was required.

| Flow | Observed |
| --- | --- |
| Home, shop, product | Loaded. Selected a medium black top and opened Try On Virtual. |
| Registration and login | Both returned 200. Cart loaded under the signed-in user. |
| Preview | Mannequin canvas rendered and Cream Skirt was recommended. |
| Photo | File loaded. MediaPipe reported no body on the mannequin. Successful human landmark placement remains unverified. |
| Camera | Simulated 640-pixel-wide video reached detection. Physical camera and tracking a person remain unverified. |
| Cart and checkout | Added one item. A pending order and eSewa initiation returned 200. Cart cleared. External submission was blocked. |
| Orders | Original direct navigation redirected home despite a 200 response. In the new snapshot the My Orders link displayed the pending order. |
| Administration | Admin login, product list, variant editor, pending order and user list loaded. No destructive actions tested. |

## Independent baseline

The new project uses a separate styletry_hci schema, local-only seed profile and ignored backend settings. Repeated the browser flow with the new account and seed data. Vite production build, Maven context test and packaging succeeded. No frontend test suite was present. npm ci reported 14 vulnerabilities (2 low, 3 moderate, 8 high, 1 critical). Dependency fixes are pending. No real email, completed payment, mobile device or accessibility study was tested.

## Code audit

React Router separates shopper and admin screens. Contexts use local storage for separate JWTs. Axios uses VITE_API_BASE_URL. The active variant editor is embedded in AdminProducts. CSS includes 1024, 768 and 480 pixel breakpoints. TryOn combines FileReader, shoulder and hip landmarks, canvas drawing, manual placement and color-based ranking. The original camera implementation opens media directly and via a helper, and unmount cleanup captures initial state.

Spring MVC controllers use services and JPA repositories. Security permits catalog reads and restricts writes to admins. SMTP is optional. eSewa initiation signs client-supplied checkout details and does not prove settlement. Before deployment review order ownership, amounts, callback validation, inventory reservation, CORS, browser token storage, asset rights and dependency findings.

## HCI branch retest

- Built the frontend and repeated the shopping and admin flow. Direct navigation to /orders now waits for session restoration and displayed the new pending order.
- Opened /research and /privacy. Selected a variant with Enter. Verified that the suggestion explained its 100 points as 60 for the complementary garment, 25 for the color combination, 10 for an image and 5 for active status.
- Dismissed the camera dialog with Escape and observed no media tracks. Chose public/models/female.png through the notice. With the detection input scaled to the canvas proportions, the detector reported shoulders. Used Remove Photo.
- Instrumented browser media tracks with simulated video. One track opened at a time. Stop Camera, Quick Preview and navigation to Privacy Center each changed the active track to ended. Simulated permission denial returned to the mannequin.
- These observations cover a local Chrome session. They do not establish real-world accuracy, browser compatibility or accessibility conformance.

## Expanded HCI branch on Apple Silicon

- The local schema held two products before the catalog expansion. After the context test, package test and application restart it held 12 distinct products. Existing records and order history were retained. Category checks found 4 men's pieces, 8 women's pieces, 3 sale items and 4 new arrivals.
- Inspected all 12 mannequin previews in Chrome. Adjusted the bundled PNG placement presets and tested the Black Top and Cream Skirt pairing. Checked the home, shop, detail and preview screens at 390 and 1200 CSS pixels.
- The user observed movement tracking on a physical Mac camera before the latest alignment changes. Afterward, simulated video and a mannequin stream exercised aspect ratio, placement and adjustment controls. The latest camera changes still need a physical-device evaluation. No personal images are included here.
- Ran registration, login, cart, sandbox initiation, order history, admin login, product editor, variants, orders and users again using synthetic records. Blocked external payment submission. No payment settlement or email delivery was tested.
- Ran the Vite build, Maven test and package, and the repeatable Chrome demo test. The browser test loaded the local pose model with external requests blocked. The test does not cover every route, remote catalog images or an independently hosted deployment.
- A clean npm install and npm audit reported zero known vulnerabilities in the updated frontend dependency tree at test time. This result supersedes the original npm findings above. It does not cover Maven dependencies or replace a security review.

## Two-garment regression check

The browser test selects a small Onyx Jacket and verifies that an available small Stone Formal Trousers variant is initially shown. It then selects large trousers, uses a bundled mannequin photo, moves the trousers, resets to the detected position and removes the photo. A mocked cart endpoint checks both variant IDs without creating records. The size label is a starting selection only. The app does not infer sizes from images.

## Notice comparison and camera cleanup

The local Chrome demo test exercised both AB and BA, checked paragraph counts and matching text after whitespace normalization, dismissed with Escape and verified focus returned. Both simulated layouts started and stopped via keyboard with zero captured tracks and empty local and session storage. The three Privacy Center buttons changed the explanation. In the fitting room, a simulated visibility change ended a fake camera track. This check does not exercise physical hardware or OS background behavior.

Inspected the proposal and practice layouts at desktop and narrow widths. These checks establish neither participant understanding nor an accessibility certification.

## Static educational build

Served the production output under /styletry-hci/ with a plain local HTTP server, without rewriting routes. Chrome opened and refreshed 12 garment links, paired the Black Top with the Cream Skirt, detected shoulders on a bundled sample, started and stopped simulated camera video and exercised practice controls. At 375 CSS pixels the tested pages had no horizontal overflow. The test observed no off-site requests, HTTP writes or local/session storage entries in these paths. GitHub hosting, real mobile hardware and participants were outside this test.

## Public Pages verification

[GitHub Actions deployment](https://github.com/nishanadhkl/styletry-hci/actions/runs/50691904987) built and published revision cb4053f. A fresh Chrome session ran the Pages checks against the [public HTTPS site](https://nishanadhkl.github.io/styletry-hci/) without signing in. All 12 garment links, the sample pose, simulated camera, narrow layout checks and practice flow passed. The test allowed only site GET requests and local blob or data URLs. This verifies the hosted paths described above. Physical camera and participant testing remain separate.

## Local privacy label extension · 21 December 2026

On one MacBook, the person testing the local Onyx Jacket preview reported that the green camera indicator went out after selecting Stop Camera and again after switching to another tab in a separate run. The preview displayed “Shoulders detected”. These observations cover capture on that device. They do not establish permission revocation, alignment accuracy or participant comprehension.

The standalone Chrome suite passed in both notice orders, including keyboard dismissal, matching notice text, the completion screen and restarting. Simulated camera checks covered a late grant after cancellation, interrupted video, denied access and track cleanup. No participant responses or personal images are included.
