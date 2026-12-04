/* The three sister sites, with one set of names and one order everywhere
 * ("Open UN" is the one name of the resources site, owner decision 4 Dec):
 * Mandates, Resources, Results, as the visitor's three questions. The same
 * list is in the Open UN and Mandate Registry prototypes (look/sites.ts);
 * keep them in step. */
export const sisterSites = [
  { id: "mandates", facet: "Mandates", name: "UN Mandate Registry" },
  { id: "open", facet: "Resources", name: "Open UN" },
  { id: "results", facet: "Results", name: "UN Results" },
] as const;

export type SisterSiteId = (typeof sisterSites)[number]["id"];
