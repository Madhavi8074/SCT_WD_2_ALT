const display = document.getElementById("display");
const buttons = document.querySelector(".buttons");

let expression = "";

/* ================= EVENT HANDLING ================= */
buttons.addEventListener("click", e => {
  const btn = e.target;
  if (!btn.tagName === "BUTTON") return;

  if (btn.dataset.value) {
    appendValue(btn.dataset.value);
  }

  if (btn.dataset.action === "clear") {
    clearDisplay();
  }

  if (btn.dataset.action === "delete") {
    deleteLast();
  }

  if (btn.dataset.action === "equals") {
    calculate();
  }
});

/* ================= KEYBOARD SUPPORT ================= */
document.addEventListener("keydown", e => {
  if ("0123456789+-*/().".includes(e.key)) appendValue(e.key);
  if (e.key === "Enter") calculate();
  if (e.key === "Backspace") deleteLast();
  if (e.key === "Escape") clearDisplay();
});

/* ================= FUNCTIONS ================= */
function appendValue(value) {
  expression += value;
  display.textContent = expression;
}

function clearDisplay() {
  expression = "";
  display.textContent = "0";
}

function deleteLast() {
  expression = expression.slice(0, -1);
  display.textContent = expression || "0";
}

function calculate() {
  try {
    const result = evaluateExpression(expression);
    expression = result.toString();
    display.textContent = expression;
  } catch {
    display.textContent = "Error";
    expression = "";
  }
}

/* ================= EXPRESSION PARSER ================= */
/* Shunting Yard Algorithm */
function evaluateExpression(expr) {
  const tokens = expr.match(/(\d+\.?\d*|\+|\-|\*|\/|\(|\))/g);
  const output = [];
  const operators = [];

  const precedence = { "+": 1, "-": 1, "*": 2, "/": 2 };

  for (let token of tokens) {
    if (!isNaN(token)) {
      output.push(Number(token));
    } else if (token in precedence) {
      while (
        operators.length &&
        precedence[operators.at(-1)] >= precedence[token]
      ) {
        output.push(operators.pop());
      }
      operators.push(token);
    } else if (token === "(") {
      operators.push(token);
    } else if (token === ")") {
      while (operators.at(-1) !== "(") {
        output.push(operators.pop());
      }
      operators.pop();
    }
  }

  while (operators.length) output.push(operators.pop());

  return evaluateRPN(output);
}

/* Reverse Polish Notation */
function evaluateRPN(tokens) {
  const stack = [];

  for (let token of tokens) {
    if (typeof token === "number") {
      stack.push(token);
    } else {
      const b = stack.pop();
      const a = stack.pop();

      switch (token) {
        case "+": stack.push(a + b); break;
        case "-": stack.push(a - b); break;
        case "*": stack.push(a * b); break;
        case "/": stack.push(a / b); break;
      }
    }
  }

  return stack[0];
}
