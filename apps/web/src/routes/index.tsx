import { createFileRoute } from "@tanstack/react-router";
import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";

import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/")({
  component: HomeComponent,
});

type StructureMode = "stack" | "queue";

type StructureNode = {
  id: number;
  value: number;
};

const INITIAL_NODES: StructureNode[] = [
  { id: 1, value: 12 },
  { id: 2, value: 27 },
  { id: 3, value: 45 },
];

const NODE_SPRING = {
  type: "spring",
  stiffness: 320,
  damping: 30,
} as const;

function HomeComponent() {
  const [mode, setMode] = useState<StructureMode>("stack");
  const [nodes, setNodes] = useState<StructureNode[]>(INITIAL_NODES);
  const [rawValue, setRawValue] = useState("60");
  const [lastAction, setLastAction] = useState<string>("Ready");
  const [activeNodeId, setActiveNodeId] = useState<number | null>(null);

  useEffect(() => {
    if (activeNodeId === null) return;

    const timer = window.setTimeout(() => {
      setActiveNodeId(null);
    }, 700);

    return () => window.clearTimeout(timer);
  }, [activeNodeId]);

  const maxId = useMemo(() => {
    return nodes.reduce((result, node) => Math.max(result, node.id), 0);
  }, [nodes]);

  const parseInputValue = () => {
    const parsed = Number(rawValue);
    if (Number.isNaN(parsed)) {
      setLastAction("Please enter a valid number.");
      return null;
    }
    return parsed;
  };

  const handleInsert = () => {
    const value = parseInputValue();
    if (value === null) return;

    const nextNode = { id: maxId + 1, value };
    setNodes((current) => [...current, nextNode]);
    setActiveNodeId(nextNode.id);
    setLastAction(mode === "stack" ? `Push ${value}` : `Enqueue ${value}`);
  };

  const handleRemove = () => {
    if (nodes.length === 0) {
      setLastAction(mode === "stack" ? "Stack is empty." : "Queue is empty.");
      return;
    }

    const removedNode = mode === "stack" ? nodes[nodes.length - 1] : nodes[0];
    setNodes((current) =>
      mode === "stack" ? current.slice(0, -1) : current.slice(1),
    );
    setLastAction(
      mode === "stack"
        ? `Pop ${removedNode.value}`
        : `Dequeue ${removedNode.value}`,
    );
  };

  const handleReset = () => {
    setNodes(INITIAL_NODES);
    setActiveNodeId(null);
    setLastAction("Reset to initial values.");
  };

  const switchMode = (nextMode: StructureMode) => {
    setMode(nextMode);
    setActiveNodeId(null);
    setLastAction(
      nextMode === "stack"
        ? "Switched to stack."
        : "Switched to queue.",
    );
  };

  const stackTop = nodes[nodes.length - 1];
  const queueFront = nodes[0];
  const queueRear = nodes[nodes.length - 1];

  const { theme, setTheme } = useTheme();

  const cycleTheme = () => {
    if (theme === "dark") setTheme("light");
    else if (theme === "light") setTheme("system");
    else setTheme("dark");
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-8">
      {/* Page title + theme toggle */}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-tight">
            Algorithm Visualizer
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Interactive data structure playground
          </p>
        </div>
        <button
          type="button"
          onClick={cycleTheme}
          className="mt-1 flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Sun className="hidden size-3.5 dark:block" />
          <Moon className="block size-3.5 dark:hidden" />
          <span className="capitalize">{theme}</span>
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        {/* ─── Controls sidebar ─── */}
        <aside className="space-y-6">
          {/* Preset selector */}
          <div className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
              Structure
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {(["stack", "queue"] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => switchMode(preset)}
                  className={`rounded-md px-3 py-2 text-xs font-medium capitalize transition-colors ${
                    mode === preset
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Operations */}
          <div className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
              Operations
            </p>
            <Input
              type="number"
              value={rawValue}
              onChange={(e) => setRawValue(e.target.value)}
              placeholder="Value"
              className="rounded-md"
            />
            <div className="grid grid-cols-2 gap-1.5">
              <Button onClick={handleInsert} className="rounded-md">
                {mode === "stack" ? "Push" : "Enqueue"}
              </Button>
              <Button
                variant="outline"
                onClick={handleRemove}
                className="rounded-md"
              >
                {mode === "stack" ? "Pop" : "Dequeue"}
              </Button>
            </div>
            <Button
              variant="secondary"
              className="w-full rounded-md"
              onClick={handleReset}
            >
              Reset
            </Button>
          </div>

          {/* Snapshot */}
          <div className="space-y-2 rounded-md bg-muted/50 p-3">
            <p className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
              Snapshot
            </p>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Size</span>
                <span className="font-medium">{nodes.length}</span>
              </div>
              {mode === "stack" ? (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Top</span>
                  <span className="font-medium">
                    {stackTop ? stackTop.value : "—"}
                  </span>
                </div>
              ) : (
                <>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Front</span>
                    <span className="font-medium">
                      {queueFront ? queueFront.value : "—"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Rear</span>
                    <span className="font-medium">
                      {queueRear ? queueRear.value : "—"}
                    </span>
                  </div>
                </>
              )}
            </div>
            <div className="mt-2 border-t border-border/40 pt-2">
              <p className="text-[10px] text-muted-foreground">{lastAction}</p>
            </div>
          </div>
        </aside>

        {/* ─── Visualizer canvas ─── */}
        <div className="flex flex-col rounded-lg border border-border/60 bg-card">
          {/* Canvas header */}
          <div className="flex items-baseline justify-between border-b border-border/40 px-5 py-3">
            <h2 className="font-serif text-lg font-medium">
              {mode === "stack" ? "Stack" : "Queue"}
            </h2>
            <span className="text-[11px] text-muted-foreground">
              {mode === "stack" ? "LIFO" : "FIFO"}
            </span>
          </div>

          {/* Fixed-size canvas — prevents layout shift */}
          <div className="flex min-h-[380px] items-center justify-center p-6">
            {mode === "stack" ? (
              <StackView
                nodes={nodes}
                activeNodeId={activeNodeId}
              />
            ) : (
              <QueueView
                nodes={nodes}
                activeNodeId={activeNodeId}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Stack View ─── */

function StackView({
  nodes,
  activeNodeId,
}: {
  nodes: StructureNode[];
  activeNodeId: number | null;
}) {
  return (
    <div className="flex w-full max-w-[240px] flex-col items-stretch">
      {/* Top marker */}
      <div className="mb-2 flex items-center gap-2">
        <div className="h-px flex-1 bg-primary/30" />
        <span className="text-[10px] font-medium uppercase tracking-widest text-primary/60">
          Top
        </span>
        <div className="h-px flex-1 bg-primary/30" />
      </div>

      {/* Nodes container */}
      <div className="relative min-h-[260px]">
        <AnimatePresence mode="popLayout">
          {nodes.length === 0 ? (
            <motion.p
              key="stack-empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-20 text-center text-xs text-muted-foreground italic"
            >
              Empty
            </motion.p>
          ) : (
            [...nodes].reverse().map((node, i) => {
              const isTop = i === 0;
              const isActive = activeNodeId === node.id;

              return (
                <motion.div
                  key={node.id}
                  layout
                  initial={{ opacity: 0, y: -20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -16, scale: 0.92 }}
                  transition={NODE_SPRING}
                  className={`mb-1.5 flex items-center justify-between rounded-md border px-4 py-3 ${
                    isActive
                      ? "border-primary/50 bg-primary/10"
                      : isTop
                        ? "border-primary/25 bg-primary/[0.04]"
                        : "border-border/60 bg-card"
                  }`}
                >
                  <span className="text-[10px] tabular-nums text-muted-foreground">
                    {node.id}
                  </span>
                  <span className="font-serif text-base font-medium">
                    {node.value}
                  </span>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* Bottom marker */}
      <div className="mt-2 flex items-center gap-2">
        <div className="h-px flex-1 bg-border" />
        <span className="text-[10px] tracking-widest text-muted-foreground/50">
          ▪
        </span>
        <div className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}

/* ─── Queue View ─── */

function QueueView({
  nodes,
  activeNodeId,
}: {
  nodes: StructureNode[];
  activeNodeId: number | null;
}) {
  return (
    <div className="flex w-full flex-col items-stretch">
      {/* Direction markers */}
      <div className="mb-3 flex items-center justify-between px-1">
        <span className="text-[10px] font-medium uppercase tracking-widest text-primary/60">
          Front
        </span>
        <div className="mx-3 h-px flex-1 bg-border" />
        <span className="text-[10px] font-medium uppercase tracking-widest text-primary/60">
          Rear
        </span>
      </div>

      {/* Nodes row */}
      <div className="flex min-h-[260px] items-center">
        <AnimatePresence mode="popLayout">
          {nodes.length === 0 ? (
            <motion.p
              key="queue-empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full text-center text-xs text-muted-foreground italic"
            >
              Empty
            </motion.p>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {nodes.map((node, i) => {
                const isFront = i === 0;
                const isActive = activeNodeId === node.id;

                return (
                  <motion.div
                    key={node.id}
                    layout
                    initial={{ opacity: 0, x: 20, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -20, scale: 0.92 }}
                    transition={NODE_SPRING}
                    className={`flex h-16 min-w-[72px] flex-col items-center justify-center rounded-md border px-4 ${
                      isActive
                        ? "border-primary/50 bg-primary/10"
                        : isFront
                          ? "border-primary/25 bg-primary/[0.04]"
                          : "border-border/60 bg-card"
                    }`}
                  >
                    <span className="font-serif text-base font-medium">
                      {node.value}
                    </span>
                    <span className="mt-0.5 text-[9px] tabular-nums text-muted-foreground">
                      {node.id}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
