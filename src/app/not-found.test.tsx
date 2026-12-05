import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import IkkeFunnet from "./not-found";

describe("not-found", () => {
  it("NFR-5, UX-DR2: en ukjent adresse gir en norsk side med én h1 og en lenke til forsiden", () => {
    const html = renderToStaticMarkup(<IkkeFunnet />);

    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain(">Fant ikke siden</h1>");
    expect(html).toContain("Adressen finnes ikke i appen.");
    expect(html).toMatch(/<a [^>]*href="\/"[^>]*>Til forsiden<\/a>/);
    expect(html).not.toContain("This page could not be found");
  });
});
