const expressionDisplay = document.getElementById("expression-display");
const previewDisplay = document.getElementById("preview-display");
const keypad = document.querySelector(".keypad");

const OPERATORS = new Set(["+", "−", "×", "÷"]);
const PRECEDENCE = { "+": 1, "−": 1, "×": 2, "÷": 2 };

const state = {
  expression: "0",
  justEvaluated: false,
  hasError: false,
};

/**
 * Formats a number to avoid IEEE 754 floating-point artifacts (e.g., 0.1 + 0.2).
 */
function formatNumber(num) {
  if (!Number.isFinite(num)) return "Cannot divide by 0";
  const rounded = Math.round((num + Number.EPSILON) * 1e10) / 1e10;
  return String(rounded);
}

/**
 * Tokenizes an arithmetic string into numbers and operators.
 */
function tokenize(expr) {
  const tokens = [];
  let numBuffer = "";

  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    const isUnaryMinus =
      ch === "−" && (i === 0 || OPERATORS.has(expr[i - 1]));

    if ((ch >= "0" && ch <= "9") || ch === "." || isUnaryMinus) {
      numBuffer += ch === "−" ? "-" : ch;
    } else if (OPERATORS.has(ch)) {
      if (numBuffer !== "") {
        tokens.push(parseFloat(numBuffer));
        numBuffer = "";
      }
      tokens.push(ch);
    }
  }

  if (numBuffer !== "" && numBuffer !== "-") {
    tokens.push(parseFloat(numBuffer));
  }

  return tokens;
}

/**
 * Evaluates tokenized expression safely using Shunting-Yard (no eval).
 */
function evaluateTokens(tokens) {
  if (tokens.length === 0) return null;

  // Strip trailing operator for real-time preview evaluation
  const cleanTokens = OPERATORS.has(tokens[tokens.length - 1])
    ? tokens.slice(0, -1)
    : tokens;

  if (cleanTokens.length < 3) return null;

  const values = [];
  const ops = [];

  const applyOp = () => {
    const op = ops.pop();
    const b = values.pop();
    const a = values.pop();
    if (op === "+") values.push(a + b);
    if (op === "−") values.push(a - b);
    if (op === "×") values.push(a * b);
    if (op === "÷") {
      if (b === 0) throw new Error("DIV_ZERO");
      values.push(a / b);
    }
  };

  for (const token of cleanTokens) {
    if (typeof token === "number") {
      values.push(token);
    } else if (OPERATORS.has(token)) {
      while (
        ops.length &&
        PRECEDENCE[ops[ops.length - 1]] >= PRECEDENCE[token]
      ) {
        applyOp();
      }
      ops.push(token);
    }
  }

  while (ops.length) {
    applyOp();
  }

  return values[0];
}

function getCurrentOperand(expr) {
  const parts = expr.split(/[+−×÷]/);
  return parts[parts.length - 1];
}

function updateUI() {
  expressionDisplay.textContent = state.expression;

  if (state.hasError) {
    previewDisplay.textContent = "";
    return;
  }

  try {
    const tokens = tokenize(state.expression);
    const result = evaluateTokens(tokens);
    previewDisplay.textContent = result !== null ? `= ${formatNumber(result)}` : "";
  } catch (err) {
    previewDisplay.textContent =
      err.message === "DIV_ZERO" ? "Cannot divide by 0" : "";
  }
}

function inputDigit(digit) {
  if (state.hasError || state.justEvaluated) {
    state.expression = digit === "." ? "0." : digit;
    state.hasError = false;
    state.justEvaluated = false;
    updateUI();
    return;
  }

  const currentOperand = getCurrentOperand(state.expression);

  if (digit === ".") {
    if (currentOperand.includes(".")) return;
    state.expression += currentOperand === "" ? "0." : ".";
  } else if (state.expression === "0") {
    state.expression = digit;
  } else if (currentOperand === "0") {
    state.expression = state.expression.slice(0, -1) + digit;
  } else {
    state.expression += digit;
  }

  updateUI();
}

function inputOperator(op) {
  if (state.hasError) {
    state.expression = "0";
    state.hasError = false;
  }

  state.justEvaluated = false;
  const lastChar = state.expression.slice(-1);

  if (lastChar === ".") {
    state.expression = state.expression.slice(0, -1) + op;
  } else if (OPERATORS.has(lastChar)) {
    state.expression = state.expression.slice(0, -1) + op;
  } else {
    state.expression += op;
  }

  updateUI();
}

function clearAll() {
  state.expression = "0";
  state.justEvaluated = false;
  state.hasError = false;
  updateUI();
}

function deleteLast() {
  if (state.hasError || state.justEvaluated) {
    clearAll();
    return;
  }

  state.expression =
    state.expression.length > 1 ? state.expression.slice(0, -1) : "0";
  updateUI();
}

function commitCalculation() {
  if (state.hasError) return;

  try {
    const tokens = tokenize(state.expression);
    if (tokens.length === 0) return;

    // If single number with trailing operator (e.g., "5+"), strip operator
    if (tokens.length === 2 && OPERATORS.has(tokens[1])) {
      state.expression = formatNumber(tokens[0]);
      state.justEvaluated = true;
      updateUI();
      return;
    }

    const result = evaluateTokens(tokens);
    if (result !== null) {
      state.expression = formatNumber(result);
      state.justEvaluated = true;
      previewDisplay.textContent = "";
      expressionDisplay.textContent = state.expression;
    }
  } catch (err) {
    state.expression =
      err.message === "DIV_ZERO" ? "Cannot divide by 0" : "Error";
    state.hasError = true;
    previewDisplay.textContent = "";
    expressionDisplay.textContent = state.expression;
  }
}

keypad.addEventListener("click", (event) => {
  const btn = event.target.closest("button");
  if (!btn) return;

  if (btn.dataset.digit) inputDigit(btn.dataset.digit);
  else if (btn.dataset.operator) inputOperator(btn.dataset.operator);
  else if (btn.dataset.action === "clear") clearAll();
  else if (btn.dataset.action === "delete") deleteLast();
  else if (btn.dataset.action === "equals") commitCalculation();
});

document.addEventListener("keydown", (event) => {
  const keyMap = {
    "/": "/",
    "*": "*",
    "-": "-",
    "+": "+",
    Enter: "Enter",
    "=": "Enter",
    Backspace: "Backspace",
    Escape: "Escape",
    Delete: "Escape",
  };

  const normalizedKey =
    event.key >= "0" && event.key <= "9"
      ? event.key
      : event.key === "."
      ? "."
      : keyMap[event.key];

  if (!normalizedKey) return;
  event.preventDefault();

  const targetBtn = document.querySelector(`[data-key="${normalizedKey}"]`);
  if (targetBtn) {
    targetBtn.classList.add("is-pressed");
    targetBtn.click();
    setTimeout(() => targetBtn.classList.remove("is-pressed"), 120);
  }
});