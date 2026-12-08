# Personal Website with AI Chatbot

**Live site:** https://personalwebsite-viviancpsc.vercel.app

My personal website, built and deployed on Vercel. Visitors can chat with an AI assistant about my background, explore my experience as a knowledge graph, and book a 1:1 call with me.

## Features

- **AI chatbot**: answers visitor questions about my experience. It runs `gpt-oss-120b` through the Groq API and answers only from a curated profile, with per-IP rate limiting.
- **Knowledge graph**: an interactive network graph of my experience and skills, built with Highcharts.
- **1:1 call booking**: visitors pick a free one-hour slot (Mon–Fri, Singapore time, at least 24 hours ahead). Slots are claimed first-come, first-served with Redis `SET NX`, so two people cannot book the same time.
- **Self-service links**: after booking, each visitor gets a private link to view or cancel their booking. Only a hash of the link's token is stored.
- **Telegram notifications**: I get a Telegram message for each new booking. A failed notification never blocks the booking.
- **Admin page**: a password-protected page where I can list bookings, update their status (pending, confirmed, completed) and cancel them. Wrong passwords are rate-limited.
- **Privacy by default**: booking data expires automatically 30 days after the call.

## Tech stack

- **Frontend:** HTML, CSS, JavaScript, Highcharts
- **Backend:** Vercel Serverless Functions (Node.js)
- **Data:** Upstash Redis (REST API)
- **Integrations:** Groq API (`gpt-oss-120b`), Telegram Bot API

## Project structure

```
index.html            Main site: about, experience, knowledge graph, chatbot, booking
admin.html            Admin page for managing bookings
css/                  Stylesheets (style.css for the site, admin.css for the admin page)
js/                   Front-end scripts (main.js for the site, admin.js for the admin page)
images/               Photos, badges and the chatbot avatar
api/chat.js           POST /api/chat: AI chatbot
api/slots.js          GET /api/slots: bookable times and availability
api/bookings.js       POST/GET/DELETE /api/bookings: create, view and cancel a booking
api/admin/bookings.js GET/PATCH/DELETE /api/admin/bookings: admin booking management
api/_lib/             Shared booking rules, Redis client and Telegram notifications
```

## Configuration

Secrets are set as Vercel environment variables and are never committed:

| Variable | Purpose |
|---|---|
| `GROQ_API_KEY` | Groq API key for the chatbot |
| `GROQ_MODEL` | Optional; defaults to `openai/gpt-oss-120b` |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis connection |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Booking notifications |
| `ADMIN_PASSWORD` | Admin page password |
