# Grocapitus Redesign

A modern redesign concept for [grocapitus.com](https://grocapitus.com/), the site of Grocapitus Investments, a data-driven commercial real estate investment firm.

Built as a spec pitch to show what a refreshed, premium, investor-focused site could look like. All copy, stats, team info, and testimonials come from the real Grocapitus site. Nothing is invented.

## Stack

- Plain HTML, CSS, and vanilla JavaScript. No frameworks, no build step.
- Single self-contained page with inline styles and scripts.
- Subtle scroll reveals via IntersectionObserver, with prefers-reduced-motion support.
- Fully responsive and accessible (semantic landmarks, alt text, focus states).

## Run locally

Open `index.html` in a browser, or serve it:

```
python3 -m http.server 8000
```

Then visit http://localhost:8000

## Deploy

Deployed with GitHub Pages from the main branch root. Any push to main updates the live site.

## Notes

Forms and CTAs link to the real Grocapitus contact channels (phone, email). No backend is connected.
