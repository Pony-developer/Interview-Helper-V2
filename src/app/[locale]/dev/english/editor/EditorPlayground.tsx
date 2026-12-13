"use client";

import { useState } from "react";
import { EnglishExerciseEditor } from "@/components/admin/english/EnglishExerciseEditor";

export function EditorPlayground({ setup: initial }: { setup: string }) {
  const [setup, setSetup] = useState(initial);
  const [expected, setExpected] = useState("");
  return (
    <div className="space-y-6">
      <EnglishExerciseEditor setup={setup} onChange={setSetup} onExpected={setExpected} />
      <details className="rounded-2xl bg-white p-4 text-sm ring-1 ring-paper-3">
        <summary className="cursor-pointer font-semibold">What would be saved</summary>
        <pre data-testid="saved-setup" className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap font-mono text-xs">{setup}</pre>
        <pre data-testid="saved-expected" className="mt-2 whitespace-pre-wrap font-mono text-xs">{expected}</pre>
      </details>
    </div>
  );
}
