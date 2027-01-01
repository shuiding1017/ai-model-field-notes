import { useEffect, useMemo, useState } from "react";
import { AccessChart, AccessLegend, ComputeChart, CountryChart, YearCountChart } from "@/components/charts";
import {
  DOMAIN_OPTIONS,
  META,
  ROWS,
  SECTOR_OPTIONS,
  YEAR_CUTS,
  accessLabel,
  computePoints,
  countryRank,
  filterRows,
  fmtFlop,
  fmtLog,
  leadOrg,
  medianSpan,
  shortCountry,
  yearBuckets,
  type DomainOption,
  type SectorOption,
  type YearCut,
} from "@/lib/models";

const PAGE_SIZE = 8;

function Coverage({ label, filled, total }: { label: string; filled: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((100 * filled) / total);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span>{label}</span>
        <span className="text-muted">
          {filled} / {total}
        </span>
      </div>
      <div className="mt-2 h-1.5 bg-line">
        <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function Explorer() {
  const [yearCut, setYearCut] = useState<YearCut>("2018");
  const [domain, setDomain] = useState<DomainOption>("All");
  const [sector, setSector] = useState<SectorOption>("all");
  const [page, setPage] = useState(0);

  const rows = useMemo(
    () => filterRows(ROWS, yearCut, domain, sector),
    [yearCut, domain, sector],
  );

  useEffect(() => {
    setPage(0);
  }, [yearCut, domain, sector]);

  const buckets = useMemo(() => yearBuckets(rows), [rows]);
  const points = useMemo(() => computePoints(rows), [rows]);
  const countries = useMemo(() => countryRank(rows), [rows]);
  const span = useMemo(() => medianSpan(rows), [rows]);

  const withFlop = rows.filter((row) => row.flop != null).length;
  const withParams = rows.filter((row) => row.params != null).length;
  const withAccess = rows.filter((row) => row.access !== "unknown").length;
  const withCode = rows.filter((row) => row.code !== "unknown").length;
  const frontier = rows.filter((row) => row.frontier).length;

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const visible = [...rows].sort((a, b) => b.year - a.year || a.name.localeCompare(b.name));
  const slice = visible.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);
  const from = rows.length === 0 ? 0 : safePage * PAGE_SIZE + 1;
  const to = Math.min(rows.length, (safePage + 1) * PAGE_SIZE);

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 md:px-8 md:py-16">
      <p className="text-sm font-medium tracking-wide text-accent uppercase">A public-data notebook</p>
      <h1 className="mt-3 font-serif text-5xl leading-none text-ink">Field notes</h1>
      <p className="mt-4 max-w-2xl font-serif text-xl leading-snug text-ink">
        Notable AI models, counted only where a public table is actually filled in.
      </p>
      <p className="mt-4 max-w-2xl text-base text-muted">
        Epoch AI keeps a curated list of models it treats as notable: a state-of-the-art claim,
        heavy citation, historical weight, or a large training cost. This page cleans that list.
        It is not a census of AI research, and it is not a ranking of labs or countries.
      </p>

      <section className="mt-10 border-y border-line py-6">
        <h2 className="font-serif text-2xl">Same rows, every number</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          The cut below drives the counts, the charts, and the table together. Blank cells stay
          blank. They are never filled in, and they are never plotted as zero.
        </p>
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Year range">
          {YEAR_CUTS.map((cut) => {
            const on = cut.id === yearCut;
            return (
              <button
                key={cut.id}
                type="button"
                aria-pressed={on}
                onClick={() => setYearCut(cut.id)}
                className={
                  on
                    ? "min-h-11 border border-ink bg-ink px-4 text-sm text-paper"
                    : "min-h-11 border border-line bg-paper px-4 text-sm text-ink"
                }
              >
                {cut.label}
              </button>
            );
          })}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm text-muted">
            Domain
            <select
              className="mt-1 block min-h-11 w-full border border-line bg-paper px-3 text-base text-ink"
              value={domain}
              onChange={(event) => setDomain(event.target.value as DomainOption)}
            >
              {DOMAIN_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option === "Other" ? "Other domains" : option}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-muted">
            Who built it
            <select
              className="mt-1 block min-h-11 w-full border border-line bg-paper px-3 text-base text-ink"
              value={sector}
              onChange={(event) => setSector(event.target.value as SectorOption)}
            >
              {SECTOR_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="mt-8 grid grid-cols-2 gap-px bg-line md:grid-cols-4">
        <Stat value={String(rows.length)} label="Rows in this cut" />
        <Stat
          value={rows.length ? `${Math.round((100 * withFlop) / rows.length)}%` : "—"}
          label="Have a compute figure"
        />
        <Stat
          value={rows.length ? `${Math.round((100 * openWeights) / rows.length)}%` : "—"}
          label="Marked open weights"
        />
        <Stat
          value={rows.length ? `${Math.round((100 * withCode) / rows.length)}%` : "—"}
          label="Training code recorded"
        />
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-3xl">How many rows, by year</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Each bar is a model Epoch marked notable. It is not a count of papers, and the bar
          can move because the notability rule changes, not only because the field did.
          Years before 2012 are folded into one bar when they are in the cut.
        </p>
        {rows.length === 0 ? <Empty /> : <div className="mt-4"><YearCountChart data={buckets} /></div>}
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-3xl">Training compute, when someone wrote it down</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          {points.length} of {rows.length} rows in this cut have a positive training-compute
          figure, in FLOP. The axis is logarithmic. Rows without a figure are left off the
          chart.
        </p>
        {span ? (
          <p className="mt-3 max-w-2xl text-sm text-ink">
            {`Among years with at least five figures, the median moves from about 10^${fmtLog(span.fromLog)} FLOP in ${span.fromYear} (n=${span.fromN}) to about 10^${fmtLog(span.toLog)} in ${span.toYear} (n=${span.toN}). That is a shift inside the filled-in rows, not proof that every model grew by the same factor.`}
          </p>
        ) : (
          <p className="mt-3 max-w-2xl text-sm text-ink">
            This cut does not have two separate years with at least five compute figures, so
            there is no median comparison to report.
          </p>
        )}
        {points.length === 0 ? <Empty /> : <div className="mt-4"><ComputeChart points={points} /></div>}
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-3xl">How the weights are described</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          “Open weights” is not the same thing as reproducible training. On this table,
          training code is missing or marked unreleased for most rows. “Not recorded” is its
          own category.
        </p>
        {rows.length === 0 ? (
          <Empty />
        ) : (
          <div className="mt-4">
            <AccessChart data={buckets} />
            <AccessLegend />
          </div>
        )}
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-3xl">Lead organization country</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Counted once, under the first country listed for the organizations on that row.
          Collaborations are not split. This is not a measure of national research output,
          and the labels are copied from the source without recoding.
        </p>
        {rows.length === 0 ? <Empty /> : <div className="mt-4"><CountryChart data={countries} /></div>}
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-3xl">What is filled in</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Coverage inside the current cut. A short bar means the chart above is leaning on a
          minority of the rows. Epoch marks {frontier} of these rows as frontier; that flag is
          copied, not recomputed.
        </p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Coverage label="Training compute" filled={withFlop} total={rows.length} />
          <Coverage label="Parameter count" filled={withParams} total={rows.length} />
          <Coverage label="Weight access" filled={withAccess} total={rows.length} />
          <Coverage label="Training code" filled={withCode} total={rows.length} />
        </div>
      </section>

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-serif text-3xl">Rows in this cut</h2>
          <p className="text-sm text-muted">
            {from}–{to} of {rows.length}
          </p>
        </div>
        <div className="mt-4 overflow-x-auto border border-line">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="bg-fill text-muted">
              <tr>
                <th className="px-3 py-3 font-medium">Model</th>
                <th className="px-3 py-3 font-medium">Year</th>
                <th className="px-3 py-3 font-medium">Organization</th>
                <th className="px-3 py-3 font-medium">Country</th>
                <th className="px-3 py-3 font-medium">Access</th>
                <th className="px-3 py-3 font-medium">FLOP</th>
              </tr>
            </thead>
            <tbody>
              {slice.length === 0 ? (
                <tr>
                  <td className="px-3 py-6 text-muted" colSpan={6}>
                    Nothing in this cut. Widen the years or clear a filter.
                  </td>
                </tr>
              ) : (
                slice.map((row) => (
                  <tr key={`${row.name}-${row.year}-${row.org}`} className="border-t border-line">
                    <td className="px-3 py-3">
                      <div className="font-medium">
                        {row.name}
                        {row.frontier ? (
                          <span className="ml-2 text-xs font-medium tracking-wide text-ochre uppercase">
                            Frontier
                          </span>
                        ) : null}
                      </div>
                      <div className="text-muted">
                        {row.domains.length > 0 ? row.domains.slice(0, 3).join(", ") : "Domain not listed"}
                      </div>
                    </td>
                    <td className="px-3 py-3">{row.year}</td>
                    <td className="px-3 py-3">{leadOrg(row.org)}</td>
                    <td className="px-3 py-3">
                      {row.country ? shortCountry(row.country) : "Not listed"}
                      {row.nCountries > 1 ? ` +${row.nCountries - 1}` : ""}
                    </td>
                    <td className="px-3 py-3">{accessLabel(row.access)}</td>
                    <td className="px-3 py-3 tabular-nums">{fmtFlop(row.flop)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            className="min-h-11 border border-line px-4 text-sm disabled:text-muted"
            disabled={safePage === 0}
            onClick={() => setPage(safePage - 1)}
          >
            Previous
          </button>
          <button
            type="button"
            className="min-h-11 border border-line px-4 text-sm disabled:text-muted"
            disabled={safePage >= pageCount - 1}
            onClick={() => setPage(safePage + 1)}
          >
            Next
          </button>
        </div>
      </section>

      <section className="mt-14 border-t border-line pt-8">
        <h2 className="font-serif text-3xl">Cleaning rules</h2>
        <ol className="mt-4 max-w-2xl list-decimal space-y-3 pl-5 text-sm text-ink">
          <li>
            Source file: the notable-models CSV, {META.rows} rows, retrieved {META.retrieved}.
            License: {META.license}. Paper abstracts and figures are not copied here.
          </li>
          <li>Year is the first four digits of the publication date. Rows outside 1950–2027 would be dropped; none were.</li>
          <li>
            A model can list several domains. The domain filter matches if any of them match.
            “Other domains” means none of the named groups above.
          </li>
          <li>
            Sector collapses the organization tags: industry only, academia only, both, or
            something else. Repeated tags on the same row are counted once.
          </li>
          <li>
            Country is the first distinct country on the row. Extra countries are kept only as
            a “+n” mark. Hong Kong is left as the source lists it, separate from China.
          </li>
          <li>
            Training compute and parameter count are kept only when the cell parses as a
            positive number. Historical systems with very small FLOP estimates are left as
            published.
          </li>
          <li>
            Frontier is Epoch’s own flag, copied as written. It is shown on the row. It is not
            recomputed from FLOP or parameters, and a blank flag is not treated as “not frontier”
            in any other sense than “the cell was not marked true.”
          </li>
        </ol>
        <p className="mt-6 max-w-2xl text-sm text-muted">
          Do not read a rising bar as rising world output. Do not read a missing compute cell
          as a small model. Do not read “open weights” as “the training run can be repeated.”
        </p>
        <p className="mt-4 max-w-2xl text-sm">
          <a className="text-accent underline" href={META.csv}>
            CSV
          </a>
          {" · "}
          <a className="text-accent underline" href={META.page}>
            Dataset page
          </a>
          {" · "}
          <a className="text-accent underline" href={META.docs}>
            Column documentation
          </a>
        </p>
        <p className="mt-4 max-w-2xl text-sm text-muted">
          Cite as: Epoch AI, Notable AI Models, retrieved {META.retrieved}, {META.license}.
          This notebook only rearranges fields from that file.
        </p>
      </section>
    </main>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="bg-paper px-4 py-4">
      <div className="font-serif text-4xl leading-none">{value}</div>
      <div className="mt-2 text-sm text-muted">{label}</div>
    </div>
  );
}

function Empty() {
  return (
    <p className="mt-4 border border-line bg-fill px-4 py-6 text-sm text-muted">
      Nothing in this cut. Widen the years or clear a filter.
    </p>
  );
}
