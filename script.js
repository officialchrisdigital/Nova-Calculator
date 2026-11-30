const display = document.querySelector("#display");
const expression = document.querySelector("#expression");
const keypad = document.querySelector(".keypad");

let currentInput = "0";
let storedValue = null;
let pendingOperator = null;
let shouldStartNewInput = false;
let completedExpression = "";

const operations = {
  "+": (left, right) => left + right,
  "−": (left, right) => left - right,
  "×": (left, right) => left * right,
  "÷": (left, right) => right === 0 ? null : left / right,
};

function formatNumber(value) {
  if (!Number.isFinite(value)) return "Error";
  const rounded = Number.parseFloat(value.toPrecision(12));
  return String(rounded);
}

function render() {
  display.textContent = currentInput;
  display.classList.toggle("is-error", currentInput === "Error");
  expression.textContent = pendingOperator && storedValue !== null
    ? `${formatNumber(storedValue)} ${pendingOperator}`
    : completedExpression;
  keypad.querySelectorAll("[data-operator]").forEach((button) => {
    button.classList.toggle("is-selected", button.dataset.operator === pendingOperator);
  });
}

function reset() {
  currentInput = "0";
  storedValue = null;
  pendingOperator = null;
  shouldStartNewInput = false;
  completedExpression = "";
  render();
}

function enterDigit(digit) {
  if (currentInput === "Error" || shouldStartNewInput) {
    currentInput = digit;
    shouldStartNewInput = false;
  } else if (currentInput.replace("-", "").replace(".", "").length < 12) {
    currentInput = currentInput === "0" ? digit : currentInput + digit;
  }
  completedExpression = "";
  render();
}

function enterDecimal() {
  if (currentInput === "Error" || shouldStartNewInput) {
    currentInput = "0.";
    shouldStartNewInput = false;
  } else if (!currentInput.includes(".")) {
    currentInput += ".";
  }
  completedExpression = "";
  render();
}

function calculate() {
  if (pendingOperator === null || storedValue === null) return;
  const left = storedValue;
  const right = Number(currentInput);
  const result = operations[pendingOperator](left, right);
  completedExpression = `${formatNumber(left)} ${pendingOperator} ${formatNumber(right)} =`;
  currentInput = result === null ? "Error" : formatNumber(result);
  storedValue = null;
  pendingOperator = null;
  shouldStartNewInput = true;
  render();
}

function chooseOperator(operator) {
  if (currentInput === "Error") reset();
  if (pendingOperator && !shouldStartNewInput) {
    const intermediate = operations[pendingOperator](storedValue, Number(currentInput));
    if (intermediate === null) {
      currentInput = "Error";
      storedValue = null;
      pendingOperator = null;
      render();
      return;
    }
    currentInput = formatNumber(intermediate);
  }
  storedValue = Number(currentInput);
  pendingOperator = operator;
  shouldStartNewInput = true;
  completedExpression = "";
  render();
}

function performAction(action) {
  switch (action) {
    case "clear":
      reset();
      break;
    case "delete":
      if (currentInput !== "Error" && !shouldStartNewInput) {
        currentInput = currentInput.length <= 1 || (currentInput.length === 2 && currentInput.startsWith("-"))
          ? "0"
          : currentInput.slice(0, -1);
        render();
      }
      break;
    case "decimal":
      enterDecimal();
      break;
    case "sign":
      if (currentInput !== "Error" && Number(currentInput) !== 0) {
        currentInput = currentInput.startsWith("-") ? currentInput.slice(1) : `-${currentInput}`;
        shouldStartNewInput = false;
        completedExpression = "";
        render();
      }
      break;
    case "percent":
      if (currentInput !== "Error") {
        currentInput = formatNumber(Number(currentInput) / 100);
        shouldStartNewInput = false;
        completedExpression = "";
        render();
      }
      break;
    case "equals":
      calculate();
      break;
  }
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.digit !== undefined) {
    enterDigit(button.dataset.digit);
  } else if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
  } else if (button.dataset.action) {
    performAction(button.dataset.action);
  }
});

document.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key)) {
    enterDigit(event.key);
  } else if (event.key === "." || event.key === ",") {
    enterDecimal();
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculate();
  } else if (event.key === "Backspace") {
    performAction("delete");
  } else if (event.key === "Escape") {
    reset();
  } else if (event.key === "%") {
    performAction("percent");
  } else if (["+", "-", "*", "/"].includes(event.key)) {
    event.preventDefault();
    chooseOperator(({ "-": "−", "*": "×", "/": "÷" })[event.key] || event.key);
  }
});

render();
