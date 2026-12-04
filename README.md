# TOXIC PREMIUM Panel — Vercel Demo

Responsive HTML/CSS/JavaScript starter UI for Vercel static hosting.

## Included in this update
- Original white TOXIC PREMIUM dashboard design retained.
- Plan selector with 1 Hour FREE, 5 Hours FREE, 12 Hours ₹50, 1 Day ₹100, 3 Days ₹200, 7 Days ₹500, 15 Days ₹800, 1 Month ₹1,500, and Full Season ₹2,800.
- Custom key prefix field and CREATE MY KEY button.
- Keys are labelled Single Device (device limit: 1) in the demo UI.
- Owner-side demo block/unblock controls and key list.

## Deploy to Vercel
1. Upload this folder to a GitHub repository.
2. Sign in at https://vercel.com and choose Add New → Project.
3. Import the repository. Framework preset: Other; Build command: leave blank; Output directory: `.`.
4. Deploy.

## Important security limitation
This remains a **front-end demo**, not a production license server. Demo keys are generated in browser JavaScript and are not securely stored or validated. The Single Device label and limit are UI metadata only; they do not enforce device binding. Real single-device enforcement requires a backend database/API, authenticated owner permissions, and an Android app that registers a device identity and verifies each key server-side. Do not use this demo to store passwords or enforce real access.
