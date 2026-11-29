"use strict";

const CATEGORIES = [
  { name: "Documents", color: "orange", extensions: ["pdf", "doc", "docx", "odt", "rtf", "txt", "md", "csv", "xls", "xlsx", "ppt", "pptx"] },
  { name: "Images", color: "yellow", extensions: ["jpg", "jpeg", "png", "gif", "webp", "bmp", "svg", "heic", "tif", "tiff"] },
  { name: "Video", color: "green", extensions: ["mp4", "mov", "mkv", "avi", "wmv", "webm"] },
  { name: "Audio", color: "teal", extensions: ["mp3", "wav", "flac", "aac", "m4a", "ogg"] },
  { name: "Archives", color: "blue", extensions: ["zip", "7z", "rar", "tar", "gz"] },
  { name: "Code", color: "violet", extensions: ["py", "js", "ts", "html", "css", "json", "xml", "yml", "yaml", "cs", "java", "cpp", "h", "sql"] },
  { name: "Other", color: "sienna", extensions: [] }
];

const folderButton = document.querySelector("#choose-folder");
const folderName = document.querySelector("#folder-name");
const categoryTabs = document.querySelector("#category-tabs");
const searchInput = document.querySelector("#search");
const fileRows = document.querySelector("#file-rows");
const tableWrap = document.querySelector("#table-wrap");
const emptyState = document.querySelector("#empty-state");
const emptyTitle = document.querySelector("#empty-title");
const emptyCopy = document.querySelector("#empty-copy");
const visibleCount = document.querySelector("#visible-count");
const selectVisible = document.querySelector("#select-visible");
const applyButton = document.querySelector("#apply-moves");
const rescanButton = document.querySelector("#rescan");
const selectionCount = document.querySelector("#selection-count");
const actionHint = document.querySelector("#action-hint");
const liveStatus = document.querySelector("#live-status");
const browserNotice = document.querySelector("#browser-notice");
const errorNotice = document.querySelector("#error-notice");
const noResults = document.querySelector("#no-results");
const dialog = document.querySelector("#confirm-dialog");
const confirmCopy = document.querySelector("#confirm-copy");
const confirmApply = document.querySelector("#confirm-apply");
const rulesList = document.querySelector("#rules-list");

let rootHandle = null;
let entries = [];
let activeCategory = "All files";
let isApplying = false;
let scanState = "unselected";

function extensionOf(name) {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
}

function categoryFor(name) {
  const extension = extensionOf(name);
  return CATEGORIES.find((category) => category.extensions.includes(extension)) || CATEGORIES[CATEGORIES.length - 1];
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

function setStatus(message) {
  liveStatus.textContent = message;
}

function showError(message) {
  errorNotice.textContent = message;
  errorNotice.hidden = false;
  setStatus(message);
}

function clearError() {
  errorNotice.textContent = "";
  errorNotice.hidden = true;
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function buildRules() {
  for (const category of CATEGORIES) {
    const item = makeElement("div", "rule-item");
    const title = makeElement("strong", "", category.name);
    const extensions = category.extensions.length
      ? category.extensions.map((extension) => `.${extension}`).join(", ")
      : "Files without a listed extension";
    item.append(title, makeElement("span", "", extensions));
    rulesList.append(item);
  }
}

function renderTabs() {
  categoryTabs.replaceChildren();
  const tabs = [{ name: "All files", color: "all" }, ...CATEGORIES];
  for (const category of tabs) {
    const count = category.name === "All files"
      ? entries.length
      : entries.filter((entry) => entry.category === category.name).length;
    const button = makeElement("button", "category-tab");
    button.type = "button";
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", String(activeCategory === category.name));
    button.setAttribute("data-color", category.color);
    button.append(document.createTextNode(category.name));
    const countText = makeElement("span", "tab-count", String(count));
    button.append(countText);
    button.addEventListener("click", () => {
      activeCategory = category.name;
      render();
    });
    categoryTabs.append(button);
  }
}

function visibleEntries() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  return entries.filter((entry) => {
    const categoryMatches = activeCategory === "All files" || entry.category === activeCategory;
    const queryMatches = !query
      || entry.name.toLocaleLowerCase().includes(query)
      || entry.category.toLocaleLowerCase().includes(query)
      || entry.reason.toLocaleLowerCase().includes(query);
    return categoryMatches && queryMatches;
  });
}

function eligibleEntries(items) {
  return items.filter((entry) => !entry.moved && !entry.conflict && !entry.failed);
}

function renderRow(entry) {
  const row = document.createElement("tr");
  const checkCell = document.createElement("td");
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = entry.selected;
  checkbox.disabled = entry.moved || entry.conflict || entry.failed || isApplying;
  checkbox.setAttribute("aria-label", `Select ${entry.name}`);
  checkbox.addEventListener("change", () => {
    entry.selected = checkbox.checked;
    updateSummary();
  });
  checkCell.append(checkbox);

  const nameCell = document.createElement("td");
  const name = makeElement("div", "file-name", entry.name);
  name.title = entry.name;
  const meta = makeElement("div", "file-meta", `${extensionOf(entry.name).toUpperCase() || "NO EXTENSION"} file`);
  nameCell.append(name, meta);

  const destinationCell = document.createElement("td");
  const destination = document.createElement("select");
  destination.className = "destination-select";
  destination.setAttribute("aria-label", `Destination for ${entry.name}`);
  destination.disabled = entry.moved || entry.failed || isApplying;
  for (const category of CATEGORIES) {
    const option = document.createElement("option");
    option.value = category.name;
    option.textContent = category.name;
    option.selected = category.name === entry.destination;
    destination.append(option);
  }
  destination.addEventListener("change", async () => {
    entry.destination = destination.value;
    entry.reason = entry.destination === entry.category
      ? ruleReason(entry.name)
      : `Changed from ${entry.category}`;
    entry.conflict = await destinationExists(rootHandle, entry.destination, entry.name);
    if (entry.conflict) {
      entry.selected = false;
      showError(`${entry.name} already exists in ${entry.destination}. Choose another destination or leave it unchanged.`);
    } else {
      clearError();
    }
    render();
  });
  destinationCell.append(destination);

  const reasonCell = makeElement("td", "reason", entry.reason);
  const sizeCell = makeElement("td", "file-size", formatSize(entry.size));
  const statusCell = document.createElement("td");
  const statusText = entry.moved
    ? "Moved"
    : entry.conflict
      ? "Name conflict"
      : entry.failed
        ? "Move failed"
        : "Ready to review";
  const status = makeElement("span", `status${entry.conflict ? " status-conflict" : ""}${entry.failed ? " status-failed" : ""}${entry.moved ? " status-moved" : ""}`, statusText);
  if (entry.error) status.title = entry.error;
  statusCell.append(status);
  if (entry.error) {
    const detail = makeElement("div", "file-meta", entry.error);
    statusCell.append(detail);
  }
  row.append(checkCell, nameCell, destinationCell, reasonCell, sizeCell, statusCell);
  return row;
}

function render() {
  renderTabs();
  rescanButton.hidden = !rootHandle;
  const visible = visibleEntries();
  fileRows.replaceChildren(...visible.map(renderRow));
  noResults.hidden = visible.length > 0 || entries.length === 0;
  tableWrap.hidden = entries.length === 0;
  emptyState.hidden = entries.length > 0;
  if (scanState === "unselected") {
    emptyTitle.textContent = "Start with a folder";
    emptyCopy.textContent = "Select a folder to preview file-type suggestions.";
  } else if (scanState === "scanning") {
    emptyTitle.textContent = "Scanning this folder";
    emptyCopy.textContent = "Reading names and sizes in this folder.";
  } else if (scanState === "ready") {
    emptyTitle.textContent = "No files found here";
    emptyCopy.textContent = "No files at this level. Choose another folder or scan again.";
  } else {
    emptyTitle.textContent = "No files to show";
    emptyCopy.textContent = "Read the error above, then rescan or choose another folder.";
  }
  searchInput.disabled = entries.length === 0;
  selectVisible.disabled = eligibleEntries(visible).length === 0 || isApplying;
  const eligibleVisible = eligibleEntries(visible);
  selectVisible.checked = eligibleVisible.length > 0 && eligibleVisible.every((entry) => entry.selected);
  visibleCount.textContent = scanState === "scanning"
    ? "Scanning folder…"
    : entries.length === 0
      ? "Choose a folder to start"
      : `${visible.length} of ${entries.length} files shown`;
  updateSummary();
}

function updateSummary() {
  const selected = entries.filter((entry) => entry.selected && !entry.moved && !entry.conflict && !entry.failed);
  if (!rootHandle) {
    selectionCount.textContent = "No folder selected";
    actionHint.textContent = "Choose a folder to preview suggested moves.";
    applyButton.disabled = true;
    applyButton.textContent = "Review and apply moves";
    return;
  }
  if (scanState === "scanning") {
    selectionCount.textContent = "Scanning folder";
    actionHint.textContent = "Reading file names and sizes.";
    applyButton.disabled = true;
    applyButton.textContent = "Review and apply moves";
    return;
  }
  if (scanState === "error") {
    selectionCount.textContent = "Scan incomplete";
    actionHint.textContent = "Resolve the error above, then scan again.";
    applyButton.disabled = true;
    applyButton.textContent = "Review and apply moves";
    return;
  }
  if (entries.length === 0) {
    selectionCount.textContent = "No files to organize";
    actionHint.textContent = "This folder has no files at its top level.";
    applyButton.disabled = true;
    applyButton.textContent = "Review and apply moves";
    return;
  }
  selectionCount.textContent = selected.length === 1 ? "1 file selected" : `${selected.length} files selected`;
  actionHint.textContent = selected.length
    ? "Review the destinations before applying."
    : "Select the files you want to move.";
  applyButton.disabled = selected.length === 0 || isApplying;
  applyButton.textContent = selected.length ? `Review and apply ${selected.length} ${selected.length === 1 ? "move" : "moves"}` : "Review and apply moves";
}

function ruleReason(name) {
  const extension = extensionOf(name);
  return extension ? `.${extension} file type` : "No listed extension";
}

async function destinationExists(directoryHandle, category, fileName) {
  let destination;
  try {
    destination = await directoryHandle.getDirectoryHandle(category);
  } catch (error) {
    if (error.name === "NotFoundError") return false;
    throw error;
  }
  try {
    await destination.getFileHandle(fileName);
    return true;
  } catch (error) {
    if (error.name === "NotFoundError") return false;
    throw error;
  }
}

async function scanFolder() {
  if (!rootHandle) return;
  clearError();
  entries = [];
  activeCategory = "All files";
  searchInput.value = "";
  scanState = "scanning";
  render();
  visibleCount.textContent = "Scanning folder…";
  setStatus("Scanning files directly inside the selected folder.");

  try {
    for await (const [name, handle] of rootHandle.entries()) {
      if (handle.kind !== "file") continue;
      const file = await handle.getFile();
      const category = categoryFor(name);
      const conflict = await destinationExists(rootHandle, category.name, name);
      entries.push({
        name,
        handle,
        size: file.size,
        category: category.name,
        destination: category.name,
        reason: ruleReason(name),
        selected: !conflict,
        conflict,
        moved: false,
        failed: false,
        error: ""
      });
    }
    entries.sort((left, right) => left.name.localeCompare(right.name, undefined, { sensitivity: "base" }));
    scanState = "ready";
    render();
    const conflicts = entries.filter((entry) => entry.conflict).length;
    const message = conflicts
      ? `Found ${entries.length} files. ${conflicts} name conflict${conflicts === 1 ? " was" : "s were"} excluded from selection.`
      : `Found ${entries.length} files. Review each suggested destination before moving anything.`;
    setStatus(message);
  } catch (error) {
    entries = [];
    scanState = "error";
    render();
    showError(`Could not scan this folder: ${error.message}`);
  }
}

async function chooseFolder() {
  if (typeof window.showDirectoryPicker !== "function"
      || typeof FileSystemFileHandle === "undefined"
      || typeof FileSystemFileHandle.prototype.move !== "function") {
    showError("Folder access is unavailable in this browser. Open this app in a current version of Microsoft Edge or Google Chrome.");
    return;
  }
  try {
    const selected = await window.showDirectoryPicker({ mode: "readwrite" });
    rootHandle = selected;
    folderName.textContent = selected.name;
    rescanButton.disabled = false;
    await scanFolder();
  } catch (error) {
    if (error.name === "AbortError") {
      setStatus("Folder selection cancelled. No files were changed.");
      return;
    }
    showError(`Could not open the selected folder: ${error.message}`);
  }
}

function openConfirmation() {
  const selected = entries.filter((entry) => entry.selected && !entry.moved && !entry.conflict && !entry.failed);
  const destinations = [...new Set(selected.map((entry) => entry.destination))];
  confirmCopy.textContent = `${selected.length} ${selected.length === 1 ? "file" : "files"} will move into ${destinations.join(", ")} inside ${rootHandle.name}.`;
  confirmApply.disabled = false;
  dialog.showModal();
}

async function applyMoves() {
  if (!rootHandle || typeof FileSystemFileHandle === "undefined" || typeof FileSystemFileHandle.prototype.move !== "function") {
    showError("Safe file moving is not supported by this browser. Use an up-to-date version of Microsoft Edge or Google Chrome.");
    return;
  }
  const selected = entries.filter((entry) => entry.selected && !entry.moved && !entry.conflict && !entry.failed);
  if (selected.length === 0) return;

  isApplying = true;
  render();
  let moved = 0;
  const failures = [];
  setStatus(`Moving ${selected.length} ${selected.length === 1 ? "file" : "files"}…`);

  for (const entry of selected) {
    try {
      if (await destinationExists(rootHandle, entry.destination, entry.name)) {
        entry.conflict = true;
        entry.selected = false;
        entry.error = "A file with this name already exists in the destination. It was not replaced.";
        failures.push(entry.name);
        continue;
      }
      const destination = await rootHandle.getDirectoryHandle(entry.destination, { create: true });
      await entry.handle.move(destination, entry.name);
      entry.moved = true;
      entry.selected = false;
      moved += 1;
    } catch (error) {
      entry.failed = true;
      entry.selected = false;
      entry.error = error.message || "The browser did not complete this move.";
      failures.push(entry.name);
    }
  }

  isApplying = false;
  render();
  if (failures.length) {
    showError(`${moved} moved. ${failures.length} could not be moved; check each affected row before trying again.`);
  } else {
    clearError();
    setStatus(`${moved} ${moved === 1 ? "file" : "files"} moved successfully. You can scan the folder again to review what remains.`);
  }
}

function initializeBrowserSupport() {
  const canPickFolder = typeof window.showDirectoryPicker === "function";
  const canMoveFiles = typeof FileSystemFileHandle !== "undefined"
    && typeof FileSystemFileHandle.prototype.move === "function";
  if (window.isSecureContext && canPickFolder && canMoveFiles) {
    browserNotice.textContent = "Local rules only. This app reads file names and sizes, not file contents; nothing is sent to a service.";
    browserNotice.hidden = false;
    return;
  }
  browserNotice.textContent = "Safe local folder access and moves require a current version of Microsoft Edge or Google Chrome.";
  browserNotice.hidden = false;
  folderButton.disabled = true;
}

folderButton.addEventListener("click", chooseFolder);
rescanButton.addEventListener("click", scanFolder);
searchInput.addEventListener("input", render);

selectVisible.addEventListener("change", () => {
  const visible = eligibleEntries(visibleEntries());
  for (const entry of visible) entry.selected = selectVisible.checked;
  render();
});

applyButton.addEventListener("click", openConfirmation);
dialog.addEventListener("close", async () => {
  if (dialog.returnValue !== "apply") return;
  await applyMoves();
});

buildRules();
initializeBrowserSupport();
render();
