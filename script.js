/* =========================================================
   Income Expense Calculator
   CRUD for income / expense entries, kept in localStorage.

   Each entry looks like:
     { id: "1733142000000", description: "Salary", amount: 50000, type: "income", date: "2026-12-02T..." }
   ========================================================= */

const STORAGE_KEY = "income-expense-entries";

// ---------- DOM elements ----------
const form = document.getElementById("entry-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const descriptionError = document.getElementById("description-error");
const amountError = document.getElementById("amount-error");
const submitBtn = document.getElementById("submit-btn");
const resetBtn = document.getElementById("reset-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");
const formTitle = document.getElementById("form-title");
const entryList = document.getElementById("entry-list");
const emptyMessage = document.getElementById("empty-message");
const balanceEl = document.getElementById("balance");
const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");

// ---------- State ----------
let entries = loadEntries();
let editingId = null; // id of the entry being edited, or null when adding

// ---------- localStorage ----------
function loadEntries() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

// ---------- Helpers ----------
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const formatMoney = (value) => currency.format(value);

const getSelectedType = () => form.querySelector('input[name="type"]:checked').value;
const getSelectedFilter = () => document.querySelector('input[name="filter"]:checked').value;

function setSelectedType(type) {
  form.querySelector(`input[name="type"][value="${type}"]`).checked = true;
}

// Escape text before putting it into HTML, so a description can't inject markup
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

// ---------- Validation ----------
function validate() {
  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  let valid = true;

  descriptionError.textContent = "";
  amountError.textContent = "";
  descriptionInput.classList.remove("invalid");
  amountInput.classList.remove("invalid");

  if (!description) {
    descriptionError.textContent = "Please enter a description.";
    descriptionInput.classList.add("invalid");
    valid = false;
  }
  if (!amountInput.value || !Number.isFinite(amount) || amount <= 0) {
    amountError.textContent = "Please enter an amount greater than 0.";
    amountInput.classList.add("invalid");
    valid = false;
  }

  return valid ? { description, amount: Math.round(amount * 100) / 100 } : null;
}

// ---------- Create / Update ----------
function handleSubmit(event) {
  event.preventDefault();
  const data = validate();
  if (!data) return;

  const type = getSelectedType();

  if (editingId) {
    // Update: replace the fields of the entry being edited
    entries = entries.map((entry) => (entry.id === editingId ? { ...entry, ...data, type } : entry));
  } else {
    // Create: newest entries go first
    entries.unshift({ id: Date.now().toString(), ...data, type, date: new Date().toISOString() });
  }

  saveEntries();
  resetForm();
  render();
}

// ---------- Start editing an entry ----------
function startEdit(id) {
  const entry = entries.find((item) => item.id === id);
  if (!entry) return;

  editingId = id;
  descriptionInput.value = entry.description;
  amountInput.value = entry.amount;
  setSelectedType(entry.type);

  formTitle.textContent = "Edit entry";
  submitBtn.textContent = "Update Entry";
  cancelEditBtn.classList.remove("hidden");
  render(); // highlights the entry being edited
  descriptionInput.focus();
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ---------- Delete ----------
function deleteEntry(id) {
  const entry = entries.find((item) => item.id === id);
  if (!entry || !confirm(`Delete "${entry.description}"?`)) return;

  entries = entries.filter((item) => item.id !== id);
  if (editingId === id) resetForm();
  saveEntries();
  render();
}

// ---------- Reset the form (also leaves edit mode) ----------
function resetForm() {
  form.reset(); // clears the inputs and sets the type back to Income
  editingId = null;
  descriptionError.textContent = "";
  amountError.textContent = "";
  descriptionInput.classList.remove("invalid");
  amountInput.classList.remove("invalid");
  formTitle.textContent = "Add a new entry";
  submitBtn.textContent = "Add Entry";
  cancelEditBtn.classList.add("hidden");
  render();
}

// ---------- Read: totals + list ----------
function renderSummary() {
  let income = 0;
  let expense = 0;
  entries.forEach((entry) => {
    if (entry.type === "income") income += entry.amount;
    else expense += entry.amount;
  });
  const balance = income - expense;

  totalIncomeEl.textContent = formatMoney(income);
  totalExpenseEl.textContent = formatMoney(expense);
  balanceEl.textContent = formatMoney(balance);
  balanceEl.classList.toggle("negative", balance < 0);
}

function renderList() {
  const filter = getSelectedFilter();
  const visible = filter === "all" ? entries : entries.filter((entry) => entry.type === filter);

  entryList.innerHTML = visible
    .map(
      (entry) => `
      <li class="entry entry--${entry.type}${entry.id === editingId ? " editing" : ""}">
        <div class="entry__info">
          <p class="entry__desc" title="${escapeHtml(entry.description)}">${escapeHtml(entry.description)}</p>
          <p class="entry__meta">${entry.type === "income" ? "Income" : "Expense"} · ${formatDate(entry.date)}</p>
        </div>
        <span class="entry__amount">${entry.type === "income" ? "+" : "−"}${formatMoney(entry.amount)}</span>
        <div class="entry__buttons">
          <button type="button" class="icon-btn" data-action="edit" data-id="${entry.id}" aria-label="Edit ${escapeHtml(entry.description)}" title="Edit">✏️</button>
          <button type="button" class="icon-btn icon-btn--delete" data-action="delete" data-id="${entry.id}" aria-label="Delete ${escapeHtml(entry.description)}" title="Delete">🗑️</button>
        </div>
      </li>`
    )
    .join("");

  // Empty message changes with the filter
  if (visible.length === 0) {
    emptyMessage.textContent = entries.length === 0 ? "No entries yet. Add your first one!" : `No ${filter} entries to show.`;
    emptyMessage.classList.remove("hidden");
  } else {
    emptyMessage.classList.add("hidden");
  }
}

function render() {
  renderSummary();
  renderList();
}

// ---------- Event listeners ----------
form.addEventListener("submit", handleSubmit);
resetBtn.addEventListener("click", resetForm);
cancelEditBtn.addEventListener("click", resetForm);

// One listener for every Edit / Delete button in the list
entryList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  if (button.dataset.action === "edit") startEdit(button.dataset.id);
  if (button.dataset.action === "delete") deleteEntry(button.dataset.id);
});

// Filters: All / Income / Expense
document.querySelectorAll('input[name="filter"]').forEach((radio) => radio.addEventListener("change", renderList));

// First render
render();
