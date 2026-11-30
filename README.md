# Vanilla JS Arithmetic Calculator

A responsive, keyboard-accessible calculator built with semantic HTML5, modern CSS Grid, and vanilla JavaScript. Designed with a safe, custom Shunting-Yard expression parser (zero `eval()`), live expression preview, and floating-point precision normalization.

## Features
* **Core Arithmetic:** Addition (`+`), subtraction (`−`), multiplication (`×`), and division (`÷`) with proper operator precedence.
* **Real-Time Result Preview:** Displays the live evaluated result beneath the active expression as you type.
* **Full Keyboard Mapping:** Supports `0-9`, `.`, `+`, `-`, `*`, `/`, `Enter`/`=`, `Backspace`, and `Escape` with synchronized button press animations.
* **Safe Expression Engine:** Custom tokenizer and two-stack Shunting-Yard evaluator—eliminating arbitrary code execution risks from `eval()`.
* **Floating-Point Normalization:** Resolves standard JavaScript binary floating-point rounding anomalies (e.g., `0.1 + 0.2 === 0.3`).

## Project Structure
```text
calculator/
├── index.html      # Semantic markup and ARIA attributes
├── style.css       # CSS custom properties, Grid keypad, and responsive styling
├── script.js       # State management, Shunting-Yard parser, and keyboard listeners
├── PRD.md          # Product Requirements Document
└── README.md       # Project documentation