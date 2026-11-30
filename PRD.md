# Product Requirements Document (PRD): Web Calculator

## 1. Overview
Build a responsive, zero-dependency web calculator using semantic HTML5, CSS3, and vanilla ES6+ JavaScript. The application performs standard arithmetic operations with real-time expression evaluation, full keyboard accessibility, and deterministic edge-case handling.

## 2. User Stories
* **US-01:** As a user, I want to click on-screen digit and operator buttons to construct mathematical expressions.
* **US-02:** As a user, I want to see both my active expression and a real-time preview of the evaluated result as I type.
* **US-03:** As a user, I want to clear the entire calculation (`AC`) or delete the last entered character (`DEL`) to correct mistakes quickly.
* **US-04:** As a user, I want to type numbers and operators using my physical keyboard and press `Enter` or `=` to finalize the calculation.
* **US-05:** As a user, I want clear feedback (e.g., `"Cannot divide by 0"`) rather than `NaN` or `Infinity` when attempting invalid operations.

## 3. Functional Requirements
1. **Arithmetic Operations:** Support Addition (`+`), Subtraction (`−`), Multiplication (`×`), and Division (`÷`) following standard operator precedence (PEMDAS/BODMAS).
2. **Input Management:**
   * Digits `0–9` and decimal point (`.`).
   * Prevent multiple decimal points within a single numeric operand (e.g., block `12.3.4`).
   * Replace consecutive binary operators instead of stacking them (e.g., typing `+` then `×` updates the trailing operator to `×`).
   * Auto-prepend `0` if a decimal point starts a new operand (e.g., `.5` becomes `0.5`).
3. **Display System:**
   * **Primary Display:** Shows the committed result or current active value.
   * **Secondary Display:** Shows the ongoing expression history and live preview result before `=` is pressed.
4. **Screen Clearing:**
   * `AC` (All Clear): Resets state, expression buffer, and display to `0`.
   * `DEL` (Backspace): Removes the last character from the current expression.
5. **Keyboard Support (Bonus):**
   * `0–9`, `.` -> Append digit/decimal
   * `+`, `-`, `*`, `/` -> Append operator (mapped visually to `+`, `−`, `×`, `÷`)
   * `Enter` or `=` -> Evaluate and commit result
   * `Backspace` -> Trigger `DEL`
   * `Escape` or `Delete` -> Trigger `AC`
   * Visual active-state feedback on the corresponding UI button during keypresses.

## 4. Non-Functional Requirements
* **Security:** Do **not** use `eval()` or `new Function()` for expression parsing; implement a deterministic tokenizer and Shunting-Yard / AST evaluator.
* **Precision:** Mitigate IEEE 754 floating-point artifacts (e.g., `0.1 + 0.2 = 0.3` instead of `0.30000000000000004`).
* **Responsiveness & Accessibility:** Mobile-first CSS Grid layout, minimum `44px × 44px` touch targets, `aria-live="polite"` on the display screen, and high-contrast focus states.

## 5. Edge Cases & Acceptance Criteria
| Scenario | Expected Behavior |
| :--- | :--- |
| Division by zero (`8 ÷ 0`) | Display `"Cannot divide by 0"` and reset cleanly on next numeric input. |
| Trailing operator on `=` (`5 + =`) | Strip trailing operator and evaluate `5`, or ignore incomplete trailing operator cleanly. |
| Pressing digit right after `=` | Start a brand-new expression instead of appending to the previous result. |
| Pressing operator right after `=` | Chain the previous result as the first operand of the new expression. |
| Floating-point addition (`0.1 + 0.2`) | Outputs `0.3` cleanly. |