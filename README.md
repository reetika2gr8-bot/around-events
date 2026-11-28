# around.

A mobile-first web app for small neighbourhood meetups. Hosts create an event, approve who joins and check guests in at the door. Guests discover events nearby, join, chat and leave feedback.

It is built from the *NoBroker Final Task* Figma file, and its screens, flows and prototype transitions follow that file.

## Run it

```bash
npm install
npm run dev          # local dev server
npm run build        # static site in dist/ (used by GitHub Pages)
npm run build:single # one self-contained HTML file in dist-single/
```

Open it on a phone, or in a narrow desktop window, to get the full-screen layout. On a wide screen the app sits inside a device frame.

**Demo OTP:** `482916`. The code also arrives as an in-app SMS banner, and tapping the banner fills it in.

## Stack

- **React 19 + TypeScript + Vite**
- **Framer Motion** for screen transitions, sheets, toasts and micro-interactions
- **lucide-react** for icons
- The fonts are Bricolage Grotesque and Plus Jakarta Sans

The design tokens in `src/styles.css` come from the Figma variables.

## Motion

The transitions match the Figma prototype wiring:

| Interaction | Motion |
| --- | --- |
| Forward navigation | Push left, 320 ms ease-in-out |
| Back | Push right, 320 ms |
| Tab switch | Dissolve, 150 ms ease-out |
| Bottom sheets | 380 ms open (ease-out), 300 ms close; drag to dismiss |
| Button press | Scale 0.97, 80 ms |
| Success screens | Rise-in, then the check draws and confetti plays |

All motion respects `prefers-reduced-motion`.

## What's simulated

The app has no backend. State is saved in `localStorage`, and you can reset the demo from **Profile → Restart demo from onboarding**.

The following parts are scripted:

- **Payments:** the first UPI payment fails, so you see the retry state, and the second attempt succeeds.
- **Join requests:** a request you send is approved after about 9 seconds.
- **Host dashboard:** a new join request arrives a few seconds after you publish.
- **Check-in:** the first scan for Rahul fails, which shows the manual-verify sheet.
- **Face scan:** uses your camera if you allow it, and falls back to an animation if you don't.

The calendar (.ics) download, share/copy-link and the Google Maps directions link are real and work as expected.

## Photos

Event covers and people currently use illustrated placeholders. To use real photos, export them from Figma and put them in `src/assets/photos/` with these names. JPG, PNG and WebP all work, and each file is picked up automatically:

`games`, `sketch`, `badminton`, `pottery`, `outdoors`, `food`, `workshop`, `priya`, `riya`, `ananya`, `face`

## Deploying to GitHub Pages

`.github/workflows/deploy.yml` builds and publishes the site on every push to `main`.

You only need to set it up once: go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
