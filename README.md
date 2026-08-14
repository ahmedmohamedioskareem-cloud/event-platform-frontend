# Convene — Frontend (event-platform-frontend)

Vanilla JavaScript Single-Page Application for **Convene**, an event
management platform. No build step, no framework — plain ES modules,
`fetch()`, and the DOM.

## Stack

- HTML5 + CSS3 (no preprocessor)
- Vanilla JavaScript, loaded as native ES modules (`<script type="module">`)
- Talks to the [event-platform-backend](../event-platform-backend) REST API

## Getting started

This is a static site — it just needs to be served over HTTP (ES modules
don't work from `file://`). The backend expects the frontend to run at
`http://localhost:5500` (see `CLIENT_ORIGIN` in the backend's `.env`).

Any static server works, for example:

```bash
# from this folder
npx serve . -l 5500
# or, with the VS Code "Live Server" extension, set the port to 5500
```

Then open `http://localhost:5500` in a browser, with the backend API
running at `http://localhost:5000` (see the backend README).

> The API base URL is configured in `js/api.js` (`BASE_URL`). Update it
> if your backend runs on a different host or port.

## Project structure

```
index.html            # single HTML shell containing all four views
css/
  styles.css           # design system + all view styling
js/
  app.js               # central router: hash -> view loader
  router.js            # navigate() + hash parsing helper
  api.js               # fetch() wrapper around the backend REST API
  components/
    toast.js            # success/error toast notifications
    modal.js             # confirmation modal (used before deletes)
  views/
    dashboard.js         # platform stats overview
    events.js            # event catalogue with search & filters
    detail.js             # single event + attendees + registration
    create.js             # shared create/edit event form
```

## Views & routes

All navigation happens client-side via `location.hash` — there are no
full page reloads.

| Hash route            | View            | Notes                                  |
|------------------------|------------------|------------------------------------------|
| `#/dashboard`          | Dashboard        | Default route                             |
| `#/events`             | Events list      | Search + filter by category/location/date |
| `#/events/:id`         | Event detail     | Attendees, registration form              |
| `#/events/new`         | Create event     | Blank form                                |
| `#/events/:id/edit`    | Edit event       | Form pre-filled from the event            |

## Notes

- Deleting an event and cancelling a registration both go through a
  confirmation modal before the destructive `DELETE` request is sent.
- Field-level validation errors are shown inline, both for client-side
  checks and for structured `{ field, message }` errors returned by the
  API.
- Toast notifications cover every success and error state (dashboard load
  failures, event CRUD, registration, cancellation).
