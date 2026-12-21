# Campus Tech Forum — SKCET

A student-led engineering forum portal for Sri Krishna College of Engineering and Technology (SKCET). Built with static HTML, Tailwind CSS, vanilla ES modules, Supabase, and Vercel.

## Features

- **Landing Portal (`index.html`):** Responsive hero with live Supabase metrics (members, collaborators, approved projects), shimmer skeleton loaders, mobile drawer navigation, and a `Ctrl + K` command palette.
- **Member Registration (`register.html`):** Quick signup collecting college details plus optional profile photo (center-cropped and compressed client-side), LinkedIn, and GitHub links.
- **Digital Member Card (`id-card.html`):** Interactive tiltable card showing member details, SKCET branding, uploaded photo (or monogram initials fallback), optional social links, shareable URL copy, and high-res PNG download via `html-to-image`.
- **Events & Admissions (`events.html`):** Season waitlist for upcoming workshops, live RSVP modal once events are published, and a Register Number admission status checker.
- **Project Showcase (`showcase.html`):** Filterable gallery of member-built hardware, EDA, AI, and software projects with an admin-moderated submission modal.
- **Admin Console (`admin.html`):** Organizer workspace for searching members, exporting CSVs, publishing/toggling events, admitting RSVPs, managing collaborators, and approving showcase projects.

## Tech Stack

- **Frontend:** HTML5, Tailwind CSS (CDN), Vanilla JavaScript (ES Modules)
- **Backend / Database:** Supabase (PostgreSQL + client SDK)
- **Hosting:** Vercel
- **Shared UI (`js/ui.js`):** Scroll progress bar, toast notifications, mobile menu toggle, `Ctrl + K` command palette, and HTML/URL escaping helpers

## Project Structure

```text
campus-forum/
├── assets/
│   ├── skcet.png          # College logo & favicon
│   └── siemens-logo.png   # Reserved for ecosystem/event use
├── js/
│   ├── supabase.js        # Supabase client configuration
│   ├── ui.js              # Shared navigation, toasts & command palette
│   └── hero3d.js          # Hero canvas animation
├── index.html
├── register.html
├── id-card.html
├── events.html
├── showcase.html
├── admin.html
└── README.md
```

## Supabase Tables

Create these tables in your Supabase project before running the portal:

- `members` — member directory (`member_code`, `full_name`, `reg_no`, `email`, `department`, `year`, `primary_track`, `role`, `photo_url`, `linkedin_url`, `github_url`)
- `collaborators` — ecosystem cards shown on the homepage (`name`, `description`, `logo_url`)
- `events` — published and draft workshops (`title`, `description`, `track`, `event_date`, `venue`, `capacity`, `is_published`)
- `event_registrations` — event RSVPs with `pending` / `admitted` / `waitlisted` status
- `event_waitlist` — pre-launch Season 01 priority waitlist
- `projects` — member showcase submissions with `pending` / `approved` / `rejected` status

## Run Locally

From inside `campus-forum/`:

```bash
python -m http.server 3000
```

Open `http://localhost:3000` in your browser.

## Deployment (Vercel)

1. Push this folder to GitHub.
2. Import the repository at [vercel.com/new](https://vercel.com/new) with **Framework Preset** set to **Other**.
3. After deployment, update the `og:image` meta tag in `index.html` to point to your live `assets/og-banner.png` URL for WhatsApp and LinkedIn previews.

## Security Note

This initial version uses a client-side organizer passcode in `admin.html` and prototype Row Level Security (RLS) policies. Before wide public rollout, move organizer actions behind Supabase Auth and tighten RLS policies so only authenticated admins can modify events, admissions, or member records.
