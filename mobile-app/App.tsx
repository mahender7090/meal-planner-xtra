import React from "react";
import { AppShell } from "./src/app-shell";
import { PlanProvider } from "./src/state/plan-context";

export default function App() {
  return (
    <PlanProvider>
      <AppShell />
    </PlanProvider>
  );
}
