// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InterviewRunner, type RunnerActions, type StepVM } from "@/components/interview/InterviewRunner";
import messages from "../../messages/en.json";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("@/app/actions/attempt", () => ({ submitItemAction: vi.fn(), markHelpUsedAction: vi.fn(), finishInterviewAction: vi.fn(), runInterviewCodeAction: vi.fn() }));
vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
  useRouter: () => ({ push }),
}));

const step: StepVM = {
  itemId: "i1", status: "pending", helpUsed: false, kind: "quiz", title: "Pick one", complexity: 1, estSeconds: 60,
  skills: [], previously: null, lectureHref: null, prompt: "Prompt",
  quiz: { mode: "single", options: [{ id: "a", content: "Option A" }, { id: "b", content: "Option B" }] },
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("InterviewRunner", () => {
  it("recovers when saving an answer or finishing fails with a network error", async () => {
    const actions = {
      submitItem: vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValue({ ok: true }),
      markHelpUsed: vi.fn(),
      finishInterview: vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValue({ ok: true, result: { score: 1, grade: "24K" } }),
    } as unknown as RunnerActions;
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <InterviewRunner interviewId="x" startedAt={new Date().toISOString()} budgetSeconds={60} steps={[step]} actions={actions} />
      </NextIntlClientProvider>,
    );
    fireEvent.click(screen.getByRole("radio", { name: /Option A/ }));
    const submit = () => screen.getByRole("button", { name: messages.interview.submit }) as HTMLButtonElement;

    for (const calls of [1, 2]) {
      fireEvent.click(submit());
      await waitFor(() => expect(actions.submitItem).toHaveBeenCalledTimes(calls));
      expect((await screen.findByRole("alert")).textContent).toBe(messages.interview.submitError);
      await waitFor(() => expect(submit().disabled).toBe(false));
      // Reaching the end clears the selection; the retry needs an answer again.
      if (calls === 2) fireEvent.click(screen.getByRole("radio", { name: /Option A/ }));
    }
    fireEvent.click(submit());
    await waitFor(() => expect(push).toHaveBeenCalledWith("/results/x"));
  });
});
