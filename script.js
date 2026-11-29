
// SpendWise - Personal Budget Tracker

// Load saved data from Local Storage
let transactions = JSON.parse(localStorage.getItem("spendwiseTransactions")) || [];
let monthlyBudget = Number(localStorage.getItem("spendwiseBudget")) || 0;

// Get HTML elements
const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");

const transactionList = document.getElementById("transactionList");

const totalBalance = document.getElementById("totalBalance");
const totalIncome = document.getElementById("totalIncome");
const totalExpenses = document.getElementById("totalExpenses");

const budgetForm = document.getElementById("budgetForm");
const budgetAmountInput = document.getElementById("budgetAmount");
const budgetDisplay = document.getElementById("budgetDisplay");
const budgetRemaining = document.getElementById("budgetRemaining");

const reportSummary = document.getElementById("reportSummary");
const clearDataButton = document.getElementById("clearData");

// Format amounts in Kenyan Shillings
function formatCurrency(amount) {
    return "KSh " + amount.toLocaleString("en-KE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Save data in Local Storage
function saveData() {
    localStorage.setItem(
        "spendwiseTransactions",
        JSON.stringify(transactions)
    );

    localStorage.setItem("spendwiseBudget", monthlyBudget);
}

// Calculate totals
function calculateTotals() {
    let income = 0;
    let expenses = 0;

    transactions.forEach(function(transaction) {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expenses += transaction.amount;
        }
    });

    const balance = income - expenses;

    totalBalance.textContent = formatCurrency(balance);
    totalIncome.textContent = formatCurrency(income);
    totalExpenses.textContent = formatCurrency(expenses);

    updateBudget(expenses);
    updateReport(income, expenses);
}

// Display transactions
function displayTransactions() {
    transactionList.innerHTML = "";

    if (transactions.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.textContent = "No transactions yet.";

        row.appendChild(cell);
        transactionList.appendChild(row);

        return;
    }

    transactions.forEach(function(transaction) {
        const row = document.createElement("tr");

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = transaction.description;

        const typeCell = document.createElement("td");
        typeCell.textContent = transaction.type;

        const amountCell = document.createElement("td");
        amountCell.textContent = formatCurrency(transaction.amount);

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(transaction.id);
        });

        actionCell.appendChild(deleteButton);

        row.appendChild(descriptionCell);
        row.appendChild(typeCell);
        row.appendChild(amountCell);
        row.appendChild(actionCell);

        transactionList.appendChild(row);
    });
}

// Add a new transaction
transactionForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;

    if (!description || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid description and amount.");
        return;
    }

    const transaction = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        description: description,
        amount: amount,
        type: type
    };

    transactions.push(transaction);

    saveData();
    displayTransactions();
    calculateTotals();

    transactionForm.reset();
});

// Delete a transaction
function deleteTransaction(id) {
    transactions = transactions.filter(function(transaction) {
        return transaction.id !== id;
    });

    saveData();
    displayTransactions();
    calculateTotals();
}

// Set monthly budget
budgetForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const budget = Number(budgetAmountInput.value);

    if (!Number.isFinite(budget) || budget <= 0) {
        alert("Please enter a valid monthly budget.");
        return;
    }

    monthlyBudget = budget;

    saveData();
    updateBudget(getTotalExpenses());

    budgetForm.reset();

    alert("Monthly budget saved successfully!");
});

// Calculate total expenses
function getTotalExpenses() {
    return transactions.reduce(function(total, transaction) {
        if (transaction.type === "expense") {
            return total + transaction.amount;
        }

        return total;
    }, 0);
}

// Update budget information
function updateBudget(expenses) {
    const remaining = monthlyBudget - expenses;

    budgetDisplay.textContent =
        "Monthly Budget: " + formatCurrency(monthlyBudget);

    budgetRemaining.textContent =
        "Remaining Budget: " + formatCurrency(remaining);
}

// Update spending report
function updateReport(income, expenses) {
    reportSummary.textContent =
        "You have received " + formatCurrency(income) +
        " in income and spent " + formatCurrency(expenses) +
        ". Your current balance is " +
        formatCurrency(income - expenses) + ".";
}

// Clear all saved data
clearDataButton.addEventListener("click", function() {
    const confirmed = confirm(
        "Are you sure you want to delete all SpendWise data?"
    );

    if (!confirmed) {
        return;
    }

    transactions = [];
    monthlyBudget = 0;

    localStorage.removeItem("spendwiseTransactions");
    localStorage.removeItem("spendwiseBudget");

    displayTransactions();
    calculateTotals();

    alert("All SpendWise data has been cleared.");
});

// Initialize dashboard
displayTransactions();
calculateTotals();
