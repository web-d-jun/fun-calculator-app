import { useHaptic } from "@toss/tds-mobile";
import {
  type CSSProperties,
  type MouseEventHandler,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import "./App.css";
import {
  backspace,
  clearCalculator,
  equals,
  initialCalculatorState,
  inputDecimal,
  inputDigit,
  inputOperator,
  operatorGlyph,
  percent,
  toggleSign,
  type Operation,
} from "./calculatorEngine";
import { InAppAdsPage } from "./pages/InAppAdsPage";

type KeyKind = "number" | "utility" | "operation" | "equals";

interface CalculatorKeyProps {
  label: string;
  kind?: KeyKind;
  wide?: boolean;
  selected?: boolean;
  onPress: () => void;
}

function CalculatorKey({
  label,
  kind = "number",
  wide = false,
  selected = false,
  onPress,
}: CalculatorKeyProps) {
  const [pressed, setPressed] = useState(false);
  const handleClick: MouseEventHandler<HTMLButtonElement> = () => {
    setPressed(false);
    window.requestAnimationFrame(() => setPressed(true));
    onPress();
  };

  return (
    <button
      type="button"
      className={`calculator-key calculator-key--${kind}${wide ? " calculator-key--wide" : ""}${selected ? " is-selected" : ""}${pressed ? " is-pressed" : ""}`}
      aria-label={`${label} 버튼`}
      onClick={handleClick}
      onAnimationEnd={() => setPressed(false)}
    >
      <span>{label}</span>
    </button>
  );
}

interface ParticleStyle extends CSSProperties {
  "--x": string;
  "--y": string;
  "--spin": string;
  "--delay": string;
  "--particle-color": string;
}

function seededRandom(seed: number) {
  let value = seed || 1;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function Confetti({ seed }: { seed: number }) {
  const particles = useMemo(() => {
    const random = seededRandom(seed);
    const colors = [
      "#ff5c8a",
      "#ffd84d",
      "#50c8ff",
      "#72e9a3",
      "#8e72e9",
    ];

    return Array.from({ length: 34 }, (_, index) => {
      const angle = Math.PI * (1.12 + random() * 0.76);
      const distance = 130 + random() * 240;
      const style: ParticleStyle = {
        "--x": `${Math.cos(angle) * distance}px`,
        "--y": `${Math.sin(angle) * distance + 145}px`,
        "--spin": `${360 + random() * 720}deg`,
        "--delay": `${random() * 80}ms`,
        "--particle-color": colors[index % colors.length],
      };
      return (
        <i
          key={index}
          className={index % 3 === 0 ? "round" : ""}
          style={style}
        />
      );
    });
  }, [seed]);

  return (
    <div className="confetti" aria-hidden="true">
      {particles}
    </div>
  );
}

function App() {
  const [page, setPage] = useState<"calculator" | "ads">("calculator");
  const [state, setState] = useState(initialCalculatorState);
  const [partySeed, setPartySeed] = useState(0);
  const haptic = useHaptic();

  const vibrate = useCallback(
    (type: "tickWeak" | "softWeak" | "basicMedium") => {
      try {
        haptic.generate({ type });
      } catch {
        // 브라우저 미리보기처럼 햅틱을 지원하지 않는 환경에서는 건너뛰어요.
      }
    },
    [haptic],
  );

  const digit = useCallback(
    (value: string) => {
      vibrate("tickWeak");
      setState((current) => inputDigit(current, value));
    },
    [vibrate],
  );

  const decimal = useCallback(() => {
    vibrate("tickWeak");
    setState(inputDecimal);
  }, [vibrate]);

  const operation = useCallback(
    (value: Operation) => {
      vibrate("softWeak");
      setState((current) => inputOperator(current, value));
    },
    [vibrate],
  );

  const showResult = useCallback(() => {
    vibrate("basicMedium");
    const result = equals(state);
    setState(result.state);
    if (result.shouldCelebrate) setPartySeed((seed) => seed + 1);
  }, [state, vibrate]);

  const clear = useCallback(() => {
    vibrate("softWeak");
    setState(clearCalculator());
  }, [vibrate]);

  const sign = useCallback(() => {
    vibrate("tickWeak");
    setState(toggleSign);
  }, [vibrate]);

  const toPercent = useCallback(() => {
    vibrate("tickWeak");
    setState(percent);
  }, [vibrate]);

  useEffect(() => {
    if (page !== "calculator") return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (/^\d$/.test(event.key)) digit(event.key);
      else if (event.key === ".") decimal();
      else if (["+", "-", "*", "/"].includes(event.key)) {
        operation(event.key as Operation);
      } else if (event.key === "=" || event.key === "Enter") showResult();
      else if (event.key === "Backspace") setState(backspace);
      else if (event.key === "Escape") clear();
      else if (event.key === "%") toPercent();
      else return;
      event.preventDefault();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [clear, decimal, digit, operation, page, showResult, toPercent]);

  if (page === "ads") {
    return (
      <main className="ads-page">
        <InAppAdsPage onBack={() => setPage("calculator")} />
      </main>
    );
  }

  const selectedOperator = operatorGlyph(state.operation);

  return (
    <main className="calculator-app">
      <div
        className="background-blob background-blob--pink"
        aria-hidden="true"
      />
      <div
        className="background-blob background-blob--blue"
        aria-hidden="true"
      />
      <div className="zap-sticker" aria-hidden="true">
        ZAP!
      </div>

      <section className="calculator-shell" aria-label="POP! CALC 계산기">
        <header className="calculator-heading">
          <h1>POP! CALC</h1>
          <p>
            오늘도 계산 완료! <span aria-hidden="true">✦</span>
          </p>
          <button
            type="button"
            className="ads-link"
            onClick={() => setPage("ads")}
            aria-label="인앱광고 테스트 화면 열기"
          >
            AD
          </button>
        </header>

        <div className="calculator-panel">
          <div className="calculator-display">
            <div className="calculator-caption">
              <span className="status-dot" aria-hidden="true" />
              <span>{state.caption}</span>
            </div>
            <output
              key={`${state.display}-${state.caption}`}
              className={state.display === "오류!" ? "is-error" : ""}
              aria-live="polite"
              aria-label={`계산 결과 ${state.display}`}
            >
              {state.display}
            </output>
          </div>

          <div className="calculator-keypad">
            <div className="key-row">
              <CalculatorKey label="AC" kind="utility" onPress={clear} />
              <CalculatorKey label="±" kind="utility" onPress={sign} />
              <CalculatorKey label="%" kind="utility" onPress={toPercent} />
              <CalculatorKey
                label="÷"
                kind="operation"
                selected={selectedOperator === "÷"}
                onPress={() => operation("/")}
              />
            </div>
            <div className="key-row">
              <CalculatorKey label="7" onPress={() => digit("7")} />
              <CalculatorKey label="8" onPress={() => digit("8")} />
              <CalculatorKey label="9" onPress={() => digit("9")} />
              <CalculatorKey
                label="×"
                kind="operation"
                selected={selectedOperator === "×"}
                onPress={() => operation("*")}
              />
            </div>
            <div className="key-row">
              <CalculatorKey label="4" onPress={() => digit("4")} />
              <CalculatorKey label="5" onPress={() => digit("5")} />
              <CalculatorKey label="6" onPress={() => digit("6")} />
              <CalculatorKey
                label="−"
                kind="operation"
                selected={selectedOperator === "−"}
                onPress={() => operation("-")}
              />
            </div>
            <div className="key-row">
              <CalculatorKey label="1" onPress={() => digit("1")} />
              <CalculatorKey label="2" onPress={() => digit("2")} />
              <CalculatorKey label="3" onPress={() => digit("3")} />
              <CalculatorKey
                label="+"
                kind="operation"
                selected={selectedOperator === "+"}
                onPress={() => operation("+")}
              />
            </div>
            <div className="key-row">
              <CalculatorKey label="0" wide onPress={() => digit("0")} />
              <CalculatorKey label="." onPress={decimal} />
              <CalculatorKey label="=" kind="equals" onPress={showResult} />
            </div>
          </div>
        </div>

        <p className="keyboard-hint">
          <span aria-hidden="true">⌨</span>
          키보드로도 톡톡 입력할 수 있어요
        </p>
      </section>

      {partySeed > 0 && <Confetti key={partySeed} seed={partySeed} />}
    </main>
  );
}

export default App;
