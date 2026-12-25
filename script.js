
/* =========================================
   BLUSH BUDGET - EXPENSE TRACKER
   Complete JavaScript
========================================= */


/* =========================================
   1. SELECT HTML ELEMENTS
========================================= */

const expenseForm = document.getElementById("expense-form");

const typeInput = document.getElementById("type");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const descriptionInput = document.getElementById("description");

const summaryCards = document.querySelectorAll(".card h2");

const transactionSection = document.querySelector(".transactions");

const currentDateElement = document.getElementById("current-date");


/* BUDGET ELEMENTS */

const budgetForm = document.getElementById("budget-form");
const budgetInput = document.getElementById("budget-input");

const budgetLimit = document.getElementById("budget-limit");
const budgetSpent = document.getElementById("budget-spent");
const budgetProgress = document.getElementById("budget-progress");
const budgetRemaining = document.getElementById("budget-remaining");
const budgetPercentage = document.getElementById("budget-percentage");
const budgetMessage = document.getElementById("budget-message");


/* =========================================
   2. LOAD DATA FROM LOCAL STORAGE
========================================= */

let transactions = [];

try {
    const savedTransactions = JSON.parse(
        localStorage.getItem("transactions")
    );

    if (Array.isArray(savedTransactions)) {
        transactions = savedTransactions.filter(transaction =>
            transaction &&
            ["income", "expense"].includes(transaction.type) &&
            Number.isFinite(Number(transaction.amount)) &&
            Number(transaction.amount) > 0 &&
            typeof transaction.date === "string"
        );
    }
} catch (error) {
    console.error("Unable to load transactions:", error);
}


let monthlyBudget = Number(localStorage.getItem("monthlyBudget")) || 0;


/* =========================================
   3. HELPER FUNCTIONS
========================================= */

// Format numbers into Indian Rupees

function formatAmount(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}


// Generate unique transaction ID

function generateId() {
    return Date.now().toString() +
        Math.random().toString(36).substring(2, 9);
}


// Get today's date in YYYY-MM-DD format

function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// Format transaction date

function formatDate(dateString) {
    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}


// Save transactions

function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}


/* =========================================
   4. UPDATE DASHBOARD
========================================= */

function updateDashboard() {

    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(transaction => {

        const amount = Number(transaction.amount);

        if (transaction.type === "income") {
            totalIncome += amount;
        }

        else if (transaction.type === "expense") {
            totalExpenses += amount;
        }

    });


    const balance = totalIncome - totalExpenses;


    // Update summary cards

    summaryCards[0].textContent = formatAmount(balance);

    summaryCards[1].textContent = formatAmount(totalIncome);

    summaryCards[2].textContent = formatAmount(totalExpenses);

}


/* =========================================
   5. DISPLAY TRANSACTIONS
========================================= */

function displayTransactions() {

    const transactionList = document.querySelector(".transaction-list");

    if (!transactionList) return;

    transactionList.innerHTML = "";


    if (transactions.length === 0) {

        transactionList.innerHTML = `
            <div class="analytics-placeholder">
                <div class="analytics-icon">💌</div>
                <h3>No transactions yet!</h3>
                <p>Add your first transaction to get started.</p>
            </div>
        `;

        return;
    }


    // Show latest transactions first

    const latestTransactions = [...transactions].reverse();


    latestTransactions.forEach(transaction => {

        const transactionElement = document.createElement("div");

        transactionElement.className = "transaction";


        const isIncome = transaction.type === "income";

        const icon = getCategoryIcon(transaction.category);

        const sign = isIncome ? "+" : "-";

        const amountClass = isIncome ? "income" : "expense";


        transactionElement.innerHTML = `
            <div class="transaction-info">

                <div class="transaction-icon">
                    ${icon}
                </div>

                <div>
                    <h4></h4>
                    <p></p>
                </div>

            </div>

            <div class="transaction-right">

                <span class="transaction-amount ${amountClass}">
                    ${sign}${formatAmount(transaction.amount)}
                </span>

                <button
                    type="button"
                    class="delete-transaction"
                    aria-label="Delete transaction"
                    title="Delete transaction"
                >
                    🗑️
                </button>

            </div>
        `;


        // Safely insert user-provided text

        transactionElement.querySelector("h4").textContent =
            transaction.description || transaction.category;

        transactionElement.querySelector("p").textContent =
            `${transaction.category} • ${formatDate(transaction.date)}`;


        // Delete transaction

        const deleteButton =
            transactionElement.querySelector(".delete-transaction");

        deleteButton.addEventListener("click", function() {

            deleteTransaction(transaction.id);

        });


        transactionList.appendChild(transactionElement);

    });

}


// Category icons

function getCategoryIcon(category) {

    const icons = {
        Food: "🍕",
        Shopping: "🛍️",
        Transport: "🚕",
        Education: "📚",
        Entertainment: "🎬",
        Health: "💊",
        Bills: "🧾",
        Salary: "💰",
        Freelance: "💻",
        Other: "✨"
    };

    return icons[category] || "💗";

}


/* =========================================
   6. DELETE TRANSACTION
========================================= */

function deleteTransaction(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;


    transactions = transactions.filter(transaction =>
        transaction.id !== id
    );


    saveTransactions();

    refreshDashboard();

}


/* =========================================
   7. ADD NEW TRANSACTION
========================================= */

expenseForm.addEventListener("submit", function(event) {

    event.preventDefault();


    const type = typeInput.value;

    const amount = Number(amountInput.value);

    const category = categoryInput.value;

    const date = dateInput.value;

    const description = descriptionInput.value.trim();


    // Validate inputs

    if (
        !["income", "expense"].includes(type) ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !category ||
        !date ||
        Number.isNaN(new Date(date + "T00:00:00").getTime())
    ) {

        alert("Please enter valid transaction details.");

        return;
    }


    // Create transaction object

    const newTransaction = {

        id: generateId(),

        type: type,

        amount: amount,

        category: category,

        date: date,

        description: description

    };


    // Add transaction to array

    transactions.push(newTransaction);


    // Save and update everything

    saveTransactions();

    refreshDashboard();


    // Reset form

    expenseForm.reset();

    dateInput.value = getTodayDate();


});


/* =========================================
   8. MONTHLY BUDGET FUNCTIONALITY
========================================= */


// Calculate expenses for current month only

function calculateMonthlyExpenses() {

    const today = new Date();

    const currentMonth = today.getMonth();

    const currentYear = today.getFullYear();


    let monthlyExpenses = 0;


    transactions.forEach(transaction => {

        const transactionDate = new Date(
            transaction.date + "T00:00:00"
        );


        const isCurrentMonth =
            transactionDate.getMonth() === currentMonth &&
            transactionDate.getFullYear() === currentYear;


        if (
            transaction.type === "expense" &&
            isCurrentMonth
        ) {

            monthlyExpenses += Number(transaction.amount);

        }

    });


    return monthlyExpenses;

}



// Update budget dashboard

function updateBudgetDisplay() {

    const spent = calculateMonthlyExpenses();


    budgetLimit.textContent = formatAmount(monthlyBudget);

    budgetSpent.textContent = formatAmount(spent);


    // If budget has not been set

    if (monthlyBudget <= 0) {

        budgetProgress.style.width = "0%";

        budgetRemaining.textContent = "Set your monthly budget";

        budgetPercentage.textContent = "0%";

        budgetMessage.textContent =
            "Your budget journey starts here! ✨";

        return;

    }


    // Calculate percentage and remaining amount

    const percentage = (spent / monthlyBudget) * 100;

    const progress = Math.min(percentage, 100);

    const remaining = monthlyBudget - spent;


    // Update progress bar

    budgetProgress.style.width = progress + "%";


    // Update percentage

    budgetPercentage.textContent =
        Math.round(percentage) + "%";


    // Budget messages

    if (remaining > 0) {

        budgetRemaining.textContent =
            formatAmount(remaining) + " remaining";


        if (percentage >= 80) {

            budgetMessage.textContent =
                "You're getting close to your budget limit! 💗";

        }

        else {

            budgetMessage.textContent =
                "You're doing great! Keep tracking your spending. 🌸";

        }

    }

    else if (remaining === 0) {

        budgetRemaining.textContent = "Budget fully used";

        budgetMessage.textContent =
            "You've reached your budget limit!";

    }

    else {

        budgetRemaining.textContent =
            formatAmount(Math.abs(remaining)) + " over budget";

        budgetMessage.textContent =
            "Oops! You've exceeded your monthly budget. 💸";

    }

}



// Save monthly budget

budgetForm.addEventListener("submit", function(event) {

    event.preventDefault();


    const newBudget = Number(budgetInput.value);


    if (!Number.isFinite(newBudget) || newBudget <= 0) {

        alert("Please enter a valid budget amount.");

        return;

    }


    monthlyBudget = newBudget;


    // Save budget in LocalStorage

    localStorage.setItem("monthlyBudget", monthlyBudget);


    // Refresh budget display

    updateBudgetDisplay();


    // Clear input

    budgetInput.value = "";


});



/* =========================================
   9. CURRENT DATE
========================================= */

function displayCurrentDate() {

    const today = new Date();

    currentDateElement.textContent =
        today.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });

}


/* =========================================
   10. REFRESH ENTIRE DASHBOARD
========================================= */

function refreshDashboard() {

    updateDashboard();

    displayTransactions();

    updateBudgetDisplay();

}


/* =========================================
   11. INITIALIZE APPLICATION
========================================= */

function initializeApp() {

    // Set today's date in transaction form

    dateInput.value = getTodayDate();


    // Display current date

    displayCurrentDate();


    // Load saved budget into input

    budgetInput.value = monthlyBudget || "";


    // Display all saved information

    refreshDashboard();

}


// Start application

initializeApp();
