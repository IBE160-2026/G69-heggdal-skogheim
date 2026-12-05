import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { OktProvider } from "@/lib/okt/OktProvider";
import { startTilstand } from "@/lib/okt/tilstand";
import type { LeverandorInfo, Modus } from "@/lib/kontrakt/status";

import { Personvernboks } from "./Personvernboks";

function vis(leverandor: LeverandorInfo | null, modus: Modus | null = null) {
  return renderToStaticMarkup(
    <OktProvider
      startTilstand={{
        ...startTilstand,
        okt: { ...startTilstand.okt, leverandor, modus },
      }}
    >
      <Personvernboks />
    </OktProvider>,
  );
}

const EOS = "Det betyr at opplysningene overføres ut av EØS.";

describe("Personvernboks", () => {
  it("FR-5: har overskrift, ikon og de tre punktene", () => {
    const html = vis({ navn: "Mistral AI", land: "Frankrike", tredjeland: false });

    expect(html).toContain(">Om personvern</h2>");
    expect(html).toContain("lucide-shield-check");
    expect(html.match(/<li>/g)).toHaveLength(3);
    expect(html).toContain("<li>CV-teksten sendes til Mistral AI i Frankrike.</li>");
    expect(html).toContain(
      "<li>Appen lagrer ingenting, og alt er borte når du lukker fanen. Mistral AI kan likevel behandle teksten for å oppdage misbruk.</li>",
    );
    expect(html).toContain(
      "<li>Du bør fjerne fødselsnummer, adresse, bilde og helseopplysninger før du analyserer.</li>",
    );
  });

  it("FR-5: EU-leverandør gir ingen setning om EØS", () => {
    expect(
      vis({ navn: "Mistral AI", land: "Frankrike", tredjeland: false }),
    ).not.toContain(EOS);
  });

  it("FR-5: tredjeland gir setningen om EØS", () => {
    expect(vis({ navn: "Leverandør", land: "USA", tredjeland: true })).toContain(
      `CV-teksten sendes til Leverandør i USA. ${EOS}`,
    );
  });

  it("FR-5: uten status står den generelle teksten", () => {
    const html = vis(null);

    expect(html).toContain(
      "<li>CV-teksten sendes til en ekstern språkmodell.</li>",
    );
    expect(html).toContain(
      "<li>Appen lagrer ingenting, og alt er borte når du lukker fanen. Språkmodellen kan likevel behandle teksten for å oppdage misbruk.</li>",
    );
  });

  it("FR-5: med OpenAI sier boksen at OpenAI kan beholde teksten i opptil 30 dager", () => {
    expect(vis({ navn: "OpenAI", land: "USA", tredjeland: true })).toContain(
      "<li>Appen lagrer ingenting, og alt er borte når du lukker fanen. OpenAI kan likevel beholde teksten i opptil 30 dager for å oppdage misbruk.</li>",
    );
  });

  it("FR-5: kan ikke lukkes og er ikke et varsel", () => {
    const html = vis(null);

    expect(html).not.toContain("<button");
    expect(html).not.toContain('role="alert"');
    expect(html).toContain('data-slot="alert"');
  });
});

describe("Personvernboks i demomodus", () => {
  it("FR-5: sier at ingenting sendes, og nevner verken leverandør eller lagringsperiode", () => {
    const html = vis({ navn: "OpenAI", land: "USA", tredjeland: true }, "demo");

    expect(html.match(/<li>/g)).toHaveLength(3);
    expect(html).toContain(
      "<li>I demomodus sendes ingenting til en språkmodell. Eksempelet bruker lagrede svar.</li>",
    );
    expect(html).toContain(
      "<li>Appen lagrer ingenting, og alt er borte når du lukker fanen.</li>",
    );
    expect(html).not.toContain("OpenAI");
    expect(html).not.toContain("30 dager");
    expect(html).not.toContain(EOS);
  });

  it("FR-5: i ekte modus er teksten den samme som før", () => {
    const html = vis({ navn: "OpenAI", land: "USA", tredjeland: true }, "ekte");

    expect(html).toContain(`<li>CV-teksten sendes til OpenAI i USA. ${EOS}</li>`);
    expect(html).toContain(
      "<li>Appen lagrer ingenting, og alt er borte når du lukker fanen. OpenAI kan likevel beholde teksten i opptil 30 dager for å oppdage misbruk.</li>",
    );
  });
});
