// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import Feilside from "./error";

afterEach(cleanup);

describe("error", () => {
  it("FR-22, NFR-5: en feil under visning gir en norsk side med Prøv igjen og en lenke til forsiden", () => {
    render(<Feilside error={new Error("x")} reset={() => {}} />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Noe gikk galt");
    expect(screen.getByRole("button", { name: "Prøv igjen" })).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Til forsiden" }).getAttribute("href"),
    ).toBe("/");
  });

  it("FR-22: Prøv igjen kaller reset", () => {
    const reset = vi.fn();
    render(<Feilside error={new Error("x")} reset={reset} />);

    fireEvent.click(screen.getByRole("button", { name: "Prøv igjen" }));

    expect(reset).toHaveBeenCalledTimes(1);
  });

  it("FR-22, NFR-1: feilmeldingen vises ikke, fordi den kan inneholde tekst fra CV-en", () => {
    render(<Feilside error={new Error("Kari Nordmann, 010190 12345")} reset={() => {}} />);

    expect(document.body.textContent).not.toContain("Kari Nordmann");
    expect(document.body.textContent).not.toContain("12345");
  });
});
