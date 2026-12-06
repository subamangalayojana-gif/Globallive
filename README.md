# GlobalLive — GitHub Pages starter

A responsive, dark-theme **adult-only live-platform UI prototype**. It is a static demo, not a production adult streaming service.

## Included
- 18+ confirmation screen (not legally sufficient age verification)
- Discover and creator directory pages
- Demo login / creator applicant account using browser local storage
- Simulated room preview, gifts and 80/20 demo split
- Creator studio and sample admin overview
- Responsive mobile layout

## Important limitations
GitHub Pages hosts static files only. This project does **not** include:
- Real user authentication or secure password storage
- Real-time camera/video streaming or live chat
- A server-side database
- Real token purchases, donations, withdrawals or payouts
- Legally compliant age/identity verification
- Production moderation, consent records, reporting or takedown systems

Do not collect real user data or money with this prototype. Before a public launch, obtain legal advice for every target country, confirm that your hosting and payment providers permit the intended content, implement robust age and identity verification, verify performer consent and records, and build staffed moderation and safety operations.

## Publish on GitHub Pages
1. Create a new **public** GitHub repository, for example `globallive`.
2. Upload `index.html`, `styles.css`, `app.js`, this `README.md`, and the `.github` folder.
3. Open repository **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish. Your site URL will appear in Settings → Pages.

The included GitHub Actions workflow can also deploy the static site when you push to `main`.

## Customize
- Change the displayed brand name in `index.html`.
- Edit sample creator profiles in `app.js` (`sampleRooms`).
- Adjust the demo creator share in `app.js` where `value*.8` is used.
- Change colors and layout in `styles.css`.

## Production architecture (later)
Use a proper application backend and database, a dedicated low-latency streaming provider, secure authentication, server-side token accounting, payment provider approval for adult content, age/identity verification, moderation tooling, audit logs, and region-specific legal review. Never trust client-side balances or local storage for real money.
