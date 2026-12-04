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
  programmePhotos,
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
import { Src, type SrcKind } from "./SourceOverlay";
import styles from "./programme.module.css";

const FILE = "data/programme-backbone.json";
const SELF = "ProgrammePage.tsx (agent copy)";

type FacetId = ProgrammeHost;
const facetOrder: FacetId[] = ["mandates", "open", "results"];
const site = (id: FacetId) => sisterSites.find((entry) => entry.id === id)!;

/** Source attributes to spread on an element (the Sources overlay). A
 * server-safe twin of srcAttrs() in SourceOverlay.tsx: that file is a client
 * module, so a server tree (Mandates) cannot call its functions. */
function mark(kind: SrcKind, from: string, note?: string) {
  return {
    "data-src-kind": kind,
    "data-src-from": from,
    ...(note ? { "data-src-note": note } : {}),
  } as Record<string, string>;
}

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
  /** Home of this site: the first breadcrumb. */
  home: string;
  /** Adds this site's base path to a file in its public folder (photos). */
  asset?: (path: string) => string;
  /** Live content of the host, shown under the host's facet (e.g. the full
   * list of cited documents on Mandates). */
  children?: ReactNode;
};

export function ProgrammePage({
  record,
  entity,
  subprogrammes,
  meta,
  host,
  links,
  home,
  asset = (path) => path,
  children,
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
      <Breadcrumbs
        record={record}
        entity={entity}
        host={host}
        links={links}
        home={home}
      />
      <Header
        record={record}
        entity={entity}
        meta={meta}
        links={links}
        asset={asset}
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
        {children && <div className={styles.slot}>{children}</div>}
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

/** Site › Priority area › Entity › Subprogramme; the last one is this page. */
function Breadcrumbs({
  record,
  entity,
  host,
  links,
  home,
}: {
  record: BackboneEntity | BackboneSubprogramme;
  entity: BackboneEntity;
  host: ProgrammeHost;
  links: ProgrammeLinks;
  home: string;
}) {
  const sp = "sp" in record ? record : null;
  const area = record.priority;
  const areaHref = area && links.area ? links.area(area.name) : null;
  const areaNote =
    area?.from === "section"
      ? "Area of the other entities in the same budget section (the entity has no area of its own in Results)."
      : "Main priority area of the entity in Results (data/ppb-2027.json mainPriority).";
  return (
    <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
      <ol>
        <li>
          <a href={home} {...mark("agent", "look/sites.ts (site name)")}>
            {site(host).name}
          </a>
        </li>
        <li>
          {area ? (
            areaHref ? (
              <a
                href={areaHref}
                {...mark("data", at(record, "priority.short"), areaNote)}
              >
                {area.short}
              </a>
            ) : (
              <Src
                kind="data"
                from={at(record, "priority.short")}
                note={areaNote}
              >
                {area.short}
              </Src>
            )
          ) : (
            <Src kind="agent" from={SELF}>
              No priority area
            </Src>
          )}
        </li>
        <li>
          {sp ? (
            <a
              href={links.programme(entity.key)}
              {...mark("data", at(entity, "code"))}
            >
              {entity.code}
            </a>
          ) : (
            <span aria-current="page" {...mark("data", at(entity, "code"))}>
              {entity.code}
            </span>
          )}
        </li>
        {sp && (
          <li>
            <span aria-current="page" {...mark("data", at(sp, "number"))}>
              Subprogramme {sp.number}
            </span>
          </li>
        )}
      </ol>
    </nav>
  );
}

function Header({
  record,
  entity,
  meta,
  links,
  asset,
}: {
  record: BackboneEntity | BackboneSubprogramme;
  entity: BackboneEntity;
  meta: BackboneMeta;
  links: ProgrammeLinks;
  asset: (path: string) => string;
}) {
  const sp = "sp" in record ? record : null;
  const sections = sp
    ? [{ section: sp.section, title: sp.sectionTitle }]
    : entity.sections;
  const code = entity.code !== entity.name ? entity.code : null;
  // Only a photo of the entity's own work (programmePhotos); else none.
  const photo = programmePhotos[entity.key] ?? null;
  const photoFrom = `public${photo?.file ?? ""} (Annual Report 2026 chapter photo; credit and caption: data/priority-area-photos.json in Results; chosen per entity in programme-backbone.ts programmePhotos)`;
  return (
    <header className={styles.header} data-photo={photo ? "" : undefined}>
      {photo && (
        <figure className={styles.photo} {...mark("repo", photoFrom)}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, shared component */}
          <img src={asset(photo.file)} alt={photo.caption} />
          <Src
            as="figcaption"
            kind="repo"
            from={photoFrom}
            className={styles.credit}
          >
            {photo.credit}
          </Src>
        </figure>
      )}
      <div className={styles.headerText}>
        <p className={styles.crumbs}>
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
  labelFrom = SELF,
  size,
}: {
  value: ReactNode;
  label: ReactNode;
  from: string;
  note?: string;
  /** Source of the label; agent text of this file unless given. */
  labelFrom?: string;
  size: "lg" | "sm";
}) {
  return (
    <p className={styles.figure} data-size={size}>
      <Src kind="data" from={from} note={note} className={styles.figureValue}>
        {value}
      </Src>
      <Src
        kind={labelFrom === SELF ? "agent" : "data"}
        from={labelFrom}
        className={styles.figureLabel}
      >
        {label}
      </Src>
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
        <p
          className={styles.summary}
          {...mark(
            "agent",
            SELF,
            "Separators; the figures inside are marked one by one.",
          )}
        >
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
        <DocList facet={facet} record={record} compact />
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
        {...mark("data", at(record, "facets.mandates.byBody"))}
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
      <DocList facet={facet} record={record} />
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

/** The newest cited documents (up to five): symbol, title, body, year. */
function DocList({
  facet,
  record,
  compact = false,
}: {
  facet: MandatesFacet;
  record: BackboneEntity | BackboneSubprogramme;
  compact?: boolean;
}) {
  if (!facet.examples.length) return null;
  return (
    <>
      <h3 className={styles.listTitle}>
        <Src kind="agent" from={SELF}>
          {facet.examples.length === 1
            ? "Newest cited document"
            : `${facet.examples.length} newest cited documents`}
        </Src>
      </h3>
      <ul className={styles.docs} data-compact={compact ? "" : undefined}>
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
              note="Registry display_title (else ppb_description); the catalogue separator ' : ' shown as ': '."
              className={styles.docTitle}
            >
              {doc.title ?? "No title in the registry"}
            </Src>
            <Src
              kind="data"
              from={at(record, "facets.mandates.examples[].body, year")}
              note="Registry fields ppb_body and ppb_year."
              className={styles.docMeta}
            >
              {[doc.body, doc.year].filter(Boolean).join(" · ")}
            </Src>
          </li>
        ))}
      </ul>
    </>
  );
}

const fundKeys = [
  "regular_budget",
  "other_assessed",
  "extrabudgetary",
] as const;

/** The 2025 expenditure of one line by funding source, with Open UN's
 * labels (snapshot resourceMeta.expenditure.fundingSources). */
function Spent({
  line,
  record,
  index,
  meta,
}: {
  line: ResourceLine;
  record: BackboneEntity | BackboneSubprogramme;
  index: number;
  meta: BackboneMeta;
}) {
  if (!line.expenditure) return null;
  const names = meta.resourceMeta.expenditure.fundingSources;
  return (
    <dl className={styles.funds}>
      {fundKeys
        .filter((key) => typeof line.expenditure!.values[key] === "number")
        .map((key) => (
          <div key={key}>
            <dt>
              <Src
                kind="data"
                from={`${FILE} → resourceMeta.expenditure.fundingSources.${key}`}
                note="Open UN zoom-panel label (PpbPanel.tsx), checked by the snapshot script."
              >
                {names[key] ?? key}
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

/** The two main figures of one budget line, equal in size and never
 * added: the 2025 expenditure (all funding sources, Open UN's node total)
 * and the 2027 proposed regular budget. */
function TwoFigures({
  line,
  record,
  index,
  meta,
  size,
}: {
  line: ResourceLine;
  record: BackboneEntity | BackboneSubprogramme;
  index: number;
  meta: BackboneMeta;
  size: "lg" | "sm";
}) {
  const { proposed, expenditure } = meta.resourceMeta;
  const path = `facets.resources.lines[${index}]`;
  return (
    <div className={styles.pair}>
      <Figure
        size={size}
        value={
          typeof line.expenditure?.amount === "number"
            ? formatUsd(line.expenditure.amount)
            : "–"
        }
        label={
          line.expenditure && line.expenditure.amount === null
            ? `${expenditure.totalLabel}: no single total (the budget prints the funding sources in separate rows)`
            : line.expenditure
              ? expenditure.totalLabel
              : `${expenditure.totalLabel}: not in Open UN data`
        }
        from={at(record, `${path}.expenditure.amount`)}
        note="Open UN budget-ppb-expenditure-2025.json, node amount (Open UN's own total of the funding sources; basis derived_available_funding_sum)."
        labelFrom={`${FILE} → resourceMeta.expenditure.totalLabel`}
      />
      <Figure
        size={size}
        value={line.proposed ? formatUsd(line.proposed.amount) : "–"}
        label={
          line.proposed
            ? proposed.label
            : `${proposed.label}: not in Open UN data`
        }
        from={at(record, `${path}.proposed.amount`)}
        note="Open UN budget-ppb-proposed-2027.json, node values.regular_budget."
        labelFrom={`${FILE} → resourceMeta.proposed.label`}
      />
    </div>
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
  if (!expanded)
    return (
      <>
        {single ? (
          <>
            <TwoFigures
              line={single}
              record={record}
              index={0}
              meta={meta}
              size="sm"
            />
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
                <Spent line={single} record={record} index={0} meta={meta} />
              </>
            )}
          </>
        ) : (
          <Src as="p" kind="agent" from={SELF} className={styles.summary}>
            {facet.lines.length} budget lines (
            {facet.lines.map((line) => line.label).join(", ")}), shown apart
          </Src>
        )}
        <SiteLink href={href} own={own} siteId="open" />
      </>
    );
  return (
    <>
      {single ? (
        <>
          <TwoFigures
            line={single}
            record={record}
            index={0}
            meta={meta}
            size="lg"
          />
          {single.proposed?.source && (
            <p className={styles.source}>
              <Src kind="agent" from={SELF}>
                Both printed in{" "}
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
              <Spent line={single} record={record} index={0} meta={meta} />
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
                    from={`${FILE} → resourceMeta.expenditure.totalLabel`}
                  >
                    {expenditure.totalLabel}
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
                    {typeof line.expenditure?.amount === "number" ? (
                      <Src
                        kind="data"
                        from={at(
                          record,
                          `facets.resources.lines[${index}].expenditure.amount`,
                        )}
                      >
                        {formatUsd(line.expenditure.amount)}
                      </Src>
                    ) : (
                      <Src kind="agent" from={SELF}>
                        –
                      </Src>
                    )}
                    <Spent
                      line={line}
                      record={record}
                      index={index}
                      meta={meta}
                    />
                  </td>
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
                      <Src kind="agent" from={SELF}>
                        –
                      </Src>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Src as="p" kind="agent" from={SELF} className={styles.note}>
        Two datasets of the same budget line, side by side and not added: the
        expenditure in {expenditure.year} from all funding sources, and the
        proposal for {proposed.year} (regular budget only).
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
        <p
          className={styles.summary}
          {...mark(
            "agent",
            SELF,
            "Separators; the figures inside are marked one by one.",
          )}
        >
          <Src
            kind="data"
            from={at(record, "facets.results.deliverables")}
            note="Records in public/data/secretariat-deliverables-2027.json."
          >
            {facet.deliverables.toLocaleString("en")} {deliverablesLabel}
          </Src>
        </p>
        <ResultList facet={facet} record={record} />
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
      <p
        className={styles.summary}
        {...mark(
          "agent",
          SELF,
          "Separators; the figures inside are marked one by one.",
        )}
      >
        <Src kind="data" from={at(record, "facets.results.achieved")}>
          {facet.achieved.toLocaleString("en")} achieved
        </Src>
        {" · "}
        <Src kind="data" from={at(record, "facets.results.planned")}>
          {facet.planned.toLocaleString("en")} planned
        </Src>
      </p>
      <ResultList facet={facet} record={record} />
      <SiteLink href={href} own={own} siteId="results">
        {own
          ? `See all ${facet.results.toLocaleString("en")} results`
          : `Open on ${site("results").name}`}
      </SiteLink>
    </>
  );
}

/** Up to four results: status (achieved / planned, with the year) and
 * title. */
function ResultList({
  facet,
  record,
}: {
  facet: ResultsFacet;
  record: BackboneEntity | BackboneSubprogramme;
}) {
  if (!facet.examples.length) return null;
  return (
    <>
      <h3 className={styles.listTitle}>
        <Src kind="agent" from={SELF}>
          {facet.examples.length < facet.results
            ? `${facet.examples.length} of ${facet.results.toLocaleString("en")} results`
            : facet.examples.length === 1
              ? "The result"
              : `All ${facet.examples.length} results`}
        </Src>
      </h3>
      <ul className={styles.results}>
        {facet.examples.map((result) => (
          <li key={result.title}>
            <Src
              kind="data"
              from={at(record, "facets.results.examples[].kind, year")}
              note="performance = achieved in the performance year; planned = planned for the budget year."
              className={styles.tag}
              as="span"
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
