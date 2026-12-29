import { StatusBar } from "expo-status-bar";
import { useMemo } from "react";
import { createServices } from "./src/services";
import { asyncStorageAdapter } from "./src/store/asyncStorageAdapter";
import { withWriteFailureSwitch } from "./src/store/storage";
import { PlannerApp } from "./src/ui/PlannerApp";

export default function App() {
  const { services, failSwitch } = useMemo(() => {
    // AD-9: the dev-only switch exists only in development builds (__DEV__).
    const failable = __DEV__ ? withWriteFailureSwitch(asyncStorageAdapter) : undefined;
    return { services: createServices(failable ?? asyncStorageAdapter), failSwitch: failable };
  }, []);

  return (
    <>
      <PlannerApp services={services} failSwitch={failSwitch} />
      <StatusBar style="dark" />
    </>
  );
}
