# Income Expense Calculator

A simple, responsive app to track income and expenses, built with **HTML, CSS and JavaScript** (no frameworks).

**Live demo:** https://famous-pudding-06691f.netlify.app/

## Features

- **Summary at the top:** total income, total expenses and net balance (shown in red when negative)
- **Add entries** with a description, an amount and a type (Income or Expense)
- **Edit** any entry: its values load back into the form, and the button changes to "Update Entry"
- **Delete** any entry (asks for confirmation first)
- **Filters** (radio buttons): All, Income, Expense
- **Reset** button clears the input fields (and leaves edit mode)
- **Validation:** description is required and the amount must be greater than 0
- **Saved in localStorage**, so entries are still there after a refresh or reopening the browser
- **Responsive:** one column on phones, form and list side by side on larger screens

## CRUD

| Operation | How |
| --- | --- |
| Create | Fill in the form and click **Add Entry** |
| Read | Entries and totals are drawn from the saved data on every change |
| Update | Click ✏️, change the values, click **Update Entry** |
| Delete | Click 🗑️ and confirm |

## Files

```
index.html   # Page layout: summary cards, form, filters, entry list
style.css    # Styling and responsive layout (mobile first)
script.js    # Logic: CRUD, filters, totals, validation, localStorage
```

## Run locally

No build step. Clone the repo and open `index.html` in a browser:

```bash
git clone https://github.com/Snehaa-gif/income-expense-calculator.git
cd income-expense-calculator
open index.html   # or double-click it
```
