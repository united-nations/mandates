/* Types, links and formatting of the shared programme page
 * (ProgrammePage.tsx). Same file on Results, Mandates and Open UN; keep the
 * copies identical (see PROGRAMME-README.md). No imports from the host site. */

export type ProgrammeHost = "mandates" | "open" | "results";

export type MandatesFacet = {
  /** Distinct documents cited in the programme budget. */
  count: number;
  byBody: {
    GA: number;
    SC: number;
    ECOSOC: number;
    HRC: number;
    other: number;
    notInRegistry: number;
  };
  /** Up to five, newest first; titles cleaned for display. */
  examples: {
    symbol: string;
    title: string | null;
    year: number | null;
    body: string | null;
  }[];
  /** Query string of the Mandates /secretariat page for this scope. */
  query: string | null;
  /** What `query` lists: exactly this subprogramme, or the whole entity. */
  scope: "subprogramme" | "entity";
};

export type ResourceLine = {
  nodeId: string;
  /** Open UN node ids whose figures make up the line (twins that print
   * different funding sources); figures are never added. */
  nodeIds: string[];
  /** Set only when a record has several lines (e.g. duty stations). */
  label: string | null;
  proposed: {
    amount: number;
    source: { symbol: string; url: string } | null;
  } | null;
  expenditure: {
    values: Partial<
      Record<"regular_budget" | "other_assessed" | "extrabudgetary", number>
    >;
    /** Open UN's own total of the node (all funding sources); null when
     * the line joins two nodes (Open UN prints no single total). */
    amount: number | null;
    chf?: number;
    completeness: string | null;
  } | null;
};

export type ResourcesFacet = { lines: ResourceLine[] };

export type ResultsFacet = {
  results: number;
  achieved: number;
  planned: number;
  deliverables: number;
  /** Up to four: achieved results first, then planned. */
  examples: { title: string; kind: "performance" | "planned"; year: number }[];
  entityId: string;
  programmeId?: string;
};

export type ProgrammeFacets = {
  mandates: MandatesFacet | null;
  resources: ResourcesFacet | null;
  results: ResultsFacet | null;
};

export type ProgrammePriority = {
  name: string;
  short: string;
  /** "results": the entity's own area; "section": the area of the other
   * entities in its budget section. */
  from: "results" | "section";
};

export type BackboneEntity = {
  key: string;
  code: string;
  name: string;
  kind: "entity" | "budget-unit";
  inSystemchart: boolean;
  sections: { section: string; title: string | null; part: string | null }[];
  priority: ProgrammePriority | null;
  /** Keys into `subprogrammes`, in budget order. */
  subprogrammes: string[];
  facets: ProgrammeFacets;
};

export type BackboneSubprogramme = {
  key: string;
  entity: string;
  /** "9-1" (section-number), unique inside the entity. */
  sp: string;
  section: string;
  sectionTitle: string | null;
  part: string | null;
  number: number;
  title: string;
  priority: ProgrammePriority | null;
  facets: ProgrammeFacets;
};

export type BackboneMeta = {
  edition: number;
  resourceMeta: {
    proposed: { year: number; label: string; sourceDocument: string };
    expenditure: {
      year: number;
      label: string;
      /** "2025 expenditure, all funding sources". */
      totalLabel: string;
      /** Open UN's zoom-panel names of the funding sources. */
      fundingSources: Record<string, string>;
    };
  };
};

export type ProgrammeBackbone = BackboneMeta & {
  schemaVersion: number;
  preparedAt: string;
  entities: Record<string, BackboneEntity>;
  subprogrammes: Record<string, BackboneSubprogramme>;
  /** Section-number pairs that name more than one subprogramme. */
  bySectionNumber: Record<string, string[]>;
};

/** Link builders. Each returns null when there is nothing to link to. */
export type ProgrammeLinks = {
  /** This site's programme page of an entity or subprogramme. */
  programme: (entity: string, sp?: string) => string;
  /** This site's page of a priority area, if it has one. */
  area?: (name: string) => string | null;
  mandates: (facet: MandatesFacet) => string | null;
  resources: (line: ResourceLine) => string | null;
  results: (facet: ResultsFacet) => string | null;
};

/** The usual link builders: pass each site's origin ("" for this site) and
 * a function that adds this site's base path to its own links. */
export function backboneLinks({
  mandates,
  open,
  results,
  local = (path) => path,
}: {
  mandates: string;
  open: string;
  results: string;
  local?: (path: string) => string;
}): ProgrammeLinks {
  const at = (origin: string, path: string) =>
    origin ? `${origin}${path}` : local(path);
  return {
    programme: (entity, sp) =>
      local(
        `/programme/?${new URLSearchParams(sp ? { entity, sp } : { entity })}`,
      ),
    mandates: (facet) =>
      facet.query ? at(mandates, `/secretariat?${facet.query}`) : null,
    resources: (line) =>
      at(
        open,
        `/secretariat/programme-budget/#regular-budget=${encodeURIComponent(line.nodeId)}`,
      ),
    results: (facet) =>
      at(
        results,
        `/secretariat/results/?by=${
          facet.programmeId
            ? `programme:${facet.entityId}:${facet.programmeId}`
            : `entity:${facet.entityId}`
        }`,
      ),
  };
}

/** Photos that fit an entity: each shows the entity's own work and is
 * credited to it (chapter photos of the Secretary-General's Annual Report
 * 2026, data/priority-area-photos.json in Results). All three sites keep
 * the files under the same path. An entity without an entry shows no
 * photo: a priority-area photo of another office does not fit. */
export type ProgrammePhoto = {
  /** Path under the site's public folder. */
  file: string;
  credit: string;
  caption: string;
};
const photoDir = "/images/priority-areas";
export const programmePhotos: Readonly<Record<string, ProgrammePhoto>> = {
  "UN-HABITAT": {
    file: `${photoDir}/promotion-of-sustained-economic-growth-and-sustainable-development.jpg`,
    credit: "© UN-Habitat/Shirin Nikzad",
    caption:
      "Students attend class in a classroom newly rehabilitated by UN-Habitat in Herat Province, Afghanistan.",
  },
  OHCHR: {
    file: `${photoDir}/promotion-and-protection-of-human-rights.jpg`,
    credit: "© OHCHR/Olga Cherevko",
    caption:
      "A member of the United Nations protection cluster is greeted by a local resident who runs a shelter in Gaza.",
  },
  OCHA: {
    file: `${photoDir}/effective-coordination-of-humanitarian-assistance-efforts.jpg`,
    credit: "© OCHA/Giles Clarke",
    caption:
      "Sudanese women and children gather at a humanitarian distribution site near a displacement camp in Tawila, North Darfur.",
  },
  ODA: {
    file: `${photoDir}/disarmament.jpg`,
    credit: "© ODA/Manuel Martínez Miralles",
    caption:
      "A fellow of the Fellowship Training Programme on Small Arms and Light Weapons Control safely destroys a weapon during a training session in Ouidah, Benin.",
  },
  UNODC: {
    file: `${photoDir}/drug-control-crime-prevention-and-combating-terrorism.jpg`,
    credit: "© UNODC/Saw Moe Kyaw Thu",
    caption:
      "United Nations personnel collect data on opium poppy cultivation for the Myanmar Opium Survey.",
  },
};

/** "$8.2 million", "$1.25 billion", "$640,100". */
export function formatUsd(value: number) {
  const abs = Math.abs(value);
  const short = (n: number, digits: number) =>
    n.toLocaleString("en-US", { maximumFractionDigits: digits });
  if (abs >= 1e9) return `$${short(value / 1e9, 2)} billion`;
  if (abs >= 1e6) return `$${short(value / 1e6, 1)} million`;
  return `$${short(value, 0)}`;
}

/** Priority-area colours (the vivid data colours of look/area.ts). */
export const programmeAreaColors: Readonly<Record<string, string>> = {
  "Promotion of sustained economic growth and sustainable development":
    "#809d69",
  "Maintenance of international peace and security": "#5272d8",
  "Development of Africa": "#d77b1c",
  "Promotion and protection of human rights": "#98464b",
  "Effective coordination of humanitarian assistance efforts": "#724ea0",
  "Promotion of international justice and law": "#534b0b",
  Disarmament: "#174a65",
  "Drug control, crime prevention and combating terrorism": "#916f10",
  "Effective functioning of the organization": "#15827f",
};
export const programmeOtherColor = "#625f5a";
