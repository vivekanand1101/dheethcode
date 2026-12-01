# Journal catalog importer

Run `python3 scripts/bank-import/import_journal.py` to regenerate `src/bank/catalog.json`. The checked-in catalog works offline. Regeneration reads three local source snapshots.

| Option | Expected source |
| --- | --- |
| `--journal` | The coding-prep-journal checkout. The imported revision is `9ff3d88d6bd0d59cc31170977527b616335d1221`. |
| `--metadata` | Practice's public all-problems metadata JSON containing `stat_status_pairs`, by default at `node_modules/.cache/bank/all.json`. |
| `--public` | A directory with one Practice question JSON file per current title slug. The importer reads its Python 3 method signatures. |
| `--references` | The unpacked reference archive source tree at the revision below. The importer reads a fallback only when the journal has no matching implementation. |

The journal's Revision 3 index supplies 416 completed entries. The importer also scans solution files, dated learning-log entries and roadmap completion marks. In this revision those sources add 29 distinct Practice problems. Completion evidence records point to the original file and line. A question appearing only in a future plan or premium backlog does not qualify. The five external records retain separate identities: three EPI exercises, Matrix Chain Multiplication and a deterministic adaptation of the journal's conceptual weighted-reservoir exercise.

The catalog follows first practice dates across topics. Entries on the same day follow the activity log's line order. When a roadmap's First Solved cell predates the log entry, the earlier date is used and that day's roadmap-only entries follow its logged entries. Each record stores the date, source path and line in `provenance.firstPractice`. The app appends extra practice questions after the journal catalog.

Every reference has a provenance record. The included snapshot has 306 journal references, 120 MIT-licensed fallbacks, 15 local implementations and four local exercise adaptations. Day-specific notes, hints and Python variable names are retained where recorded. The public examples and the local Submit fixtures are merged separately by problem number. [License](../../src/bank/walkccc-LICENSE.txt)
