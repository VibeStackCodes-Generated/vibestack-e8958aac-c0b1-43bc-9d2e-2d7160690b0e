import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const buildEvaluator = (expression: string, lastAnswer: string) => {
  let prepared = expression;
  prepared = prepared.replace(/×/g, "*").replace(/÷/g, "/");
  prepared = prepared.replace(/\^/g, "**");
  prepared = prepared.replace(/π/g, "Math.PI");
  prepared = prepared.replace(/\bAns\b/g, lastAnswer || "0");
  prepared = prepared.replace(/\be\b/g, "Math.E");
  prepared = prepared.replace(/sin\(/g, "Math.sin(");
  prepared = prepared.replace(/cos\(/g, "Math.cos(");
  prepared = prepared.replace(/tan\(/g, "Math.tan(");
  prepared = prepared.replace(/log\(/g, "Math.log10(");
  prepared = prepared.replace(/ln\(/g, "Math.log(");
  prepared = prepared.replace(/sqrt\(/g, "Math.sqrt(");
  return prepared;
};

const buttonRows = [
  [
    { label: "AC", type: "control" },
    { label: "DEL", type: "control" },
    { label: "%", type: "operator" },
    { label: "÷", type: "operator" },
  ],
  [
    { label: "sin", value: "sin(", type: "function" },
    { label: "cos", value: "cos(", type: "function" },
    { label: "tan", value: "tan(", type: "function" },
    { label: "×", type: "operator" },
  ],
  [
    { label: "ln", value: "ln(", type: "function" },
    { label: "log", value: "log(", type: "function" },
    { label: "√", value: "sqrt(", type: "function" },
    { label: "-", type: "operator" },
  ],
  [
    { label: "7" },
    { label: "8" },
    { label: "9" },
    { label: "+", type: "operator" },
  ],
  [
    { label: "4" },
    { label: "5" },
    { label: "6" },
    { label: "^", type: "operator" },
  ],
  [
    { label: "1" },
    { label: "2" },
    { label: "3" },
    { label: "(", type: "operator" },
  ],
  [
    { label: "0" },
    { label: "." },
    { label: "π", type: "constant" },
    { label: ")", type: "operator" },
  ],
];

const bottomRow = [
  { label: "Ans", type: "constant" },
  { label: "e", type: "constant" },
  { label: "±", type: "control" },
  { label: "=", type: "equals" },
];

const Index = () => {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState("0");
  const [lastExpression, setLastExpression] = useState("");

  const flatButtons = useMemo(
    () => [...buttonRows.flat(), ...bottomRow].map((btn) => btn.label),
    []
  );

  const handleInput = (label: string, value?: string) => {
    if (label === "AC") {
      setExpression("");
      setLastExpression("");
      setResult("0");
      return;
    }
    if (label === "DEL") {
      setExpression((prev) => prev.slice(0, -1));
      return;
    }
    if (label === "=") {
      if (!expression.trim()) return;
      try {
        const prepared = buildEvaluator(expression, result);
        const computed = Function("Math", `return ${prepared}`)(Math);
        const formatted = Number.isFinite(computed)
          ? Number(computed.toPrecision(12)).toString()
          : "Error";
        setLastExpression(expression);
        setResult(formatted);
        setExpression("");
      } catch (error) {
        setResult("Error");
      }
      return;
    }
    if (label === "%") {
      setExpression((prev) => `${prev}*0.01`);
      return;
    }
    if (label === "±") {
      setExpression((prev) => {
        if (!prev) return "-";
        if (prev.startsWith("-")) return prev.slice(1);
        return `-${prev}`;
      });
      return;
    }
    const nextValue = value ?? label;
    setExpression((prev) => `${prev}${nextValue}`);
  };

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const key = event.key;
      if (key === "Enter") {
        event.preventDefault();
        handleInput("=");
        return;
      }
      if (key === "Backspace") {
        handleInput("DEL");
        return;
      }
      if (key === "Escape") {
        handleInput("AC");
        return;
      }
      if (flatButtons.includes(key)) {
        handleInput(key);
        return;
      }
      if (/^[0-9.+\-*/()]$/.test(key)) {
        handleInput(key, key.replace("*", "×").replace("/", "÷"));
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [expression, flatButtons, result]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_hsl(200_80%_92%),_hsl(220_40%_98%))] px-4 py-10 text-foreground">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
        <header className="flex flex-col gap-3">
          <Badge className="w-fit bg-primary/10 text-primary hover:bg-primary/15">
            QuantaCalc
          </Badge>
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-semibold md:text-4xl">
              Simple scientific calculations, zero clutter.
            </h1>
            <p className="text-muted-foreground md:text-lg">
              Type with your keyboard or tap the keypad to access trigonometry,
              logarithms, constants, and quick operators.
            </p>
          </div>
        </header>

        <Card className="grid gap-6 bg-white/80 p-6 shadow-xl shadow-primary/10 backdrop-blur md:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col gap-6">
            <div className="rounded-3xl border border-border bg-white/70 p-5">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-muted-foreground">
                <span>Scientific Mode</span>
                <span>Radians</span>
              </div>
              <Separator className="my-4" />
              <div className="flex min-h-[160px] flex-col justify-between gap-4">
                <div className="text-sm text-muted-foreground">
                  {lastExpression || "Ready"}
                </div>
                <div className="text-right text-3xl font-semibold md:text-4xl">
                  {expression || result}
                </div>
                <div className="text-right text-xs text-muted-foreground">
                  {expression
                    ? "Press = to calculate"
                    : "Answer stored in Ans"}
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-primary/10 p-5">
              <h3 className="text-sm font-semibold text-primary">Quick tips</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>Use "Ans" to insert the previous result.</li>
                <li>Wrap trig functions with parentheses, e.g. sin(45).</li>
                <li>Exponentiate with ^ (example: 2^3).</li>
              </ul>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-white/90 p-4">
            <div className="grid gap-3">
              {buttonRows.map((row, rowIndex) => (
                <div key={rowIndex} className="grid grid-cols-4 gap-3">
                  {row.map((btn) => (
                    <Button
                      key={btn.label}
                      variant={btn.type === "operator" ? "secondary" : "outline"}
                      className={`h-12 rounded-2xl text-base font-semibold shadow-sm transition hover:shadow-md md:h-14 md:text-lg ${
                        btn.type === "control"
                          ? "bg-muted text-muted-foreground"
                          : ""
                      } ${
                        btn.type === "function"
                          ? "bg-accent text-accent-foreground"
                          : ""
                      } ${
                        btn.type === "constant" ? "bg-secondary" : ""
                      }`}
                      onClick={() => handleInput(btn.label, btn.value)}
                    >
                      {btn.label}
                    </Button>
                  ))}
                </div>
              ))}
              <div className="grid grid-cols-4 gap-3">
                {bottomRow.map((btn) => (
                  <Button
                    key={btn.label}
                    variant={btn.type === "equals" ? "default" : "outline"}
                    className={`h-12 rounded-2xl text-base font-semibold shadow-sm md:h-14 md:text-lg ${
                      btn.type === "equals" ? "bg-primary text-white" : ""
                    }`}
                    onClick={() => handleInput(btn.label)}
                  >
                    {btn.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Index;