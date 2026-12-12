# Pagewise — Complete Explanation Guide

This guide explains every file, HTML tag, CSS rule, and JavaScript function in the current code (`index.html`, `styles.css`, and `app.js`) in simple words.

---

## 1. Files in This Folder

- **`index.html`**: The webpage structure (heading, search box, category dropdown, status line, message box, article container, page buttons).
- **`styles.css`**: Simple styling (page colors, 2-column card grid on desktop, 1-column on mobile, active/disabled pagination buttons).
- **`app.js`**: All JavaScript logic (`fetch`, 400 ms debounce, filtering, pagination, and URL history sync).
- **`data/articles.json`**: 75 magazine articles (`id`, `title`, `author`, `category`, `date`, `summary`).
- **`README.md`**: Setup notes and answers to Tasks 13–15.

---

## 2. HTML (`index.html`)

- **`.container`**: Centers the whole page with a max width of `860px`.
- **`<h1>` & `.subtitle`**: Shows `Pagewise Article Archive` and `Browse articles by title, author, or category.`.
- **`.controls`**:
  - **`#searchInput`**: Text input for searching by title or author.
  - **`#categorySelect`**: Dropdown menu starting with `All Categories`; JavaScript fills in the categories from `data/articles.json`.
  - **`#resetBtn`**: Starts hidden (`style="display: none;"`); appears when a search or category filter is active.
- **`#statusText` (`.status`)**: Shows how many articles matched and the current page (for example, `Showing 1-10 of 75 articles (Page 1 of 8)`).
- **`#messageBox` (`.message-box`)**: Starts hidden (`style="display: none;"`); displays either a "No articles found" box (`Reset Filters`) or an error box (`Retry`) if `fetch()` fails.
- **`#articleList` (`.articles`)**: Empty container where JavaScript places the 10 `.card` elements for the current page.
- **`#pagination` (`.pagination`)**: Empty container where JavaScript builds `Previous`, numbered buttons, and `Next`.
- **`<script src="app.js"></script>`**: Placed at the bottom of `<body>` so all HTML elements exist before `app.js` runs.

---

## 3. CSS (`styles.css`)

- **Page & Typography**: Uses `Arial, sans-serif`, `#f9f9f9` background, and `#222` text color.
- **`.controls`**: Uses Flexbox (`display: flex; gap: 8px; flex-wrap: wrap;`) so the search box stretches (`flex: 1`) while the dropdown and Reset button fit neatly beside it.
- **`.articles` & `.card`**:
  - `.articles` uses CSS Grid (`grid-template-columns: 1fr 1fr`) so 10 cards appear as 5 rows of 2 cards.
  - Each `.card` has a white `#fff` background, `1px solid #ccc` border, `.card-top` (with blue `.tag` category badge + date/id), `<h2>` title, `<p>` summary, and `.author` line.
- **`.message-box` & `.message-box.error`**: Centered box for empty results, or light red (`#fff0f0`) box for fetch errors, with a blue `#0066cc` action button.
- **`.page-btn`, `.page-btn.active`, `.page-btn:disabled`, `.page-btn.active:disabled`**:
  - Highlights the active page in blue (`#0066cc`) and keeps it blue even while `disabled`.
  - Greys out non-applicable `Previous` / `Next` buttons (`#eee` background, `#999` text).
- **`@media (max-width: 600px)`**: On small screens, switches `.articles` to `1fr` (1 column) and makes `.controls select` full-width.

---

## 4. JavaScript (`app.js`)

### Global Variables & DOM Elements
- `PAGE_SIZE = 10` and `DEBOUNCE_TIME = 400`: Constants for items per page and typing wait time.
- `allArticles = []`: Stores all 75 articles in memory after `loadArticles()` runs once.
- `categories = ["All"]`: Stores `"All"` plus unique categories found in `allArticles`.
- `currentQuery`, `currentCategory`, `currentPage`: Current search text, selected category, and page number.
- `timer = null`: Stores the `setTimeout` ID used to debounce search typing.
- `searchInput`, `categorySelect`, `resetBtn`, `statusText`, `messageBox`, `articleList`, `paginationEl`: References to HTML elements fetched with `document.getElementById(...)`.

### Functions
1. **`debounce(fn, delay)`**: Calls `clearTimeout(timer)` and starts a new `setTimeout(fn, delay)` so the search runs only after the user stops typing for 400 ms.
2. **`readUrl()`**: Uses `new URLSearchParams(window.location.search)` to read `q`, `cat`, and `page` from the URL, matching `cat` case-insensitively against `categories` and ensuring `currentPage >= 1`.
3. **`saveUrl(replace)`**: Builds `?q=...&cat=...&page=...` with `URLSearchParams`:
   - Calls `window.history.replaceState(...)` when `replace` is `true` (initial page load or clamping an out-of-range page).
   - Calls `window.history.pushState(...)` when `replace` is `false` and the URL changed (user search, category, page click, or reset).
4. **`showMessage(title, text, btnText, onClick, isError)`**: Shows `#messageBox` (`style.display = "block"`), sets the `<h3>` and `<p>`, and appends a `<button>` with the given `onClick` handler (`Reset Filters` or `Retry`).
5. **`addPageBtn(label, page, disabled, active)`**: Creates one pagination `<button>`, marks the current page with `class="page-btn active"` and `disabled = true`, and jumps to `page` when clicked.
6. **`render()`**:
   - Filters `allArticles` by checking both `currentCategory` and whether `currentQuery` appears in `title` or `author`.
   - Calculates `totalPages = Math.ceil(total / PAGE_SIZE)` and clamps out-of-range `currentPage` values to the last valid page.
   - Syncs `searchInput.value`, `categorySelect.value`, and `#resetBtn` visibility.
   - If `total === 0`, clears `#articleList` and `#pagination`, sets `statusText` to `"0 articles found"`, and calls `showMessage(...)`.
   - Otherwise hides `#messageBox` (`style.display = "none"`), updates `#statusText`, builds the 10 `.card` elements directly from `filtered[start..end]`, and builds `Previous`, numbered buttons, and `Next` with `addPageBtn(...)`.
7. **`resetFilters()`**: Clears `timer`, resets `currentQuery = ""`, `currentCategory = "All"`, `currentPage = 1`, and calls `render()` and `saveUrl(false)`.
8. **`loadArticles()`**: Async function that calls `await fetch("data/articles.json")`. On success, saves `allArticles`, collects unique categories and adds `<option>` elements to `#categorySelect`, calls `readUrl()`, `render()`, and `saveUrl(true)`. On failure, shows `#messageBox` in error mode with a **Retry** button.

### Event Listeners
- **`searchInput` (`"input"`)**: Wrapped with `debounce(..., DEBOUNCE_TIME)` so typing waits 400 ms before updating `currentQuery`, resetting `currentPage = 1`, and calling `render()` and `saveUrl(false)`.
- **`categorySelect` (`"change"`)**: Clears `timer`, reads `searchInput.value.trim()`, sets `currentCategory = categorySelect.value`, resets `currentPage = 1`, and calls `render()` and `saveUrl(false)`.
- **`resetBtn` (`"click"`)**: Calls `resetFilters()`.
- **`window` (`"popstate"`)**: Clears `timer`, reads the restored URL with `readUrl()`, and calls `render()` when the browser Back or Forward button is pressed.

---

## 5. Running the Project

Because browsers block `fetch("data/articles.json")` on `file://` URLs, serve the folder over HTTP (for example `python3 -m http.server 8080` and open `http://localhost:8080/`, or use VS Code **Live Server**).
