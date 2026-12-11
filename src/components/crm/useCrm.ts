"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CrmModel, Entry } from "@/lib/crm-sim";
import { CrmWorker, type CrmFailure, type CrmStart } from "@/lib/crm-sim/client";

export type Crm = {
  model: CrmModel | null;
  /** Why the emulator stopped: it couldn't load, or a script ran too long. */
  failure: CrmFailure | null;
  /** The learner's script or plug-in didn't compile. */
  codeError: string | null;
  /** Every command since the start, in order: replaying them gives the same environment. */
  commands: string[];
  run: (command: string) => Promise<Entry | null>;
  restart: (start: CrmStart) => void;
};

/** A CRM session in a worker. Commands run one at a time, in the order they were given. */
export function useCrm(initial: CrmStart): Crm {
  const worker = useRef<CrmWorker | null>(null);
  const start = useRef<CrmStart>(initial);
  const [state, setState] = useState<Pick<Crm, "model" | "failure" | "codeError" | "commands">>({ model: null, failure: null, codeError: null, commands: initial.commands });

  const boot = useCallback((next: CrmStart, failure: CrmFailure | null = null) => {
    worker.current?.kill();
    start.current = next;
    const mine = new CrmWorker();
    worker.current = mine;
    setState((s) => ({ ...s, commands: next.commands, failure, codeError: null }));
    mine.start(next).then(
      ({ model, codeError }) => {
        if (worker.current === mine) setState((s) => ({ ...s, model, codeError }));
      },
      (why: CrmFailure) => {
        if (worker.current === mine) setState((s) => ({ ...s, failure: why }));
      },
    );
  }, []);

  useEffect(() => {
    boot(start.current);
    return () => {
      worker.current?.kill();
      worker.current = null;
    };
  }, [boot]);

  const run = useCallback(
    async (command: string) => {
      const mine = worker.current;
      if (!mine) return null;
      const before = start.current.commands;
      start.current = { ...start.current, commands: [...before, command] };
      setState((s) => ({ ...s, commands: start.current.commands, failure: null }));
      try {
        const { model, entry } = await mine.run(command);
        if (worker.current === mine) setState((s) => ({ ...s, model }));
        return entry;
      } catch (why) {
        // An endless loop: go back to the state before this command.
        if (worker.current === mine && why === "timeout") boot({ ...start.current, commands: before }, "timeout");
        else if (worker.current === mine) setState((s) => ({ ...s, failure: "load" }));
        return null;
      }
    },
    [boot],
  );

  return { ...state, run, restart: boot };
}
