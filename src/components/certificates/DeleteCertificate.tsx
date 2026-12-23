"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { deleteCertificateAction } from "@/app/actions/course";
import { useRouter } from "@/i18n/navigation";

/** Shown only to the certificate's owner. Afterwards opens the course, where a new one can be taken. */
export function DeleteCertificate({ id, courseSlug, threshold }: { id: string; courseSlug: string; threshold: number }) {
  const t = useTranslations("certificate");
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function remove() {
    if (!confirm(t("deleteConfirm", { threshold }))) return;
    setBusy(true);
    setError(false);
    try {
      const res = await deleteCertificateAction(id);
      if (res.ok) {
        router.replace(`/courses/${courseSlug}`);
        router.refresh();
        return; // Stays disabled until the course opens.
      }
    } catch {
      /* no response: reported below */
    }
    setError(true);
    setBusy(false);
  }

  return (
    <div className="mt-6 text-center print:hidden">
      <button
        type="button"
        onClick={remove}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-danger transition hover:bg-danger-soft disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <Trash2 aria-hidden className="h-4 w-4" />}
        {busy ? t("deleting") : t("delete")}
      </button>
      {error ? (
        <p role="alert" className="mt-2 text-sm font-semibold text-danger">
          {t("deleteError")}
        </p>
      ) : null}
    </div>
  );
}
