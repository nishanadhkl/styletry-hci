# Educational demo

This static build uses the same fitting room as the full application. It takes its 12 sample garments from a fixed catalog and serves the pose model, fonts and images from the site. Routes use URL fragments so links work on a static server. Shopping accounts, admin, checkout, email, database connections and API credentials are excluded.

## A one-minute visit

1. Select **Try an outfit**, then choose **Cream Skirt**. Compare its rule breakdown with **Berry Skirt**. A 25-point color rule changes the ranking.
2. Select **Run pose detection on a sample**. MediaPipe estimates landmarks on a bundled mannequin. Compare this placement to the preset in Quick Preview. Remove Photo clears the sample. No personal photo or webcam is necessary.
3. Open **Research** and compare both notices. Try declining with Escape. Both layouts use the same words. The proposed pilot asks how much someone can recall and whether they can stop a simulation independently.
4. Open **Privacy**. Distinguish stopping a video track from revoking browser permission.

## Reproduce locally

From frontend, run the following in order. A normal build clears dist, so build Pages last.

```sh
npm ci
npm run build:pages
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist/pages
```

Open [the local demonstration](http://127.0.0.1:4173/styletry-hci/). Run `npm run test:pages` in frontend in another terminal with Google Chrome installed. Only the contents of dist/pages/styletry-hci belong at the website root.

## Release gates

No deployment is triggered by a push. Before making any content public, confirm the right to redistribute all product and mannequin images and screenshots, review the repository history and obtain explicit approval for site publication and any repository visibility change separately. The image provenance is undocumented. Software notices are in the generated licenses.txt.

After approval, the manual Pages workflow must be present on the default branch. One option is to set hci-privacy-extension as the default branch while preserving main as the baseline. Configure Pages to use GitHub Actions, allow the research branch in the github-pages environment, and run **Publish educational demo** on hci-privacy-extension only after approval. The workflow builds and tests the site before requesting deployment. It has not been exercised on GitHub.

Check the resulting HTTPS link in a signed-out browser. Repeat the one-minute visit, refresh a garment link and confirm the site works without localhost. Share only the verified public URL.

## Evidence and boundaries

- **HCI** measures recall and task completion in a proposed counterbalanced pilot. No human results are available.
- **AI** uses a pretrained MediaPipe Pose model. A two-dimensional overlay can miss landmarks and does not simulate fabric, depth or body measurements. The sample demonstrates execution, not accuracy across people.
- **Usable security** considers accidental capture, lingering camera use and unnecessary transmission. The app asks before media access, releases tracks on tab hiding and makes no API calls in the static build. Trust in the host, scripts and browser is required. Screen capture, malicious extensions and saved downloads remain outside the app's control. A successful browser test is limited to the exercised paths.
