# TelePort Express

A responsive, no-build website for the TelePort Express competition brief. The page is made from original HTML, CSS and JavaScript; it uses no paid or pre-made website template and needs no package installation.

## Run the demo

Open `index.html` in a modern browser. For a live local URL, run `python -m http.server 8000` in this folder and visit `http://localhost:8000`.

## Demo flow

1. Introduce the 2040 teleportation service from the animated portal hero.
2. Scroll through the three animated Scan → Transmit → Rebuild steps.
3. Show Kyoto, Iceland and New York, each with its own illustrated visual style and fare.
4. Select a destination card or use the booking form. Change the departure hub, date or traveller count; the estimate updates with the passenger count.
5. Open Traveller login and create a demo profile. Passwords are never stored; this is a front-end mock and does not provide real authentication.
6. Review the itinerary before saving a trip request. It appears as “Awaiting review” in My account and is stored only in this browser. There is no payment gateway, server, or real booking confirmation.
7. Answer safety questions in the FAQ and point out the creator/contact line in the footer.

## AI workflow explanation for judges

AI helped turn the brief into a page plan, write the first-pass marketing copy and generate the HTML/CSS/JavaScript implementation. The human workflow was to translate the judging rubric into visible sections, choose an original art direction, connect the booking controls to fare and confirmation behavior, and review the resulting source for the live demo. The portal, destination illustrations, animations and responsive layout are drawn in CSS; no pre-made site template is used. Destination artwork is original CSS illustration, so the site does not depend on stock-image links.

## Files

- `index.html` — page content and accessible interactive controls
- `styles.css` — visual system, CSS illustrations, motion, responsive layouts, and the account/review dialogs
- `script.js` — fare updates, destination shortcuts, date validation, demo profile, trip request review, and account dashboard
- `README.md` — setup, demo flow, file guide, and AI workflow notes

## Important demo limitation

Account data and trip requests use browser `localStorage` so they persist in the same browser on the same device. They are not sent to a server or shared with staff. The sign-in is only a UI demonstration: do not use a real password or enter sensitive information. A production version would need secure authentication, server-side booking storage, and a real review/confirmation process.
