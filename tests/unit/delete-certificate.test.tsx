// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DeleteCertificate } from "@/components/certificates/DeleteCertificate";
import messages from "../../messages/en.json";

const { remove, replace, refresh } = vi.hoisted(() => ({ remove: vi.fn(), replace: vi.fn(), refresh: vi.fn() }));
vi.mock("@/app/actions/course", () => ({ deleteCertificateAction: remove }));
vi.mock("@/i18n/navigation", () => ({ useRouter: () => ({ replace, refresh }) }));

const confirm = vi.fn();
beforeEach(() => {
  vi.stubGlobal("confirm", confirm);
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <DeleteCertificate id="cert-1" courseSlug="css" threshold={90} />
    </NextIntlClientProvider>,
  );
});
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});
const click = () => fireEvent.click(screen.getByRole("button", { name: "Delete certificate" }));

describe("DeleteCertificate", () => {
  it("does nothing until confirmed", () => {
    confirm.mockReturnValue(false);
    click();
    expect(confirm.mock.calls[0][0]).toContain("90%");
    expect(remove).not.toHaveBeenCalled();
  });

  it("deletes and opens the course", async () => {
    confirm.mockReturnValue(true);
    remove.mockResolvedValue({ ok: true });
    click();
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/courses/css"));
    expect(remove).toHaveBeenCalledWith("cert-1");
    expect(refresh).toHaveBeenCalled();
  });

  it.each([["refused", () => remove.mockResolvedValue({ ok: false })], ["unreachable", () => remove.mockRejectedValue(new Error("offline"))]])(
    "stays and shows an error when the server is %s",
    async (_, arrange) => {
      confirm.mockReturnValue(true);
      arrange();
      click();
      expect((await screen.findByRole("alert")).textContent).toContain("Couldn't delete");
      expect(replace).not.toHaveBeenCalled();
      expect(screen.getByRole("button", { name: "Delete certificate" })).toHaveProperty("disabled", false);
    },
  );
});
