# Pagewise - Paginated Article Archive

Pagewise is a client-side magazine archive built with HTML, CSS, and vanilla JavaScript. It loads 75 articles from JSON once into memory, shows 10 articles per page, supports 400 ms debounced searching and category filtering, and keeps the current state synchronized with the URL using `URLSearchParams` and the History API (`pushState`, `replaceState`, `popstate`).

## Features

- Loads `data/articles.json` once using `fetch()` with `async/await`.
- Shows 10 article cards per page with `Previous`, numbered page buttons, and `Next` (disabling buttons that do not apply and marking the current page).
- Searches by article title or author after a 400 ms debounce (`setTimeout` / `clearTimeout`).
- Combines search text and category filter, recalculates page count after each change, and resets to page 1 when filters change.
- Clamps out-of-range page numbers (e.g., `?page=99`) to the last valid page.
- Syncs state to URL query parameters (`?q=...&cat=...&page=...`) and restores views on page load and browser Back/Forward (`popstate`) without page reloads.
- Shows friendly messages for no matching results and failed data loads (with a **Retry** button).

## Files

- `index.html` — Page layout, search input, category select, message box, article grid, and pagination bar
- `styles.css` — Hand-coded responsive styling (2-column desktop grid, 1-column mobile layout)
- `app.js` — Data loading, debounce, filtering, pagination, and History API sync
- `data/articles.json` — 75 articles (`id`, `title`, `author`, `category`, `date`, `summary`)
- `PROJECT_EXPLANATION.md` — Beginner-friendly explanation of all components

## Running Locally

Because browsers block `fetch()` on `file://` URLs, serve the folder using a local HTTP server (or VS Code Live Server):

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/` or test a shared link like `http://localhost:8000/?q=css&cat=Design&page=2`.

## Analytical Questions

### Task 13: What is the effect of debouncing on the number of function calls and why does it matter for large lists?

Debouncing reduces a burst of keystrokes into a single function call that runs only after the user stops typing for the delay period (400 ms). Without debouncing, typing a 12-character word triggers 12 separate filter loops, DOM re-renders, and URL history updates. On large lists (hundreds or thousands of articles), filtering and re-rendering on every keystroke wastes CPU work, slows down typing responsiveness, and floods browser history with partial words.

### Task 14: What is the difference between `pushState` and `replaceState`, and when did you use each?

- `history.pushState()` adds a **new** entry to the browser's history stack so the user can press the Back button to return to the previous state.
- `history.replaceState()` **replaces** the current history entry without adding a new one.

In `app.js`, `replaceState` is used on initial page load (`saveUrl(true)`) to normalize the starting URL (e.g., adding `?page=1`) and whenever an out-of-range `page` number is clamped to the last valid page. `pushState` (`saveUrl(false)`) is used when the user changes the search, picks a category, clicks a page button, or resets filters so Back and Forward navigation steps through their real views.

### Task 15: Why do you need to reset the page number to 1 when the search text changes?

Changing the search text creates a new, usually smaller list of matching articles. If the reader was on page 5 of all articles and then searched for `"css"` (which only has 2 pages), staying on page 5 would be past the end of the results and wouldn't show the top matches. Resetting `currentPage = 1` keeps the page number valid and starts the reader at the beginning of the new results.
