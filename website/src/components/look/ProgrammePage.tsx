/* The shared programme page: one Secretariat entity or subprogramme with
 * its three facets (Mandates · Resources · Results) from one snapshot,
 * data/programme-backbone.json. The same component runs on Results,
 * Mandates and Open UN; the host's own facet comes first and open, the
 * other two are short summaries that link to their site. Figures from
 * different datasets sit side by side and are never added.
 * Copy rules: PROGRAMME-README.md. Imports only from this folder. */

import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  formatUsd,
  programmeAreaColors,
  programmeOtherColor,
  type BackboneEntity,
  type BackboneMeta,
  type BackboneSubprogramme,
  type MandatesFacet,
  type ProgrammeHost,
  type ProgrammeLinks,
  type ResourceLine,
  type ResourcesFacet,
  type ResultsFacet,
} from "./programme-backbone";
import { sisterSites } from "./sites";
import { Src } from "./SourceOverlay";
import styles from "./programme.module.css";

const FILE = "data/programme-backbone.json";
const SELF = "ProgrammePage.tsx (agent copy)";

type FacetId = ProgrammeHost;
const facetOrder: FacetId[] = ["mandates", "open", "results"];
const site = (id: FacetId) => sisterSites.find((entry) => entry.id === id)!;

/** Where a record's fields live in the snapshot, for the Sources overlay. */
function at(record: BackboneEntity | BackboneSubprogramme, field: string) {
  const table = "sp" in record ? "subprogrammes" : "entities";
  return `${FILE} → ${table}["${record.key}"].${field}`;
}

export type ProgrammePageProps = {
  /** The entity, or one of its subprogrammes. */
  record: BackboneEntity | BackboneSubprogramme;
  /** The entity of the record (the record itself on the entity page). */
  entity: BackboneEntity;
  /** On the entity page: its subprogrammes, in budget order. */
  subprogrammes?: BackboneSubprogramme[];
  meta: BackboneMeta;
  /** The site that shows the page: its facet opens first. */
  host: ProgrammeHost;
  links: ProgrammeLinks;
  /** Optional photo of the priority area (with its credit). */
  photo?: { src: string; credit: string } | null;
};

export function ProgrammePage({
  record,
  entity,
  subprogrammes,
  meta,
  host,
  links,
  photo,
}: ProgrammePageProps) {
  const isEntity = !("sp" in record);
  const area = record.priority;
  const color = area
    ? (programmeAreaColors[area.name] ?? programmeOtherColor)
    : programmeOtherColor;
  const style = { "--area": color } as CSSProperties;
  const order = [host, ...facetOrder.filter((id) => id !== host)];
  const [first, ...rest] = order;
  return (
    <article className={styles.page} style={style}>
      <Header
        record={record}
        entity={entity}
        meta={meta}
        links={links}
        photo={photo}
      />
      <div className={styles.facets}>
        <div className={styles.main}>
          <Facet
            id={first}
            record={record}
            meta={meta}
            links={links}
            expanded
            host={host}
          />
        </div>
        <div className={styles.side}>
          {rest.map((id) => (
            <Facet
              key={id}
              id={id}
              record={record}
              meta={meta}
              links={links}
              host={host}
            />
          ))}
        </div>
      </div>
      {isEntity && (
        <SubprogrammeList
          entity={entity}
          subprogrammes={subprogrammes ?? []}
          meta={meta}
          links={links}
        />
      )}
      <Src as="p" kind="agent" from={SELF} className={styles.footnote}>
        Mandates, resources and results come from three datasets with their own
        years and scopes. They are shown side by side and never added together.
        Snapshot of the programme budget {meta.edition}.
      </Src>
    </article>
  );
}

function Header({
  record,
  entity,
  meta,
  links,
  photo,
}: {
  record: BackboneEntity | BackboneSubprogramme;
  entity: BackboneEntity;
  meta: BackboneMeta;
  links: ProgrammeLinks;
  photo?: { src: string; credit: string } | null;
}) {
  const sp = "sp" in record ? record : null;
  const sections = sp
    ? [{ section: sp.section, title: sp.sectionTitle }]
    : entity.sections;
  const code = entity.code !== entity.name ? entity.code : null;
  return (
    <header className={styles.header} data-photo={photo ? "" : undefined}>
      {photo && (
        <div className={styles.photo}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, shared component */}
          <img src={photo.src} alt="" />
          <Src
            kind="repo"
            from="priority-area photo and credit of the host site"
            className={styles.credit}
          >
            {photo.credit}
          </Src>
        </div>
      )}
      <div className={styles.headerText}>
        <p className={styles.crumbs}>
          {record.priority ? (
            <Src
              kind="data"
              from={at(record, "priority")}
              note={
                record.priority.from === "section"
                  ? "Area of the other entities in the same budget section (the entity has no area of its own in Results)."
                  : "Main priority area of the entity in Results (data/ppb-2027.json mainPriority)."
              }
              className={styles.area}
            >
              <span className={styles.dot} aria-hidden />
              {record.priority.short}
            </Src>
          ) : (
            <Src kind="agent" from={SELF} className={styles.area}>
              No priority area
            </Src>
          )}
          {sections.map((section) => (
            <Src
              key={section.section}
              kind="data"
              from={
                sp ? at(sp, "section, sectionTitle") : at(entity, "sections")
              }
            >
              Section {section.section}
              {section.title ? `, ${section.title}` : ""}
            </Src>
          ))}
          <Src kind="data" from={`${FILE} → edition`}>
            Programme budget {meta.edition}
          </Src>
        </p>
        <h1
          className={styles.title}
          data-long={(sp ? sp.title : entity.name).length > 90 ? "" : undefined}
        >
          {sp ? (
            <>
              <Src kind="data" from={at(sp, "number")} className={styles.lead}>
                Subprogramme {sp.number}
              </Src>{" "}
              <Src
                kind="data"
                from={at(sp, "title")}
                note="Results title (data/ppb-2027.json), else the registry or Open UN title."
              >
                {sp.title}
              </Src>
            </>
          ) : (
            <>
              {code && (
                <Src
                  kind="data"
                  from={at(entity, "code")}
                  className={styles.lead}
                >
                  {code}
                </Src>
              )}{" "}
              <Src kind="data" from={at(entity, "name")}>
                {entity.name}
              </Src>
            </>
          )}
        </h1>
        {sp && (
          <p className={styles.of}>
            <Src kind="agent" from={SELF}>
              Part of the programme of{" "}
            </Src>
            <a href={links.programme(entity.key)} className={styles.inline}>
              <Src kind="data" from={at(entity, "name")}>
                {entity.name}
              </Src>
              {code && (
                <Src kind="data" from={at(entity, "code")}>
                  {" "}
                  ({code})
                </Src>
              )}
            </a>
          </p>
        )}
      </div>
    </header>
  );
}

function Facet({
  id,
  record,
  meta,
  links,
  host,
  expanded = false,
}: {
  id: FacetId;
  record: BackboneEntity | BackboneSubprogramme;
  meta: BackboneMeta;
  links: ProgrammeLinks;
  host: ProgrammeHost;
  expanded?: boolean;
}) {
  const info = site(id);
  const facet =
    id === "mandates"
      ? record.facets.mandates
      : id === "open"
        ? record.facets.resources
        : record.facets.results;
  const own = id === host;
  return (
    <section
      className={styles.facet}
      data-expanded={expanded ? "" : undefined}
      aria-labelledby={`facet-${id}`}
    >
      <header className={styles.facetHead}>
        <h2 id={`facet-${id}`} className={styles.facetName}>
          <Src kind="agent" from={`${SELF}; site names from look/sites.ts`}>
            {info.facet}
          </Src>
        </h2>
        {!own && (
          <Src kind="agent" from="look/sites.ts" className={styles.siteName}>
            {info.name}
          </Src>
        )}
      </header>
      {!facet ? (
        <Src
          as="p"
          kind="agent"
          from={SELF}
          note={`${at(record, `facets.${id === "open" ? "resources" : id}`)} is null: no match in that dataset.`}
          className={styles.none}
        >
          No match in {info.name} data.
        </Src>
      ) : id === "mandates" ? (
        <Mandates
          facet={facet as MandatesFacet}
          record={record}
          links={links}
          expanded={expanded}
          own={own}
          meta={meta}
        />
      ) : id === "open" ? (
        <Resources
          facet={facet as ResourcesFacet}
          record={record}
          links={links}
          expanded={expanded}
          own={own}
          meta={meta}
        />
      ) : (
        <Results
          facet={facet as ResultsFacet}
          record={record}
          links={links}
          expanded={expanded}
          own={own}
          meta={meta}
        />
      )}
    </section>
  );
}

type FacetProps<T> = {
  facet: T;
  record: BackboneEntity | BackboneSubprogramme;
  links: ProgrammeLinks;
  expanded: boolean;
  own: boolean;
  meta: BackboneMeta;
};

function Figure({
  value,
  label,
  from,
  note,
  size,
}: {
  value: ReactNode;
  label: ReactNode;
  from: string;
  note?: string;
  size: "lg" | "sm";
}) {
  return (
    <p className={styles.figure} data-size={size}>
      <Src kind="data" from={from} note={note} className={styles.figureValue}>
        {value}
      </Src>
      <span className={styles.figureLabel}>{label}</span>
    </p>
  );
}

function SiteLink({
  href,
  own,
  siteId,
  children,
}: {
  href: string | null;
  own: boolean;
  siteId: FacetId;
  children?: ReactNode;
}) {
  if (!href) return null;
  const text = children ?? `Open on ${site(siteId).name}`;
  return (
    <a
      href={href}
      className={styles.siteLink}
      {...(own ? {} : { target: "_blank", rel: "noreferrer" })}
    >
      <Src kind="agent" from={SELF}>
        {text}
      </Src>
      {own ? <ArrowRight aria-hidden /> : <ArrowUpRight aria-hidden />}
    </a>
  );
}

const bodies = [
  ["GA", "General Assembly"],
  ["SC", "Security Council"],
  ["ECOSOC", "Economic and Social Council"],
  ["HRC", "Human Rights Council"],
  ["other", "Other bodies"],
  ["notInRegistry", "Not in the registry"],
] as const;

function Mandates({
  facet,
  record,
  links,
  expanded,
  own,
  meta,
}: FacetProps<MandatesFacet>) {
  const href = links.mandates(facet);
  const parts = bodies.filter(([key]) => facet.byBody[key] > 0);
  const entityScope = "sp" in record && facet.scope === "entity";
  const label = `${facet.count === 1 ? "document" : "documents"} cited in the programme budget ${meta.edition}`;
  if (!expanded)
    return (
      <>
        <Figure
          size="sm"
          value={facet.count.toLocaleString("en")}
          label={label}
          from={at(record, "facets.mandates.count")}
          note="Distinct documents cited (registry extract, origin PPB 2027)."
        />
        <p className={styles.summary}>
          {parts.slice(0, 3).map(([key, name], index) => (
            <span key={key}>
              {index > 0 && " · "}
              <Src
                kind="data"
                from={at(record, `facets.mandates.byBody.${key}`)}
              >
                {facet.byBody[key].toLocaleString("en")}{" "}
                {key === "other" || key === "notInRegistry"
                  ? name.toLowerCase()
                  : key}
              </Src>
            </span>
          ))}
        </p>
        <SiteLink href={href} own={own} siteId="mandates" />
      </>
    );
  return (
    <>
      <Figure
        size="lg"
        value={facet.count.toLocaleString("en")}
        label={label}
        from={at(record, "facets.mandates.count")}
        note="Distinct documents cited (registry extract, origin PPB 2027)."
      />
      <div
        className={styles.bar}
        role="img"
        aria-label={parts
          .map(([key, name]) => `${name}: ${facet.byBody[key]}`)
          .join(", ")}
      >
        {parts.map(([key]) => (
          <span
            key={key}
            data-body={key}
            style={{ flexGrow: facet.byBody[key] }}
          />
        ))}
      </div>
      <ul className={styles.legend}>
        {parts.map(([key, name]) => (
          <li key={key}>
            <span className={styles.swatch} data-body={key} aria-hidden />
            <Src kind="agent" from={SELF}>
              {name}
            </Src>
            <Src
              kind="data"
              from={at(record, `facets.mandates.byBody.${key}`)}
              note="Body of each cited document (registry field ppb_body)."
              className={styles.legendValue}
            >
              {facet.byBody[key].toLocaleString("en")}
            </Src>
          </li>
        ))}
      </ul>
      <h3 className={styles.listTitle}>
        <Src kind="agent" from={SELF}>
          Newest cited documents
        </Src>
      </h3>
      <ul className={styles.docs}>
        {facet.examples.map((doc) => (
          <li key={doc.symbol}>
            <Src
              kind="data"
              from={at(record, "facets.mandates.examples[].symbol")}
              className={styles.symbol}
            >
              {doc.symbol}
            </Src>
            <Src
              kind="data"
              from={at(record, "facets.mandates.examples[].title")}
              note="Registry display_title (else ppb_description)."
              className={styles.docTitle}
            >
              {doc.title ?? "Untitled"}
            </Src>
            <Src
              kind="data"
              from={at(record, "facets.mandates.examples[].body, year")}
              className={styles.docMeta}
            >
              {[doc.body, doc.year].filter(Boolean).join(" · ")}
            </Src>
          </li>
        ))}
      </ul>
      {entityScope && (
        <Src
          as="p"
          kind="agent"
          from={SELF}
          note="facets.mandates.scope = entity"
          className={styles.note}
        >
          The registry files these documents under sub-headings of the
          subprogramme; the link opens all mandates of the entity.
        </Src>
      )}
      <SiteLink href={href} own={own} siteId="mandates">
        {own
          ? `See all ${facet.count.toLocaleString("en")} documents`
          : `Open on ${site("mandates").name}`}
      </SiteLink>
    </>
  );
}

const funds = [
  ["regular_budget", "Regular budget"],
  ["other_assessed", "Other assessed"],
  ["extrabudgetary", "Extrabudgetary"],
] as const;

function Spent({
  line,
  record,
  index,
}: {
  line: ResourceLine;
  record: BackboneEntity | BackboneSubprogramme;
  index: number;
}) {
  if (!line.expenditure) return null;
  return (
    <dl className={styles.funds}>
      {funds
        .filter(([key]) => typeof line.expenditure!.values[key] === "number")
        .map(([key, name]) => (
          <div key={key}>
            <dt>
              <Src kind="agent" from={`${SELF}; Open UN funding-source names`}>
                {name}
              </Src>
            </dt>
            <dd>
              <Src
                kind="data"
                from={at(
                  record,
                  `facets.resources.lines[${index}].expenditure.values.${key}`,
                )}
                note="Open UN budget-ppb-expenditure-2025.json, the same node (values)."
              >
                {formatUsd(line.expenditure!.values[key]!)}
              </Src>
            </dd>
          </div>
        ))}
    </dl>
  );
}

function Resources({
  facet,
  record,
  links,
  expanded,
  own,
  meta,
}: FacetProps<ResourcesFacet>) {
  const { proposed, expenditure } = meta.resourceMeta;
  const href = links.resources(facet.lines[0]);
  const single = facet.lines.length === 1 ? facet.lines[0] : null;
  const proposedLabel = `${proposed.label}`;
  if (!expanded)
    return (
      <>
        {single?.proposed ? (
          <Figure
            size="sm"
            value={formatUsd(single.proposed.amount)}
            label={proposedLabel}
            from={at(record, "facets.resources.lines[0].proposed.amount")}
            note="Open UN budget-ppb-proposed-2027.json, node values.regular_budget."
          />
        ) : (
          <Src as="p" kind="agent" from={SELF} className={styles.summary}>
            {facet.lines.length} budget lines (
            {facet.lines.map((line) => line.label).join(", ")}), shown apart
          </Src>
        )}
        {single?.expenditure && (
          <p className={styles.summary}>
            <Src kind="agent" from={SELF}>
              {expenditure.label}:{" "}
            </Src>
            {funds
              .filter(
                ([key]) => typeof single.expenditure!.values[key] === "number",
              )
              .map(([key, name], index) => (
                <span key={key}>
                  {index > 0 && " · "}
                  <Src
                    kind="data"
                    from={at(
                      record,
                      `facets.resources.lines[0].expenditure.values.${key}`,
                    )}
                  >
                    {formatUsd(single.expenditure!.values[key]!)}{" "}
                    {name.toLowerCase()}
                  </Src>
                </span>
              ))}
          </p>
        )}
        <SiteLink href={href} own={own} siteId="open" />
      </>
    );
  return (
    <>
      {single ? (
        <>
          {single.proposed && (
            <Figure
              size="lg"
              value={formatUsd(single.proposed.amount)}
              label={proposedLabel}
              from={at(record, "facets.resources.lines[0].proposed.amount")}
              note="Open UN budget-ppb-proposed-2027.json, node values.regular_budget."
            />
          )}
          {single.proposed?.source && (
            <p className={styles.source}>
              <Src kind="agent" from={SELF}>
                Printed in{" "}
              </Src>
              <a
                href={single.proposed.source.url}
                className={styles.inline}
                target="_blank"
                rel="noreferrer"
              >
                <Src
                  kind="data"
                  from={at(record, "facets.resources.lines[0].proposed.source")}
                >
                  {single.proposed.source.symbol}
                </Src>
              </a>
            </p>
          )}
          {single.expenditure && (
            <>
              <h3 className={styles.listTitle}>
                <Src
                  kind="data"
                  from={`${FILE} → resourceMeta.expenditure.label`}
                >
                  {expenditure.label}
                </Src>
                <Src kind="agent" from={SELF}>
                  , by funding source
                </Src>
              </h3>
              <Spent line={single} record={record} index={0} />
            </>
          )}
        </>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">
                  <Src kind="agent" from={SELF}>
                    Budget line
                  </Src>
                </th>
                <th scope="col">
                  <Src
                    kind="data"
                    from={`${FILE} → resourceMeta.proposed.label`}
                  >
                    {proposed.label}
                  </Src>
                </th>
                <th scope="col">
                  <Src
                    kind="data"
                    from={`${FILE} → resourceMeta.expenditure.label`}
                  >
                    {expenditure.label}
                  </Src>
                </th>
              </tr>
            </thead>
            <tbody>
              {facet.lines.map((line, index) => (
                <tr key={line.nodeId}>
                  <th scope="row">
                    <Src
                      kind="data"
                      from={at(
                        record,
                        `facets.resources.lines[${index}].label`,
                      )}
                      note="Label of the Open UN parent node."
                    >
                      {line.label}
                    </Src>
                  </th>
                  <td>
                    {line.proposed ? (
                      <Src
                        kind="data"
                        from={at(
                          record,
                          `facets.resources.lines[${index}].proposed.amount`,
                        )}
                      >
                        {formatUsd(line.proposed.amount)}
                      </Src>
                    ) : (
                      "–"
                    )}
                  </td>
                  <td>
                    <Spent line={line} record={record} index={index} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Src as="p" kind="agent" from={SELF} className={styles.note}>
        Two datasets of the same budget line: the proposal for {proposed.year}{" "}
        (regular budget only) and what was spent in {expenditure.year} (all
        funding sources). They are not added.
      </Src>
      <SiteLink href={href} own={own} siteId="open">
        {own ? "Open in the programme budget" : `Open on ${site("open").name}`}
      </SiteLink>
    </>
  );
}

function Results({
  facet,
  record,
  links,
  expanded,
  own,
  meta,
}: FacetProps<ResultsFacet>) {
  const href = links.results(facet);
  const resultsLabel = `${facet.results === 1 ? "result" : "results"} in the programme budget ${meta.edition}`;
  const deliverablesLabel =
    facet.deliverables === 1 ? "deliverable" : "deliverables";
  if (!expanded)
    return (
      <>
        <Figure
          size="sm"
          value={facet.results.toLocaleString("en")}
          label={resultsLabel}
          from={at(record, "facets.results.results")}
          note="Performance (achieved) and planned results in data/ppb-2027.json."
        />
        <p className={styles.summary}>
          <Src
            kind="data"
            from={at(record, "facets.results.deliverables")}
            note="Records in public/data/secretariat-deliverables-2027.json."
          >
            {facet.deliverables.toLocaleString("en")} {deliverablesLabel}
          </Src>
        </p>
        <SiteLink href={href} own={own} siteId="results" />
      </>
    );
  return (
    <>
      <div className={styles.pair}>
        <Figure
          size="lg"
          value={facet.results.toLocaleString("en")}
          label={resultsLabel}
          from={at(record, "facets.results.results")}
          note="Performance (achieved) and planned results in data/ppb-2027.json."
        />
        <Figure
          size="lg"
          value={facet.deliverables.toLocaleString("en")}
          label={deliverablesLabel}
          from={at(record, "facets.results.deliverables")}
          note="Records in public/data/secretariat-deliverables-2027.json."
        />
      </div>
      <p className={styles.summary}>
        <Src kind="data" from={at(record, "facets.results.achieved")}>
          {facet.achieved.toLocaleString("en")} achieved
        </Src>
        {" · "}
        <Src kind="data" from={at(record, "facets.results.planned")}>
          {facet.planned.toLocaleString("en")} planned
        </Src>
      </p>
      {facet.examples.length > 0 && (
        <>
          <h3 className={styles.listTitle}>
            <Src kind="agent" from={SELF}>
              Examples
            </Src>
          </h3>
          <ul className={styles.results}>
            {facet.examples.map((result) => (
              <li key={result.title}>
                <Src
                  kind="data"
                  from={at(record, "facets.results.examples[].kind, year")}
                  className={styles.tag}
                >
                  {result.kind === "performance"
                    ? `Achieved in ${result.year}`
                    : `Planned for ${result.year}`}
                </Src>
                <Src
                  kind="data"
                  from={at(record, "facets.results.examples[].title")}
                  note="Result title from the programme budget text (data/ppb-2027.json), first letter capitalised."
                  className={styles.resultTitle}
                >
                  {result.title}
                </Src>
              </li>
            ))}
          </ul>
        </>
      )}
      <SiteLink href={href} own={own} siteId="results">
        {own
          ? `See all ${facet.results.toLocaleString("en")} results`
          : `Open on ${site("results").name}`}
      </SiteLink>
    </>
  );
}

function SubprogrammeList({
  entity,
  subprogrammes,
  meta,
  links,
}: {
  entity: BackboneEntity;
  subprogrammes: BackboneSubprogramme[];
  meta: BackboneMeta;
  links: ProgrammeLinks;
}) {
  return (
    <section className={styles.list} aria-labelledby="programme-subprogrammes">
      <h2 id="programme-subprogrammes" className={styles.listHeading}>
        <Src kind="agent" from={SELF}>
          {subprogrammes.length
            ? `${subprogrammes.length} ${subprogrammes.length === 1 ? "subprogramme" : "subprogrammes"}`
            : "No subprogrammes"}
        </Src>
      </h2>
      {subprogrammes.length === 0 ? (
        <Src as="p" kind="agent" from={SELF} className={styles.note}>
          The programme budget does not split the work of {entity.code} into
          subprogrammes; the figures above are for the whole entity.
        </Src>
      ) : (
        <>
          <div className={styles.rowHead} aria-hidden>
            <span />
            <Src kind="agent" from={SELF}>
              Mandates
            </Src>
            <Src kind="data" from={`${FILE} → resourceMeta.proposed.label`}>
              {meta.resourceMeta.proposed.label}
            </Src>
            <Src kind="agent" from={SELF}>
              Results
            </Src>
          </div>
          <ol className={styles.rows}>
            {subprogrammes.map((sp) => {
              const line =
                sp.facets.resources?.lines.length === 1
                  ? sp.facets.resources.lines[0]
                  : null;
              return (
                <li key={sp.key}>
                  <a
                    href={links.programme(entity.key, sp.sp)}
                    className={styles.row}
                  >
                    <span className={styles.rowTitle}>
                      <Src
                        kind="data"
                        from={at(sp, "sp")}
                        className={styles.rowNumber}
                      >
                        {sp.sp}
                      </Src>
                      <Src kind="data" from={at(sp, "title")}>
                        {sp.title}
                      </Src>
                    </span>
                    <span className={styles.cell} data-label="Mandates">
                      {sp.facets.mandates ? (
                        <Src kind="data" from={at(sp, "facets.mandates.count")}>
                          {sp.facets.mandates.count.toLocaleString("en")}{" "}
                          documents
                        </Src>
                      ) : (
                        <Src kind="agent" from={SELF} className={styles.muted}>
                          No match
                        </Src>
                      )}
                    </span>
                    <span
                      className={styles.cell}
                      data-label={meta.resourceMeta.proposed.label}
                    >
                      {line?.proposed ? (
                        <Src
                          kind="data"
                          from={at(
                            sp,
                            "facets.resources.lines[0].proposed.amount",
                          )}
                        >
                          {formatUsd(line.proposed.amount)}
                        </Src>
                      ) : sp.facets.resources ? (
                        <Src kind="agent" from={SELF} className={styles.muted}>
                          {sp.facets.resources.lines.length} budget lines
                        </Src>
                      ) : (
                        <Src kind="agent" from={SELF} className={styles.muted}>
                          No match
                        </Src>
                      )}
                    </span>
                    <span className={styles.cell} data-label="Results">
                      {sp.facets.results ? (
                        <Src
                          kind="data"
                          from={at(sp, "facets.results.results")}
                        >
                          {sp.facets.results.results.toLocaleString("en")}{" "}
                          results
                        </Src>
                      ) : (
                        <Src kind="agent" from={SELF} className={styles.muted}>
                          No match
                        </Src>
                      )}
                    </span>
                    <ArrowRight aria-hidden className={styles.rowArrow} />
                  </a>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </section>
  );
}
