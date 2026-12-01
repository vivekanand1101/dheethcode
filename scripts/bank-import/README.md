# Journal catalog importer

Run `python3 scripts/bank-import/import_journal.py --references /path/to/reference-tree` to regenerate `src/bank/catalog.json`. Regeneration reads local inputs. The checked-in catalog works offline.

| Option | Expected input |
| --- | --- |
| `--journal` | A coding-prep-journal checkout. The imported revision is `9ff3d88d6bd0d59cc31170977527b616335d1221`. |
| `--metadata` | JSON containing a `stat_status_pairs` array. Each entry supplies a `stat` object with `frontend_question_id`, `question__title`, and `question__title_slug`, plus a numeric `difficulty.level` between 1 and 3. |
| `--public` | One JSON file per question slug with a Python 3 starter under `codeSnippets[0].code`. |
| `--references` | Path to Peng-Yu Chen’s MIT-licensed Python reference tree at revision `9b85aa15e086d0b5dc1ead7184bca547942e6ff6`. It supplies fallback implementations when the journal lacks a matching solution. |
| `--output` | Destination for the generated catalog. |

The journal index, dated activity log, completed roadmap entries and archived solutions determine membership. The catalog follows first practice dates across topics, honoring the order of entries within a day. When a roadmap records an earlier first solve, that date takes precedence. The importer uses source positions to resolve ties while retaining only the first practice date in the app catalog.

The catalog includes journal references, local implementations, and attributed MIT-licensed reference implementations. [Reference implementation license](../../src/bank/reference-LICENSE.txt)
