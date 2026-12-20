# A three-minute StyleTry-HCI demonstration

Start both servers using the [setup guide](../README.md#running-locally). Use a fresh browser window and the bundled catalog. This walkthrough requires no sign-in, personal photos, real camera or payment.

## 0:00–0:40 · Find a garment

Open the [storefront](http://localhost:5173/). Explain the design question. Can a shopper explore an outfit and understand what happens to their images before granting camera access?

![StyleTry storefront with a dress collection and new arrivals](storefront.png)

Search for **Black Top** and open its product page. Choose a variant, then select **Try On Virtual**. Explain that the size selector chooses inventory. The image overlay cannot tell whether a garment will fit.

## 0:40–1:30 · Compare two outfits

Select **Cream Skirt** under Complete the Look. Change the mannequin shape and move one garment with the arrow keys on a slider. Select **Reset Position**. Compare the Cream Skirt with the Berry Skirt.

![Mannequin in the Black Top and Cream Skirt alongside explanations of three suggestions](fitting-room.png)

The scoring rule starts with 60 points for a complementary garment. An image adds 10, an active listing adds 5 and a preferred color pairing adds 25. The two skirts differ by 25 points because of a predefined color list. A high score tells us nothing about measured fit or the shopper's personal taste.

## 1:30–2:30 · Show the privacy choice

Open **Live Camera**, then press Escape. No video request is made by this action. Open **Upload Photo** and read the notice. For a non-personal example, choose the bundled mannequin file at `frontend/public/models/female.png`. Wait for detection and choose **Remove Photo**. If detection fails, demonstrate manual adjustment and explain that the system can miss landmarks.

Optional, with permission from the person using the computer, select **Live Camera** and **Start Camera**. Move slightly, try the live sliders and select **Stop Camera**. Live mode shows only the main garment. Clothing already visible in the video remains underneath the overlay.

## 2:30–3:00 · Explain what remains unknown

Open [Privacy Center](http://localhost:5173/privacy) and [Research](http://localhost:5173/research). Distinguish transient preview data from account and order records. Ask how a future study could measure whether participants understand this difference. No participant study or automatic research collection is running.

## Before a presentation

Run `npm run test:demo` from frontend with Chrome installed and the seeded servers running. It checks keyboard selection, pairing, photo detection, removal, simulated video cleanup and denial. It uses an isolated session and blocks external requests and writes. It does not evaluate real-world fit, consent comprehension or accessibility conformance.

Keep checkout out of the demonstration. Submitting can create an order, change stock and clear a cart before payment is verified.

## Optional one-minute research rehearsal

Choose [Paragraph first](http://localhost:5173/research/practice?order=AB). Open **Live Camera**, read the notice and press Escape. Choose **Next layout** and reopen the notice. Point out that the words are identical. Select **Start Camera** to show the sample mannequin, then **Stop Camera**. No webcam permission is needed.

Ask what someone could explain after closing each notice. Show the [moderator script](study-protocol.md) and [blank sheet](session-sheet.md). Explain why alternating the starting order helps reveal whether the second attempt benefits from practice.
