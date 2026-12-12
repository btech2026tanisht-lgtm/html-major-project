const PAGE_SIZE = 10;
const DEBOUNCE_TIME = 400;

let allArticles = [];
let categories = ["All"];
let currentQuery = "";
let currentCategory = "All";
let currentPage = 1;
let timer = null;

const searchInput = document.getElementById("searchInput");
const categorySelect = document.getElementById("categorySelect");
const resetBtn = document.getElementById("resetBtn");
const statusText = document.getElementById("statusText");
const messageBox = document.getElementById("messageBox");
const articleList = document.getElementById("articleList");
const paginationEl = document.getElementById("pagination");

// wait 400ms after typing stops before running search
function debounce(fn, delay) {
  return function () {
    clearTimeout(timer);
    timer = setTimeout(fn, delay);
  };
}

// read q, cat, and page from URL
function readUrl() {
  const params = new URLSearchParams(window.location.search);
  currentQuery = (params.get("q") || "").trim();
  currentCategory = "All";

  const cat = (params.get("cat") || "").trim().toLowerCase();
  for (let i = 0; i < categories.length; i++) {
    if (categories[i].toLowerCase() === cat) {
      currentCategory = categories[i];
      break;
    }
  }

  const page = parseInt(params.get("page"), 10);
  currentPage = page >= 1 ? page : 1;
}

// save current filters and page in URL
function saveUrl(replace) {
  const params = new URLSearchParams();
  if (currentQuery !== "") params.set("q", currentQuery);
  if (currentCategory !== "All") params.set("cat", currentCategory);
  params.set("page", currentPage);

  const newUrl = "?" + params.toString();
  if (replace) {
    window.history.replaceState(null, "", newUrl);
  } else if (newUrl !== window.location.search) {
    window.history.pushState(null, "", newUrl);
  }
}

// show empty-result or error message box
function showMessage(title, text, btnText, onClick, isError) {
  messageBox.style.display = "block";
  messageBox.className = isError ? "message-box error" : "message-box";
  messageBox.innerHTML = "<h3>" + title + "</h3><p>" + text + "</p>";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = btnText;
  btn.onclick = onClick;
  messageBox.appendChild(btn);
}

function addPageBtn(label, page, disabled, active) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = label;
  btn.disabled = disabled;
  btn.className = active ? "page-btn active" : "page-btn";

  if (!disabled) {
    btn.onclick = function () {
      clearTimeout(timer);
      currentPage = page;
      render();
      saveUrl(false);
      window.scrollTo(0, 0);
    };
  }

  paginationEl.appendChild(btn);
}

// filter articles, show cards for current page, and build pagination
function render() {
  const query = currentQuery.toLowerCase();
  const filtered = [];

  for (let i = 0; i < allArticles.length; i++) {
    const a = allArticles[i];
    const okCategory = currentCategory === "All" || a.category === currentCategory;
    const okSearch =
      query === "" ||
      a.title.toLowerCase().includes(query) ||
      a.author.toLowerCase().includes(query);

    if (okCategory && okSearch) {
      filtered.push(a);
    }
  }

  const total = filtered.length;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  if (totalPages === 0) currentPage = 1;
  else if (currentPage > totalPages) currentPage = totalPages;

  searchInput.value = currentQuery;
  categorySelect.value = currentCategory;
  resetBtn.style.display = currentQuery !== "" || currentCategory !== "All" ? "inline-block" : "none";

  if (total === 0) {
    articleList.innerHTML = "";
    paginationEl.innerHTML = "";
    statusText.textContent = "0 articles found";
    showMessage(
      "No articles found",
      "Try a different search word or reset filters.",
      "Reset Filters",
      resetFilters,
      false
    );
    return;
  }

  messageBox.style.display = "none";
  const start = (currentPage - 1) * PAGE_SIZE;
  const end = Math.min(start + PAGE_SIZE, total);

  statusText.textContent =
    "Showing " + (start + 1) + "-" + end + " of " + total +
    " articles (Page " + currentPage + " of " + totalPages + ")";

  let html = "";
  for (let i = start; i < end; i++) {
    const a = filtered[i];
    html +=
      '<div class="card">' +
        '<div class="card-top"><span class="tag">' + a.category + "</span>" + a.date + " · #" + a.id + "</div>" +
        "<h2>" + a.title + "</h2>" +
        "<p>" + a.summary + "</p>" +
        '<p class="author">By ' + a.author + "</p>" +
      "</div>";
  }
  articleList.innerHTML = html;

  paginationEl.innerHTML = "";
  addPageBtn("Previous", currentPage - 1, currentPage <= 1, false);
  for (let p = 1; p <= totalPages; p++) {
    addPageBtn(String(p), p, p === currentPage, p === currentPage);
  }
  addPageBtn("Next", currentPage + 1, currentPage >= totalPages, false);
}

function resetFilters() {
  clearTimeout(timer);
  currentQuery = "";
  currentCategory = "All";
  currentPage = 1;
  render();
  saveUrl(false);
}

// load JSON once when page opens
async function loadArticles() {
  statusText.textContent = "Loading articles...";
  messageBox.style.display = "none";

  try {
    const res = await fetch("data/articles.json");
    if (!res.ok) throw new Error("HTTP " + res.status);
    allArticles = await res.json();

    categories = ["All"];
    categorySelect.innerHTML = '<option value="All">All Categories</option>';
    for (let i = 0; i < allArticles.length; i++) {
      const cat = allArticles[i].category;
      if (!categories.includes(cat)) {
        categories.push(cat);
        const opt = document.createElement("option");
        opt.value = cat;
        opt.textContent = cat;
        categorySelect.appendChild(opt);
      }
    }

    readUrl();
    render();
    saveUrl(true);
  } catch (err) {
    statusText.textContent = "Failed to load articles";
    showMessage(
      "Could not load archive",
      "Error loading data (" + err.message + "). Run a local server and click Retry.",
      "Retry",
      loadArticles,
      true
    );
  }
}

// events
searchInput.addEventListener("input", debounce(function () {
  const text = searchInput.value.trim();
  if (text === currentQuery) return;
  currentQuery = text;
  currentPage = 1;
  render();
  saveUrl(false);
}, DEBOUNCE_TIME));

categorySelect.addEventListener("change", function () {
  clearTimeout(timer);
  currentQuery = searchInput.value.trim();
  currentCategory = categorySelect.value;
  currentPage = 1;
  render();
  saveUrl(false);
});

resetBtn.addEventListener("click", resetFilters);

window.addEventListener("popstate", function () {
  clearTimeout(timer);
  if (allArticles.length === 0) return;
  readUrl();
  const pageBefore = currentPage;
  render();
  if (currentPage !== pageBefore) saveUrl(true);
});

loadArticles();
