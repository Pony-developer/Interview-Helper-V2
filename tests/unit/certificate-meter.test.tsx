// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CertificateMeter, type CertificateState } from "@/components/courses/player/CertificateMeter";
import messages from "../../messages/en.json";

const { claim, push } = vi.hoisted(() => ({ claim: vi.fn(), push: vi.fn() }));
vi.mock("@/app/actions/course", () => ({ claimCertificateAction: claim }));
vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
  useRouter: () => ({ push }),
}));

const base: CertificateState = { courseId: "c1", percent: 12, certificateId: null, signedIn: true, threshold: 90, admin: false };
const show = (state: Partial<CertificateState>) =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <CertificateMeter state={{ ...base, ...state }} />
    </NextIntlClientProvider>,
  );

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("CertificateMeter", () => {
  it("offers the certificate to a learner only from the threshold", () => {
    show({ percent: 89 });
    expect(screen.queryByRole("button")).toBeNull();
    cleanup();
    show({ percent: 90 });
    expect(screen.getByRole("button", { name: "Get your certificate" })).toBeTruthy();
    expect(screen.queryByText(/As an admin/)).toBeNull();
  });

  it("offers it to an admin at any score and opens it", async () => {
    claim.mockResolvedValue({ ok: true, percent: 0, certificate: { id: "cert-1", new: true } });
    show({ percent: 0, admin: true });
    expect(screen.getByText(/It will show 100%/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Get your certificate" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/certificates/cert-1"));
    expect(claim).toHaveBeenCalledWith("c1");
  });

  it("links to a certificate that already exists", () => {
    show({ admin: true, certificateId: "cert-1" });
    expect(screen.getByRole("link").getAttribute("href")).toBe("/certificates/cert-1");
  });
});
