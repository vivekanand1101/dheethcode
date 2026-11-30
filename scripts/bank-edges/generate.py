"""Rebuild the original edge fixtures from the topic files with Python 3."""
import json
import runpy
from pathlib import Path

here = Path(__file__).resolve().parent
cases = {}


def fixtures(number, *rows):
    for label, args, answer in rows:
        if not isinstance(args, list):
            raise TypeError(f"#{number}: arguments must be positional lists")
        case = {"label": label, "input": args, "expected": answer}
        bank = cases.setdefault(number, [])
        if any(existing["input"] == args for existing in bank):
            raise ValueError(f"#{number}: repeated fixture {label}")
        bank.append(case)


def trace(number, name, constructor_args, *steps, label):
    operations, arguments, answers = [name], [constructor_args], [None]
    for method, args, answer in steps:
        operations.append(method)
        arguments.append(args)
        answers.append(answer)
    fixtures(number, (label, [operations, arguments], answers))


def variant(number, label, args, answer):
    if not any(existing['input'] == args for existing in cases.get(number, [])):
        fixtures(number, (label, args, answer))


for source in sorted(here.glob('cases_*.py')):
    runpy.run_path(str(source), init_globals={"f": fixtures, "trace": trace, "v": variant, "cases": cases})

# The judge performs its additional bounded distribution check once on Submit.
for number in (380,381,382,384,398,470,478,497,519,528,710):
    cases[number][-1]['sampleDistribution'] = True

output = here.parents[1] / 'src/bank/edges.json'
output.parent.mkdir(parents=True, exist_ok=True)
entries = (json.dumps(str(n)) + ': ' + json.dumps(cases[n], ensure_ascii=False, allow_nan=False, separators=(',', ':')) for n in sorted(cases, key=lambda key: (isinstance(key, str), key)))
output.write_text('{\n  ' + ',\n  '.join(entries) + '\n}\n')
print(f'{len(cases)} problems, {sum(map(len, cases.values()))} edge fixtures')
