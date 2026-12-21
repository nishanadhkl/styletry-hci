# Educational demo

This static build uses the same fitting room as the full application. It takes its 12 sample garments from a fixed catalog and serves the pose model, fonts and images from the site. Routes use URL fragments so links work on a static server. Shopping accounts, admin, checkout, email, database connections and API credentials are excluded.

## A one-minute visit

[Open the interactive site](https://nishanadhkl.github.io/styletry-hci/)

1. Select **Try an outfit**, then choose **Cream Skirt**. Compare its rule breakdown with **Berry Skirt**. A 25-point color rule changes the ranking.
2. Select **Run pose detection on a sample**. MediaPipe estimates landmarks on a bundled mannequin. Compare this placement to the preset in Quick Preview. Remove Photo clears the sample. No personal photo or webcam is necessary.
3. Open **Research** and compare both notices. Try declining with Escape. Both layouts use the same words. Stop the sample before switching layouts. After the second notice, select **Finish comparison** to explore the difference between stopping capture and changing permission. The proposed pilot asks how much someone can recall and whether they can stop a simulation independently.
4. Open **Privacy**. Distinguish stopping a video track from revoking browser permission.

## Reproduce locally

From frontend, run the following in order. A normal build clears dist, so build Pages last.

```sh
npm ci
npm run build:pages
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist/pages
```

Open [the local demonstration](http://127.0.0.1:4173/styletry-hci/). Run `npm run test:pages` in frontend in another terminal with Google Chrome installed. Only the contents of dist/pages/styletry-hci belong at the website root.

## Publishing updates

The site uses GitHub Pages with a manually triggered workflow on the default branch, hci-privacy-extension. The main branch retains the original baseline. Pushing a change alone does not publish it.

Before running **Publish educational demo**, review the release and confirm permission for any new assets. The workflow tests the static output before deployment. After publishing, check the HTTPS link in a signed-out browser, refresh a garment link and try the sample with no local server.

## Evidence and boundaries

- **HCI** measures recall and task completion in a proposed counterbalanced pilot. No human results are available.
- **AI** uses a pretrained MediaPipe Pose model. A two-dimensional overlay can miss landmarks and does not simulate fabric, depth or body measurements. The sample demonstrates execution, not accuracy across people.
- **Usable security** considers accidental capture, lingering camera use and unnecessary transmission. The app asks before media access, releases tracks on tab hiding and makes no API calls in the static build. Trust in the host, scripts and browser is required. Screen capture, malicious extensions and saved downloads remain outside the app's control. A successful browser test is limited to the exercised paths.
