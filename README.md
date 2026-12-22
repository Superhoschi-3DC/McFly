# McFly

Static GitHub Pages site for [Superhoschi@3DC](https://superhoschi-3dc.github.io/McFly/index.html): Pelikan previews, McFly Benchmark dashboards, and the start-page Timeline.

## Public benchmark pages

| Release | Page | Data |
| --- | --- | --- |
| Mk2.5 | `mk25.html` | `mk25/benchmark-data.json` (`benchmark_release: "Mk2.5"`) |
| Mk2.6 | *(not published in this repo yet)* | Requires `mk26/benchmark-data.json` with `benchmark_release: "Mk2.6"` |

Publishing a new benchmark release (see commit `1d92f94` for Mk2.5) needs a **sanitized** `benchmark-data.json` from the McFly dashboard export. Do not relabel Mk2.5 JSON as a newer release. Hero counts (model profiles, categories, runs, cases) must come from that file’s `summary` and `release_matrix`, not from forums or other machines.

**Mk2.6 status (Dec 2026):** `main` has no `mk26/` tree and no Mk2.6 commit in history. A Pages update to Mk2.6 is blocked until the export is committed here.