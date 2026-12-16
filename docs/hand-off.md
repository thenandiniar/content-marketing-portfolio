# Project handoff

## Architecture

```mermaid
flowchart LR
    Browser["Recruiter or creator browser"] --> Portfolio["Portfolio and resume"]
    Portfolio --> Campaign["Campaign overview and sample pages"]
    Campaign --> Assets["Article, artwork, worksheet, and calendar"]
    Portfolio --> Studio["Content Marketing Studio"]
    Studio --> Store["Browser-local research, plans, and analytics"]
    Studio --> Exports["Prompt, CSV report, and JSON backup"]
    Portfolio --> Media["Published reels and creator channels"]
```

The site is static. The studio calculates stage counts, lists dates from ideas, assembles review prompts, and generates exports from local browser data. Marketing evidence is manually entered and retains its reporting period and source reference. AI-assisted revision happens outside the app.

## Resume-ready project descriptions

- Built an independent B2B campaign for a SaaS team preparing for a first SOC 2 examination. Produced an evidence worksheet, SEO article, LinkedIn series, newsletter, explainer script, and 30-day calendar.
- Built a local browser-based content workspace covering research, hooks and scripts, scheduling, editing assets, and analytics. Implemented CSV reporting and an exportable prompt for AI-assisted review.
- Built a responsive content marketing portfolio presenting published creator work, campaign samples, a studio demo, and a downloadable ATS-friendly resume.

## Interview questions

**Why start the campaign with evidence ownership?** A broad checklist tells a reader what to prepare. The worksheet gives a team a task it can act on this week: assign ownership, identify the artifact, and confirm the period it covers.

**What would you measure first?** Track unique worksheet-download sessions and article sessions. Use the first cycle to establish a baseline and compare how referral channels contribute.

**Which parts of the studio use automation?** Pipeline counts, calendar organization, export generation, and prompt assembly are local. Evidence entry, editorial decisions, and publishing remain human steps.

**Why local storage?** The application demo runs without service accounts or paid APIs. Records stay in one browser profile. An authenticated, shared workspace would require a server and a reviewed access model.
