// --- DOM Elements ---
const balanceEl = document.getElementById('balance');
const incomeEl = document.getElementById('total-income');
const expenseEl = document.getElementById('total-expense');
const transactionListEl = document.getElementById('transaction-list');
const form = document.getElementById('transaction-form');
const typeInput = document.getElementById('type');
const categoryInput = document.getElementById('category');
const descInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const dateInput = document.getElementById('date');
const alertEl = document.getElementById('form-alert');

// --- State ---
// Initialize transactions from local storage, or an empty array if none exist
let transactions = JSON.parse(localStorage.getItem('transactions')) !== null ? 
                   JSON.parse(localStorage.getItem('transactions')) : 
                   [];

// Initialize by formatting today's date into the date picker as default
const today = new Date().toISOString().split('T')[0];
dateInput.value = today;

// --- Functions ---

/**
 * Update the UI with calculations (Balance, Income, Expense)
 */
function updateTotals() {
    // 1. Calculate Income
    const incomeObjList = transactions.filter(t => t.type === 'income');
    const incomeAmounts = incomeObjList.map(t => t.amount);
    const totalIncome = incomeAmounts.reduce((acc, curr) => acc + curr, 0);

    // 2. Calculate Expense
    const expenseObjList = transactions.filter(t => t.type === 'expense');
    const expenseAmounts = expenseObjList.map(t => t.amount);
    const totalExpense = expenseAmounts.reduce((acc, curr) => acc + curr, 0);

    // 3. Calculate Balance
    const balance = totalIncome - totalExpense;

    // 4. Update DOM Elements
    balanceEl.innerText = `$${balance.toFixed(2)}`;
    incomeEl.innerText = `+$${totalIncome.toFixed(2)}`;
    expenseEl.innerText = `-$${totalExpense.toFixed(2)}`;
    
    // Add negative styling to balance if < 0
    if (balance < 0) {
        balanceEl.style.color = '#fca5a5'; // Light red for dark background
    } else {
        balanceEl.style.color = 'white'; // Default white
    }
}

/**
 * Store transactions array to Local Storage
 */
function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

/**
 * Utility to format Date nicely (e.g. Jan 1, 2024)
 */
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

/**
 * Handle deleting a transaction
 */
function deleteTransaction(id) {
    // Filter out the transaction with the given ID
    transactions = transactions.filter(transaction => transaction.id !== id);
    
    // Re-initialize app to reflect changes
    initApp();
}

/**
 * Render a single transaction DOM element
 */
function addTransactionDOM(transaction) {
    const li = document.createElement('li');
    li.classList.add('transaction-item', transaction.type);

    const sign = transaction.type === 'income' ? '+' : '-';

    li.innerHTML = `
        <div class="transaction-info">
            <div class="transaction-title">${transaction.description}</div>
            <div class="transaction-meta">
                <span class="category-tag">${transaction.category}</span>
                <span class="date">${formatDate(transaction.date)}</span>
            </div>
        </div>
        <div class="transaction-amount-action">
            <div class="transaction-amount">${sign}$${Math.abs(transaction.amount).toFixed(2)}</div>
            <button class="btn-delete" onclick="deleteTransaction(${transaction.id})" title="Delete Transaction">
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
            </button>
        </div>
    `;

    // Append to list container
    transactionListEl.appendChild(li);
}

/**
 * Handle form submission
 */
function submitTransaction(e) {
    e.preventDefault();

    // 1. Validate inputs
    if (
        typeInput.value.trim() === '' || 
        categoryInput.value.trim() === '' || 
        descInput.value.trim() === '' || 
        amountInput.value.trim() === '' ||
        dateInput.value.trim() === ''
    ) {
        alertEl.classList.remove('hidden');
        alertEl.innerText = "Please fill in all the required fields.";
        return;
    }

    // Amount should be positive
    const amountVal = parseFloat(amountInput.value);
    if(amountVal <= 0) {
        alertEl.classList.remove('hidden');
        alertEl.innerText = "Amount must be a positive number greater than zero.";
        return;
    }

    // Hide alert if valid
    alertEl.classList.add('hidden');

    // 2. Create Transaction object
    const newTransaction = {
        id: generateID(),
        type: typeInput.value,
        category: categoryInput.value,
        description: descInput.value,
        amount: amountVal,
        date: dateInput.value
    };

    // 3. Add to state
    transactions.push(newTransaction);
    // Sort transactions by date descending (newest first)
    transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

    // 4. Update UI & Storage
    initApp();

    // 5. Reset form components appropriately
    descInput.value = '';
    amountInput.value = '';
    typeInput.value = '';
    categoryInput.value = '';
    dateInput.value = today; // reset to today
}

/**
 * Helper to generate a random ID
 */
function generateID() {
    return Math.floor(Math.random() * 100000000);
}

/**
 * Initialize / Render the Application
 */
function initApp() {
    transactionListEl.innerHTML = ''; // Clear current DOM list
    
    // Check if empty
    if (transactions.length === 0) {
        transactionListEl.innerHTML = `
            <div class="empty-state" id="empty-state">
                <p>No transactions yet. Add your first income or expense!</p>
            </div>
        `;
    } else {
        // Redraw list elements using the sorted array
        transactions.forEach(addTransactionDOM);
    }
    
    // Update Totals (Balance, Income, Expense)
    updateTotals();
    
    // Save to local storage
    updateLocalStorage();
}

// --- Event Listeners ---
form.addEventListener('submit', submitTransaction);

// Make functions accessible globally for the inline HTML onclick handles
window.deleteTransaction = deleteTransaction;

// --- Run on start ---
initApp();
