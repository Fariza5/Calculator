// --- calculator logic (you can keep it here or in calculator.js) ---
const ops = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
  "/": (a, b) => b === 0 ? NaN : a / b
};

function createCalculator() {
  return {
    current: "0",
    operand: null,
    operator: null,
    history: [],

    inputDigit(d) {
      if (this.current === "Cannot divide by zero") this.current = "0";
      if (d === "." && this.current.includes(".")) return;
      if (this.current === "0" && d !== ".") this.current = d;
      else this.current += d;
    },

    chooseOperator(op) {
      if (this.operator && this.operand !== null) this.evaluate();
      this.operator = op;
      this.operand = parseFloat(this.current);
      this.current = "0";
    },

    evaluate() {
      if (!this.operator || this.operand === null) return;
      const a = this.operand;
      const b = parseFloat(this.current);
      const result = ops[this.operator]?.(a, b);
      if (isNaN(result)) {
        this.current = "Cannot divide by zero";
        return;
      }
      const normalized = Number.isInteger(result)
        ? result.toString()
        : parseFloat(result.toFixed(12)).toString();
      const expression = `${a} ${this.operator} ${b} = ${normalized}`;
      this.history.unshift(expression);
      if (this.history.length > 10) this.history.pop();
      this.current = normalized;
      this.operand = null;
      this.operator = null;
    },

    clear() {
      this.current = "0";
    },

    allClear() {
      Object.assign(this, createCalculator());
    },

    backspace() {
      if (this.current === "Cannot divide by zero") {
        this.current = "0";
        return;
      }
      this.current =
        this.current.length > 1
          ? this.current.slice(0, -1)
          : "0";
    }
  };
}

// --- app.js logic connecting calculator to UI ---
const calc = createCalculator();
const display = document.getElementById("display");
const historyList = document.getElementById("historyList");

function updateDisplay() {
  display.textContent = calc.current;
  historyList.innerHTML = calc.history
    .map(h => `<li>${h}</li>`)
    .join("");
}

document.querySelector(".buttons").addEventListener("click", (e) => {
  const btn = e.target;
  if (!btn.matches("button")) return;

  if (btn.dataset.digit !== undefined) {
    calc.inputDigit(btn.dataset.digit);
  } else if (btn.dataset.op !== undefined) {
    calc.chooseOperator(btn.dataset.op);
  } else if (btn.dataset.action === "evaluate") {
    calc.evaluate();
  } else if (btn.dataset.action === "clear") {
    calc.clear();
  } else if (btn.dataset.action === "all-clear") {
    calc.allClear();
  } else if (btn.dataset.action === "backspace") {
    calc.backspace();
  }

  updateDisplay();
});

// --- keyboard support ---
document.addEventListener("keydown", (e) => {
  if (e.key >= "0" && e.key <= "9") {
    calc.inputDigit(e.key);
  } else if (["+", "-", "*", "/"].includes(e.key)) {
    calc.chooseOperator(e.key);
  } else if (e.key === "Enter" || e.key === "=") {
    e.preventDefault();
    calc.evaluate();
  } else if (e.key === "Backspace") {
    calc.backspace();
  } else if (e.key === "Escape") {
    calc.allClear();
  } else if (e.key === ".") {
    calc.inputDigit(".");
  }
  updateDisplay();
});

// initial render
updateDisplay();
