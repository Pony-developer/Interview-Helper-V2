// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InlineCode } from "@/components/courses/player/InlineCode";
import { QuizSlide } from "@/components/courses/player/QuizSlide";
import en from "../../messages/en.json";
import uk from "../../messages/uk.json";

const { submit } = vi.hoisted(() => ({ submit: vi.fn() }));
vi.mock("@/app/actions/course", () => ({ submitQuizAction: submit }));
vi.mock("@/i18n/navigation", () => ({ Link: () => null, useRouter: () => ({ refresh: vi.fn() }) }));

const options = [
  { id: "a", content: "First" },
  { id: "b", content: "Second" },
];
const show = (locale: "en" | "uk") =>
  render(
    <NextIntlClientProvider locale={locale} messages={locale === "en" ? en : uk}>
      <QuizSlide slideId="s1" signedIn={false} signInNote={null} questions={[{ id: "q1", mode: "single", prompt: "Which?", options }]} />
    </NextIntlClientProvider>,
  );
const outcome = { score: 0, max: 1, results: { q1: false }, correct: { q1: ["a"] }, saved: false };

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("QuizSlide", () => {
  it("shows the full answer in the page's language, only after the check", async () => {
    submit.mockResolvedValue({ ok: true, outcome: { ...outcome, notes: { q1: { en: "Because of `x`", uk: "Через `x`" } } } });
    show("uk");
    fireEvent.click(screen.getByRole("radio", { name: /Second/ }));
    expect(screen.queryByText("Повна відповідь")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Перевірити відповіді" }));
    expect((await screen.findByText("Повна відповідь")).nextElementSibling?.textContent).toBe("Через x");
  });

  it("works without notes, as before the migration", async () => {
    submit.mockResolvedValue({ ok: true, outcome });
    show("en");
    fireEvent.click(screen.getByRole("radio", { name: /Second/ }));
    fireEvent.click(screen.getByRole("button", { name: "Check answers" }));
    await screen.findByText("0 of 1 correct");
    expect(screen.queryByText("Full answer")).toBeNull();
  });

  it("renders code spans, including ones that hold a backtick", () => {
    const { container } = render(<InlineCode text={"Use `a ** b` or `` `x_${y}` ``; end"} />);
    expect([...container.querySelectorAll("code")].map((c) => c.textContent)).toEqual(["a ** b", "`x_${y}`"]);
    expect(container.textContent).toBe("Use a ** b or `x_${y}`; end");
  });
});
