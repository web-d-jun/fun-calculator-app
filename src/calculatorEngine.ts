export type Operation = "+" | "-" | "*" | "/";

export interface CalculatorState {
  display: string;
  caption: string;
  stored: number | null;
  operation: Operation | null;
  replace: boolean;
  result: boolean;
}

export const initialCalculatorState: CalculatorState = {
  display: "0",
  caption: "숫자를 눌러 시작해요",
  stored: null,
  operation: null,
  replace: false,
  result: false,
};

export function operatorGlyph(operation: Operation | null): string {
  switch (operation) {
    case "/":
      return "÷";
    case "*":
      return "×";
    case "-":
      return "−";
    default:
      return operation ?? "";
  }
}

function valueOf(display: string): number {
  return Number(display.replace(/,/g, "").replace("−", "-")) || 0;
}

function calculate(
  left: number,
  right: number,
  operation: Operation,
): number | null {
  switch (operation) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "*":
      return left * right;
    case "/":
      return right === 0 ? null : left / right;
  }
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "오류!";
  const absolute = Math.abs(value);
  if (
    absolute >= 100_000_000_000 ||
    (absolute !== 0 && absolute < 0.0000001)
  ) {
    return value.toExponential(6).replace("+", "");
  }

  const clean = value.toFixed(8).replace(/\.?0+$/, "");
  const [integer, fraction] = clean.split(".");
  const negative = integer.startsWith("-");
  const digits = negative ? integer.slice(1) : integer;
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${negative ? "−" : ""}${grouped}${fraction ? `.${fraction}` : ""}`;
}

function errorState(): CalculatorState {
  return {
    display: "오류!",
    caption: "0으로는 나눌 수 없어요 🙈",
    stored: null,
    operation: null,
    replace: true,
    result: false,
  };
}

export function inputDigit(
  state: CalculatorState,
  digit: string,
): CalculatorState {
  const plain = state.display.replace(/,/g, "").replace("−", "-");
  let display = state.display;
  let replace = state.replace;
  let result = state.result;

  if (replace || result || plain === "0" || state.display === "오류!") {
    display = digit;
    replace = false;
    result = false;
  } else if (plain.replace(/[-.]/g, "").length < 11) {
    display = `${plain}${digit}`;
  }

  return {
    ...state,
    display,
    replace,
    result,
    caption:
      state.operation === null || state.stored === null
        ? "좋아요, 계속 가볼까요?"
        : `${formatNumber(state.stored)} ${operatorGlyph(state.operation)} …`,
  };
}

export function inputDecimal(state: CalculatorState): CalculatorState {
  if (state.replace || state.result || state.display === "오류!") {
    return { ...state, display: "0.", replace: false, result: false };
  }
  if (!state.display.includes(".")) {
    return {
      ...state,
      display: `${state.display.replace(/,/g, "")}.`,
    };
  }
  return state;
}

export function inputOperator(
  originalState: CalculatorState,
  operation: Operation,
): CalculatorState {
  const state =
    originalState.display === "오류!"
      ? { ...initialCalculatorState, caption: "깨끗하게 지웠어요 ✨" }
      : originalState;
  const current = valueOf(state.display);
  let stored = state.stored;
  let display = state.display;

  if (state.operation !== null && !state.replace && stored !== null) {
    const answer = calculate(stored, current, state.operation);
    if (answer === null) return errorState();
    stored = answer;
    display = formatNumber(answer);
  } else {
    stored = current;
  }

  return {
    ...state,
    display,
    stored,
    operation,
    replace: true,
    result: false,
    caption: `${formatNumber(stored)} ${operatorGlyph(operation)} …`,
  };
}

export function equals(state: CalculatorState): {
  state: CalculatorState;
  shouldCelebrate: boolean;
} {
  if (state.operation === null || state.stored === null) {
    return { state, shouldCelebrate: true };
  }

  const right = valueOf(state.display);
  const answer = calculate(state.stored, right, state.operation);
  if (answer === null) {
    return { state: errorState(), shouldCelebrate: false };
  }

  return {
    state: {
      display: formatNumber(answer),
      caption: `${formatNumber(state.stored)} ${operatorGlyph(state.operation)} ${formatNumber(right)} =`,
      stored: null,
      operation: null,
      replace: true,
      result: true,
    },
    shouldCelebrate: true,
  };
}

export function clearCalculator(): CalculatorState {
  return { ...initialCalculatorState, caption: "깨끗하게 지웠어요 ✨" };
}

export function toggleSign(state: CalculatorState): CalculatorState {
  if (state.display === "0" || state.display === "오류!") return state;
  const next = -valueOf(state.display);
  return {
    ...state,
    display: formatNumber(next),
    caption: next < 0 ? "반대편으로 슝!" : "다시 플러스로!",
  };
}

export function percent(state: CalculatorState): CalculatorState {
  if (state.display === "오류!") return state;
  return {
    ...state,
    display: formatNumber(valueOf(state.display) / 100),
    caption: "100으로 나눴어요",
    replace: true,
  };
}

export function backspace(state: CalculatorState): CalculatorState {
  if (state.replace || state.display === "오류!") return state;
  const plain = state.display.replace(/,/g, "").replace("−", "-");
  const display =
    plain.length <= 1 || (plain.length === 2 && plain.startsWith("-"))
      ? "0"
      : plain.slice(0, -1);
  return { ...state, display, caption: "한 칸 뒤로 쏙" };
}
