# Netflix Clone — TMDB Integrated (Client-side Demo)

This project fetches real posters, backdrops and trailers from **TMDB** (The Movie Database). It is a **client-side demo** — everything runs in your browser.


## API Replace If Required

const API_KEY = "YOUR_TMDB_API_KEY_HERE";
```

## How To Run

1. Unzip the project.
2. Open `index.html` in your browser (double-click). The page will contact TMDB and load posters/trailers.
3. For local server (recommended):
   - `python -m http.server 8000`
   - Open http://localhost:8000 in your browser.

## Notes & Limitations

- This demo uses TMDB client-side. 
- Some browsers block mixed content if you try to embed non-HTTPS resources — this project uses HTTPS TMDB and YouTube embeds.
- Trailers are YouTube embeds fetched via TMDB video endpoints.



