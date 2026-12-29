import { useEffect, useState } from "react";

/** A message, optionally with an Undo that runs the reverse of the change (see changes.ts). */
export interface ToastMessage {
  text: string;
  undo?: () => Promise<void>;
}

const PLAIN_MS = 3000;
const UNDO_MS = 6000;

export function useToast() {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.undo ? UNDO_MS : PLAIN_MS);
    return () => clearTimeout(timer);
  }, [toast]);
  return { toast, show: setToast, dismiss: () => setToast(null) };
}
