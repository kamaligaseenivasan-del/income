
const form = document.getElementById("transactionForm");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");
const error = document.getElementById("error");
const transactionList = document.getElementById("transactionList");
const filter = document.getElementById("filter");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let editId = null;

date.value = new Date().toISOString().split("T")[0];

function saveData() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

function updateSummary() {
    let income = 0;
    let expense = 0;

    transactions.forEach(item => {
        if (item.type === "Income") {
            income += item.amount;
        } else {
            expense += item.amount;
        }
    });

    document.getElementById("totalIncome").textContent =
        "₹" + income.toFixed(2);

    document.getElementById("totalExpense").textContent =
        "₹" + expense.toFixed(2);

    document.getElementById("balance").textContent =
        "₹" + (income - expense).toFixed(2);
}

function displayTransactions() {
    transactionList.innerHTML = "";

    let filtered = transactions.filter(item => {
        return filter.value === "All" || item.type === filter.value;
    });

    if (filtered.length === 0) {
        transactionList.innerHTML =
            '<p class="empty">No transactions found. Add your first transaction!</p>';
        return;
    }

    filtered.forEach(item => {
        const div = document.createElement("div");
        div.className = "transaction";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h3");
        title.textContent = item.description;

        const details = document.createElement("p");
        details.textContent = item.category + " | " + item.date;

        const price = document.createElement("p");
        price.className = "transaction-amount " +
            (item.type === "Income" ? "green" : "red");

        price.textContent = (item.type === "Income" ? "+" : "-") +
            "₹" + item.amount.toFixed(2);

        info.append(title, details, price);

        const actions = document.createElement("div");
        actions.className = "transaction-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => editTransaction(item.id));

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteTransaction(item.id));

        actions.append(editButton, deleteButton);
        div.append(info, actions);

        transactionList.appendChild(div);
    });
}

function addTransaction(event) {
    event.preventDefault();

    const desc = description.value.trim();
    const money = Number(amount.value);
    const selectedCategory = category.value;
    const selectedDate = date.value;

    if (!desc || !selectedCategory || !selectedDate ||
        !type.value || amount.value === "") {
        error.textContent = "Please fill all fields.";
        return;
    }

    if (!Number.isFinite(money) || money <= 0) {
        error.textContent = "Amount must be greater than zero.";
        return;
    }

    if (editId !== null) {
        const index = transactions.findIndex(item => item.id === editId);

        if (index !== -1) {
            transactions[index] = {
                id: editId,
                description: desc,
                amount: money,
                type: type.value,
                category: selectedCategory,
                date: selectedDate
            };
        }

        editId = null;
    } else {
        const newTransaction = {
            id: Date.now(),
            description: desc,
            amount: money,
            type: type.value,
            category: selectedCategory,
            date: selectedDate
        };

        transactions.push(newTransaction);
    }

    saveData();
    updateSummary();
    displayTransactions();
    displayCategorySummary();

    form.reset();
    date.value = new Date().toISOString().split("T")[0];

    document.getElementById("formTitle").textContent = "Add Transaction";
    document.getElementById("submitBtn").textContent = "Add Transaction";
    document.getElementById("cancelBtn").hidden = true;

    error.textContent = "";
}

function deleteTransaction(id) {
    transactions = transactions.filter(item => item.id !== id);

    if (editId === id) {
        cancelEdit();
    }

    saveData();
    updateSummary();
    displayTransactions();
    displayCategorySummary();
}

function editTransaction(id) {
    const item = transactions.find(item => item.id === id);

    if (!item) return;

    description.value = item.description;
    amount.value = item.amount;
    type.value = item.type;
    category.value = item.category;
    date.value = item.date;

    editId = id;

    document.getElementById("formTitle").textContent = "Edit Transaction";
    document.getElementById("submitBtn").textContent = "Update Transaction";
    document.getElementById("cancelBtn").hidden = false;

    error.textContent = "";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function cancelEdit() {
    editId = null;
    form.reset();

    date.value = new Date().toISOString().split("T")[0];

    document.getElementById("formTitle").textContent = "Add Transaction";
    document.getElementById("submitBtn").textContent = "Add Transaction";
    document.getElementById("cancelBtn").hidden = true;

    error.textContent = "";
}

function displayCategorySummary() {
    const summary = document.getElementById("categorySummary");
    summary.innerHTML = "";

    if (transactions.length === 0) {
        summary.innerHTML =
            '<p class="empty">No category data available.</p>';
        return;
    }

    const categories = {};

    transactions.forEach(item => {
        categories[item.category] =
            (categories[item.category] || 0) + item.amount;
    });

    Object.entries(categories).forEach(([name, total]) => {
        const div = document.createElement("div");
        div.className = "category-item";

        const categoryName = document.createElement("span");
        categoryName.textContent = name;

        const categoryAmount = document.createElement("strong");
        categoryAmount.textContent = "₹" + total.toFixed(2);

        div.append(categoryName, categoryAmount);
        summary.appendChild(div);
    });
}

filter.addEventListener("change", displayTransactions);

form.addEventListener("submit", addTransaction);

document.getElementById("cancelBtn").addEventListener("click", cancelEdit);

document.getElementById("themeBtn").addEventListener("click", function() {
    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
        this.textContent = "☀️ Light Mode";
    } else {
        this.textContent = "🌙 Dark Mode";
    }
});

updateSummary();
displayTransactions();
displayCategorySummary();
