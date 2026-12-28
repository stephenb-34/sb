"use client";

import { useState } from "react";
import { Stage } from "@/components/Stage";

export function Opening({ year }: { year: number }) {
  const [run, setRun] = useState({ count: 0, start: 0 });
  return (
    <Stage
      key={run.count}
      year={year}
      start={run.start}
      onRestart={(start) => setRun(({ count }) => ({ count: count + 1, start }))}
    />
  );
}
