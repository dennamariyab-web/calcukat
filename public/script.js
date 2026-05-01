class Calculator {
    constructor(previousOperandTextElement, currentOperandTextElement) {
        this.previousOperandTextElement = previousOperandTextElement;
        this.currentOperandTextElement = currentOperandTextElement;
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
        this.error = false;
    }

    delete() {
        if (this.error) {
            this.clear();
            return;
        }
        if (this.currentOperand === '0' || this.currentOperand.length === 1) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.toString().slice(0, -1);
        }
    }

    appendNumber(number) {
        if (this.error) this.clear();
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.shouldResetScreen) {
            this.currentOperand = number === '.' ? '0.' : number.toString();
            this.shouldResetScreen = false;
        } else {
            if (this.currentOperand === '0' && number !== '.') {
                this.currentOperand = number.toString();
            } else {
                this.currentOperand = this.currentOperand.toString() + number.toString();
            }
        }
    }

    chooseOperation(operation) {
        if (this.error) this.clear();
        if (this.currentOperand === '' && operation === '-') {
            this.appendNumber('-');
            return;
        }
        if (this.currentOperand === '' && this.previousOperand !== '') {
            // Change operation
            this.operation = operation;
            return;
        }
        if (this.currentOperand === '') return;
        if (this.previousOperand !== '' || ['sin', 'cos', 'tan', 'log', 'ln', 'sqrt'].includes(this.operation)) {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        
        if (['+', '-', '×', '*', '÷', '/'].includes(this.operation)) {
            if (isNaN(prev) || isNaN(current)) return;
        } else if (this.operation != null) {
            if (isNaN(current)) return;
        } else {
            return;
        }

        let expression;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                expression = `${this.getDisplayNumber(this.previousOperand)} + ${this.getDisplayNumber(this.currentOperand)}`;
                break;
            case '-':
                computation = prev - current;
                expression = `${this.getDisplayNumber(this.previousOperand)} - ${this.getDisplayNumber(this.currentOperand)}`;
                break;
            case '×':
            case '*':
                computation = prev * current;
                expression = `${this.getDisplayNumber(this.previousOperand)} × ${this.getDisplayNumber(this.currentOperand)}`;
                break;
            case '÷':
            case '/':
                if (current === 0) {
                    this.error = true;
                    this.currentOperand = "Error";
                    this.previousOperand = "";
                    this.operation = undefined;
                    return;
                }
                computation = prev / current;
                expression = `${this.getDisplayNumber(this.previousOperand)} ÷ ${this.getDisplayNumber(this.currentOperand)}`;
                break;
            case 'sin':
                computation = Math.sin(current * Math.PI / 180);
                expression = `sin(${current})`;
                break;
            case 'cos':
                computation = Math.cos(current * Math.PI / 180);
                expression = `cos(${current})`;
                break;
            case 'tan':
                computation = Math.tan(current * Math.PI / 180);
                expression = `tan(${current})`;
                break;
            case 'log':
                if (current <= 0) { this.error = true; computation = "Error"; }
                else { computation = Math.log10(current); expression = `log(${current})`; }
                break;
            case 'ln':
                if (current <= 0) { this.error = true; computation = "Error"; }
                else { computation = Math.log(current); expression = `ln(${current})`; }
                break;
            case 'sqrt':
                if (current < 0) { this.error = true; computation = "Error"; }
                else { computation = Math.sqrt(current); expression = `√(${current})`; }
                break;
            default:
                return;
        }

        if (this.error) {
            this.currentOperand = "Error";
            this.previousOperand = "";
            this.operation = undefined;
            return;
        }

        // Clean up JS float weirdness
        if (typeof computation === 'number') {
            computation = Math.round(computation * 10000000000) / 10000000000;
        }
        
        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;

        // Save to history async
        if (expression) {
            saveHistory(expression, this.currentOperand);
        }
    }

    computeScientific(func) {
        if (this.error) this.clear();

        if (['sin', 'cos', 'tan', 'log', 'ln', 'sqrt'].includes(func) && (this.currentOperand === '0' || this.currentOperand === '' || this.shouldResetScreen)) {
            this.operation = func;
            this.previousOperand = '';
            this.currentOperand = '';
            this.shouldResetScreen = false;
            return;
        }

        let current = parseFloat(this.currentOperand);
        if (isNaN(current) && func !== 'pi' && func !== 'e') return;

        let result;
        let expression;

        switch (func) {
            case 'sin':
                result = Math.sin(current * Math.PI / 180);
                expression = `sin(${current})`;
                break;
            case 'cos':
                result = Math.cos(current * Math.PI / 180);
                expression = `cos(${current})`;
                break;
            case 'tan':
                result = Math.tan(current * Math.PI / 180);
                expression = `tan(${current})`;
                break;
            case 'log':
                if (current <= 0) { this.error = true; result = "Error"; }
                else { result = Math.log10(current); expression = `log(${current})`; }
                break;
            case 'ln':
                if (current <= 0) { this.error = true; result = "Error"; }
                else { result = Math.log(current); expression = `ln(${current})`; }
                break;
            case 'sqrt':
                if (current < 0) { this.error = true; result = "Error"; }
                else { result = Math.sqrt(current); expression = `√(${current})`; }
                break;
            case 'pow':
                result = Math.pow(current, 2);
                expression = `${current}²`;
                break;
            case 'pow3':
                result = Math.pow(current, 3);
                expression = `${current}³`;
                break;
            case 'pi':
                result = Math.PI;
                this.shouldResetScreen = true;
                break;
            case 'e':
                result = Math.E;
                this.shouldResetScreen = true;
                break;
            default:
                return;
        }

        if (this.error) {
            this.currentOperand = "Error";
            return;
        }

        result = Math.round(result * 10000000000) / 10000000000;
        this.currentOperand = result.toString();
        this.shouldResetScreen = true;

        if (expression) {
            saveHistory(expression, this.currentOperand);
        }
    }

    getDisplayNumber(number) {
        if (number === "Error") return number;
        if (number === '-' || number === '') return number;
        
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        
        let integerDisplay;
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }
        
        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        this.currentOperandTextElement.innerText = this.getDisplayNumber(this.currentOperand);
        if (this.operation != null) {
            if (['sin', 'cos', 'tan', 'log', 'ln', 'sqrt'].includes(this.operation)) {
                this.previousOperandTextElement.innerText = `${this.operation}(`;
            } else {
                this.previousOperandTextElement.innerText = `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
            }
        } else {
            this.previousOperandTextElement.innerText = '';
        }
    }
}

// DOM Elements
const numberButtons = document.querySelectorAll('[data-number]');
const operatorButtons = document.querySelectorAll('[data-operator]');
const equalsButton = document.querySelector('[data-action="equals"]');
const deleteButton = document.querySelector('[data-action="delete"]');
const clearButton = document.querySelector('[data-action="clear"]');
const previousOperandTextElement = document.getElementById('previous-operand');
const currentOperandTextElement = document.getElementById('current-operand');

const sciPanelBtn = document.getElementById('sci-btn');
const sciPanel = document.getElementById('scientific-panel');
const sciButtons = document.querySelectorAll('[data-sci]');

const historyBtn = document.getElementById('history-btn');
const historyPanel = document.getElementById('history-panel');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history-btn');

const themeBtn = document.getElementById('theme-btn');

// Initialize Calculator
const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement);

numberButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.appendNumber(button.dataset.number);
        calculator.updateDisplay();
    });
});

operatorButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.chooseOperation(button.dataset.operator);
        calculator.updateDisplay();
    });
});

equalsButton.addEventListener('click', button => {
    calculator.compute();
    calculator.updateDisplay();
});

clearButton.addEventListener('click', button => {
    calculator.clear();
    calculator.updateDisplay();
});

deleteButton.addEventListener('click', button => {
    calculator.delete();
    calculator.updateDisplay();
});

// Scientific Buttons
sciButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.computeScientific(button.dataset.sci);
        calculator.updateDisplay();
    });
});

// Toggles
sciPanelBtn.addEventListener('click', () => {
    sciPanelBtn.classList.toggle('active');
    sciPanel.classList.toggle('show');
});

historyBtn.addEventListener('click', () => {
    historyBtn.classList.toggle('active');
    historyPanel.classList.toggle('show');
});

themeBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    if (currentTheme === 'dark') {
        document.documentElement.removeAttribute('data-theme');
        themeBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
    } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }
});

// Keyboard Support
document.addEventListener('keydown', e => {
    if (e.key >= 0 && e.key <= 9 || e.key === '.') {
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
    }
    if (e.key === '+' || e.key === '-') {
        calculator.chooseOperation(e.key);
        calculator.updateDisplay();
    }
    if (e.key === '*' || e.key === 'x') {
        calculator.chooseOperation('×');
        calculator.updateDisplay();
    }
    if (e.key === '/') {
        calculator.chooseOperation('÷');
        calculator.updateDisplay();
    }
    if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        calculator.compute();
        calculator.updateDisplay();
    }
    if (e.key === 'Backspace') {
        calculator.delete();
        calculator.updateDisplay();
    }
    if (e.key === 'Escape') {
        calculator.clear();
        calculator.updateDisplay();
    }
});

// History API functions
async function fetchHistory() {
    try {
        const res = await fetch('/api/history');
        if (res.ok) {
            const history = await res.json();
            renderHistory(history);
        }
    } catch (err) {
        console.error("Could not fetch history:", err);
    }
}

async function saveHistory(expression, result) {
    try {
        await fetch('/api/history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ expression, result })
        });
        fetchHistory(); // Refresh history
    } catch (err) {
        console.error("Could not save history:", err);
    }
}

async function clearHistory() {
    try {
        await fetch('/api/history', { method: 'DELETE' });
        renderHistory([]);
    } catch (err) {
        console.error("Could not clear history:", err);
    }
}

function renderHistory(historyArray) {
    if (historyArray.length === 0) {
        historyList.innerHTML = '<div class="empty-history">No history yet</div>';
        return;
    }
    
    // Reverse array to show newest first
    const reversed = [...historyArray].reverse();
    
    historyList.innerHTML = reversed.map(item => `
        <div class="history-item" onclick="loadHistoryItem('${item.result}')">
            <div class="history-expr">${item.expression} =</div>
            <div class="history-res">${item.result}</div>
        </div>
    `).join('');
}

// Global function to be called from inline onclick
window.loadHistoryItem = function(result) {
    calculator.currentOperand = result;
    calculator.previousOperand = '';
    calculator.operation = undefined;
    calculator.shouldResetScreen = true;
    calculator.updateDisplay();
}

clearHistoryBtn.addEventListener('click', clearHistory);

// Load history on startup
fetchHistory();
