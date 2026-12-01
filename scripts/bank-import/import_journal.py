"""Build the offline journal catalog from the public ID index and an archived journal.

Pass the local journal, metadata and Python reference directories.
The metadata JSON must supply a stat_status_pairs array. Reference fallbacks
are read from the specified MIT-licensed tree.
Read-only with respect to the journal and all reference sources.
"""

import argparse
import ast
import copy
import json
import re
import textwrap
from collections import defaultdict
from pathlib import Path

from extensions import EXTENSIONS

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / 'node_modules/.cache/bank'
INDEX = 'plans/revision_3_problem_index.md'
LOG = 'notes/daily_activity_log.md'
PROBLEM_LINK = re.compile(r'https?://[^/\s)]+/problems/([\w-]+)(?:/)?(?=[)\s|]|$)')
CLASS_BLOCK = re.compile(r'^```(?:python3?|py) *\n(.*?)^```', re.M | re.S | re.I)
HEAD = re.compile(r'^#{2,4}\s+(.+)$', re.M)

TOPICS = {
    'arrays': 'Arrays', 'backtracking': 'Backtracking', 'bit_manipulation': 'Bit Manipulation',
    'design': 'Design', 'dp': 'Dynamic Programming', 'graphs': 'Graphs',
    'greedy': 'Greedy', 'heap': 'Heap', 'linked_list': 'Linked List',
    'math_geometry': 'Math & Geometry', 'random_sampling': 'Random Sampling',
    'recursion_divide_conquer': 'Recursion', 'sort_select': 'Sorting',
    'stack_queue': 'Stacks & Queues', 'strings': 'Strings', 'trees': 'Trees', 'tries': 'Tries',
}
ADAPTER_PARAMS = {
    141: ['head', 'pos'], 142: ['head', 'pos'], 160: ['listA', 'listB', 'skipA', 'skipB'],
    235: ['root', 'p', 'q'], 236: ['root', 'p', 'q'], 278: ['n', 'bad'], 297: ['root'], 470: ['n'],
}

# These archived variants satisfy the largest legal inputs. Later revisions
# rescan predecessor lists, enumerate all interval cuts, or search lists of guesses.
PREFERRED_JOURNAL_SECTIONS = {
    132: 'Accepted solution',
    1027: 'Accepted solution: Bottom-up per-index difference map',
    2581: 'Accepted solution',
}


def load_metadata(path):
    records = {}
    for item in json.loads(path.read_text())['stat_status_pairs']:
        stat = item['stat']
        number = stat['frontend_question_id']
        if str(number).isdigit():
            records[stat['question__title_slug']] = {
                'number': int(number), 'title': stat['question__title'],
                'difficulty': ['Easy', 'Medium', 'Hard'][item['difficulty']['level'] - 1],
            }
    return records


def first_paragraph(source, heading):
    section = re.search(r'^## (?:' + heading + r')\s*\n+(.*?)(?:\n\s*\n|\Z)', source, re.I | re.M | re.S)
    if section:
        return ' '.join(line.strip(' *-`') for line in section[1].strip().splitlines()).strip()
    return ''


def inventory(journal, metadata):
    completed = set()
    sources = defaultdict(list)
    topics = {}
    hints = {}
    first_practice = {}
    by_id = {item['number']: slug for slug, item in metadata.items()}
    by_title = {item['title'].casefold(): slug for slug, item in metadata.items()}
    extension_labels = {item['label']: slug for slug, item in EXTENSIONS.items()}

    def practice(slug, date, file, line):
        if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', date):
            raise ValueError(f'Invalid activity date {date} in {file}:{line}')
        # A dated log supplies the within-day sequence. If the log omitted an
        # item, its roadmap First Solved cell supplies an independent date.
        key = (date, file != LOG, str(file), line)
        if slug not in first_practice or key < first_practice[slug]:
            first_practice[slug] = key

    for line_no, row in enumerate((journal / INDEX).read_text().splitlines(), 1):
        if not re.match(r'^\| \d+ \|', row):
            continue
        cell = row.split('|')[3].strip()
        match = PROBLEM_LINK.search(cell)
        if match:
            slug = match[1]
            if slug not in metadata:
                raise ValueError(f'Unrecognized problem slug {slug} in {INDEX}:{line_no}')
        else:
            slug = extension_labels[re.sub(r'\[(.*?)\]\(.*?\)', r'\1', cell)]
        completed.add(slug)

    for source in sorted((journal / 'solutions').glob('*/*.md')):
        if source.name == 'README.md':
            continue
        text = source.read_text()
        match = PROBLEM_LINK.search(text)
        if match:
            slug = match[1]
        elif 'matrix_chain_multiplication' in source.name:
            slug = 'matrix-chain-multiplication'
        else:
            raise ValueError(f'No problem identity for {source}')
        completed.add(slug)
        sources[slug].append(source)
        topics.setdefault(slug, TOPICS[source.parent.name])

    # Journal convention: a dated activity entry records work completed on that
    # date. Match the leading problem, never an incidental comparison or follow-up.
    last_date = ''
    for line_no, row in enumerate((journal / LOG).read_text().splitlines(), 1):
        if row.startswith('## '):
            last_date = row[3:].strip()
        if not last_date or not row.startswith('- '):
            continue
        main = re.sub(r'^-\s*(?:\*\*[^*]+:\*\*\s*)?', '', row)
        link = re.match(r'\[[^\]]+\]\(([^)]+)\)', main)
        direct = PROBLEM_LINK.fullmatch(link[1]) if link else None
        numbered = re.match(r'[^:]{1,120}?\s+\((\d+)\)(?:$|\s+[—-])', main)
        title = re.split(r'\s+—', main, maxsplit=1)[0].strip()
        slug = direct[1] if direct else by_id.get(int(numbered[1])) if numbered else extension_labels.get(title) or by_title.get(title.casefold())
        if slug and not re.match(r'(?:planned|deferred|skipped)', main, re.I):
            completed.add(slug)
            practice(slug, last_date, LOG, line_no)

    for road in sorted((journal / 'patterns').glob('*_l5_roadmap.md')):
        first_solved_column = None
        for line_no, row in enumerate(road.read_text().splitlines(), 1):
            if not row.startswith('|'):
                continue
            cells = [cell.strip() for cell in row.split('|')]
            if cells[1] == '#':
                first_solved_column = cells.index('First Solved') if 'First Solved' in cells else None
                continue
            match = PROBLEM_LINK.search(row)
            if not match:
                continue
            slug = match[1]
            if first_solved_column is not None and first_solved_column < len(cells):
                first_date = re.search(r'\d{4}-\d{2}-\d{2}', cells[first_solved_column])
                if first_date:
                    practice(slug, first_date[0], road.relative_to(journal), line_no)
            if re.search(r'✅|20\d\d-\d\d-\d\d', row) and slug in metadata:
                completed.add(slug)
            if slug in completed:
                topics.setdefault(slug, TOPICS.get(road.name.removesuffix('_l5_roadmap.md'), 'Graphs'))
                if len(cells) > 3:
                    hints.setdefault(slug, cells[2])
    # These log-only drills have no corresponding journal roadmap topic row.
    for slug, (topic, hint) in {
        'binary-tree-level-order-traversal-ii': ('Trees', 'Collect nodes one level at a time.'),
        'construct-binary-tree-from-preorder-and-postorder-traversal': ('Trees', 'The preorder root is last in the matching postorder interval.'),
        'minimum-obstacle-removal-to-reach-corner': ('Graphs', 'Moving into a neighbor costs either zero or one.'),
    }.items():
        topics.setdefault(slug, topic)
        hints.setdefault(slug, hint)
    return completed, sources, topics, hints, first_practice


def api_signature(code):
    classes = [node for node in ast.parse(code).body if isinstance(node, ast.ClassDef)]
    cls = next((node for node in classes if node.name == 'Solution'), classes[-1] if classes else None)
    if cls is None:
        raise ValueError('Missing public class')
    methods = [node for node in cls.body if isinstance(node, ast.FunctionDef)]
    ctor = next((m for m in methods if m.name == '__init__'), None)
    public = [m for m in methods if not m.name.startswith('_')]
    if cls.name == 'Codec':
        method = 'serialize'
    elif cls.name != 'Solution' or ctor is not None:
        method = '__init__'
    else:
        method = public[0].name
    api = [m for m in methods if m in public or m is ctor] if method == '__init__' or cls.name == 'Codec' else [public[0]]
    # Raw implementations can have internal helpers. Only expose requested API.
    stub = copy.deepcopy(cls)
    stub.decorator_list = []
    stub.bases = []
    stub.body = [copy.deepcopy(m) for m in api]
    for m in stub.body:
        m.body = [ast.Pass()]
        m.decorator_list = []
    params = ['operations', 'arguments'] if method == '__init__' else [arg.arg for arg in api[0].args.args[1:]]
    return cls.name, method, params, ast.unparse(stub) + '\n'


def has_method(code, cls_name, method):
    try:
        cls = next(c for c in ast.parse(code).body if isinstance(c, ast.ClassDef) and c.name == cls_name)
    except (StopIteration, SyntaxError):
        return False
    return any(isinstance(x, ast.FunctionDef) and x.name == method for x in cls.body)


def journal_variant(paths, cls_name, method, journal, number):
    # Use the local trie DP and suffix-order references to avoid repeatedly copying
    # substrings in the journal implementations on long or highly repetitive text.
    if number in (139, 1316):
        return None
    options = []
    for path in paths:
        source = path.read_text()
        for block in CLASS_BLOCK.finditer(source):
            code = textwrap.dedent(block[1]).strip() + '\n'
            if not has_method(code, cls_name, method):
                continue
            headings = list(HEAD.finditer(source[:block.start()]))
            heading = headings[-1][1] if headings else ''
            context = source[headings[-1].start():block.start()] if headings else ''
            if re.search(r'\b(?:incorrect|rejected|wrong attempt|TLE variant|failed attempt)\b', heading, re.I):
                continue
            if number in PREFERRED_JOURNAL_SECTIONS:
                section = next((h[1] for h in reversed(headings) if h[0].startswith('## ')), '')
                if section != PREFERRED_JOURNAL_SECTIONS[number]:
                    continue
                heading = section
            # The journal's recursive 935 variant exceeds local Python recursion
            # limits on its third public example (n=3131). Keep its accepted DP.
            if number == 115:
                # Recursive skip branches exhaust the browser stack on long source
                # strings. The journal contains the same recurrence as a table.
                method_section = next((h[1] for h in reversed(headings) if h[1].startswith('Method ')), '')
                if 'bottom-up padded' not in method_section.lower() or 'return dp[0][0]' not in code:
                    continue
                heading = method_section
            if number == 935 and 'bottom-up rolling' not in heading.lower():
                continue
            revision = bool(re.search('revision 3|R3', heading, re.I))
            accepted = bool(re.search(r'accepted|correct|optimal|final', context, re.I))
            options.append(((revision, accepted, block.start()), code, path, source.count('\n', 0, block.start()) + 2, heading))
    if not options:
        return None
    _, code, path, lineno, heading = max(options, key=lambda item: item[0])
    reference = {'kind': 'journal', 'file': str(path.relative_to(journal)), 'line': lineno, 'section': heading}
    if number == 943:
        # The local statement allows one word to occur inside another.
        function = next(node for node in ast.walk(ast.parse(code))
                        if isinstance(node, ast.FunctionDef) and node.name == method)
        lines = code.splitlines(keepends=True)
        lines.insert(function.body[0].lineno - 1, ' ' * (function.col_offset + 4) +
                     'words = [w for w in words if not any(w != other and w in other for other in words)]\n')
        code = ''.join(lines)
        reference['adaptation'] = 'Remove strictly contained words before computing pairwise overlaps.'
    return code, reference


def fallback_file(tree, number):
    folder = next(tree.glob(f'solutions/{number}. *'), None)
    if not folder:
        raise ValueError(f'No fallback directory for {number}')
    candidates = list(folder.glob(f'{number}.py')) or sorted(folder.glob(f'{number}*.py'))
    if not candidates:
        raise ValueError(f'No Python fallback file for {number}')
    return candidates[0]


def make_record(slug, meta, paths, topic, pattern, args):
    ext = EXTENSIONS.get(slug)
    if ext:
        number, title, difficulty, topic = ext['number'], ext['title'], ext['difficulty'], ext['category']
        source = ext.get('solution')
        if not source:
            source = next(CLASS_BLOCK.finditer(paths[0].read_text()))[1]
        cls, method, params, starter = api_signature(source)
        reference = {'kind': 'local-adaptation', 'file': 'scripts/bank-import/extensions.py'}
    else:
        number, title, difficulty = meta['number'], meta['title'], meta['difficulty']
        public = json.loads((args.public / (slug + '.json')).read_text())
        snippet = public['codeSnippets'][0]['code']
        # Official starters have empty method bodies. Fill their suites before
        # parsing signatures; AST rendering excludes unrelated example comments.
        snippet = re.sub(r'^( +)def (.+):[ \t]*$', r'\g<0>\n\1    pass', snippet, flags=re.M)
        cls, method, params, starter = api_signature(snippet)
        source = reference = None
    variant = journal_variant(paths, cls, method, args.journal, number)
    if variant:
        source, reference = variant
    elif not ext:
        local = Path(__file__).with_name('local_references.py')
        code = local.read_text()
        funcs = {method.name: method for method in ast.parse(code).body[-1].body if isinstance(method, ast.FunctionDef)}
        # These public method names also belong to questions with different contracts.
        specific_number = {'kthSmallest': 230, 'pathSum': 113, 'wordBreak': 139}.get(method, number)
        if method in funcs and number == specific_number:
            lines = code.splitlines()[funcs[method].lineno-1:funcs[method].end_lineno]
            source = 'class Solution:\n' + '\n'.join(lines) + '\n'
            reference = {'kind': 'local-reference', 'file': 'scripts/bank-import/local_references.py', 'line': funcs[method].lineno}
        else:
            fallback = fallback_file(args.references, number)
            source = fallback.read_text().rstrip() + '\n'
            reference = {
                'kind': 'walkccc', 'license': 'MIT', 'copyright': 'Copyright (c) 2022 Peng-Yu Chen',
            }
            if number == 39:
                # Correct the upstream Java-style call in the Python submission.
                source = source.replace('path.clone()', 'path.copy()')
                reference['adaptation'] = 'Use Python list.copy() to record a completed combination.'
            elif number == 632:
                source = source.replace('heapq.nsmallest(1, minHeap)[0][0]', 'minHeap[0][0]')
                reference['adaptation'] = 'Read the heap root directly for the current minimum.'
    if not has_method(source, cls, method):
        raise ValueError(f'{slug} has no reference {cls}.{method}')
    # The learner's code may use different parameter names from the public API.
    # Keep the public starter and positional harness inputs stable.
    text = paths[0].read_text() if paths else ''
    cases = lambda kind: [{'input': input_, 'expected': expected} for input_, expected in ext[kind]] if ext else []
    return {
        'id': slug, 'number': number, 'title': title, 'difficulty': difficulty,
        'category': topic or 'Algorithms', 'params': ADAPTER_PARAMS.get(number, params), 'method': method,
        'starter': starter, 'solution': source, 'hint': ext['hint'] if ext else first_paragraph(text, 'Pattern|Invariant') or pattern,
        'description': ext['description'] if ext else first_paragraph(text, 'Problem summary|Problem'),
        'constraints': ext['constraints'] if ext else [], 'explanations': [],
        'examples': cases('examples'), 'tests': cases('tests'), 'checker': 'twoSum' if number == 1 else 'equal',
        'provenance': {'reference': reference},
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--journal', type=Path, default=Path.home() / 'coding-prep-journal')
    parser.add_argument('--metadata', type=Path, default=CACHE / 'all.json')
    parser.add_argument('--public', type=Path, default=CACHE / 'public')
    parser.add_argument('--references', type=Path, required=True, help='Local MIT-licensed reference tree containing solutions/<number>. */<number>.py')
    parser.add_argument('--output', type=Path, default=ROOT / 'src/bank/catalog.json')
    args = parser.parse_args()
    metadata = load_metadata(args.metadata)
    completed, files, topics, hints, first_practice = inventory(args.journal, metadata)
    records = [make_record(slug, metadata.get(slug), files[slug], topics.get(slug), hints.get(slug, ''), args)
               for slug in completed]
    for row in records:
        row['provenance']['firstPractice'] = {'date': first_practice[row['id']][0]}
    records.sort(key=lambda row: first_practice[row['id']])
    assert len({r['number'] for r in records}) == len(records)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(records, ensure_ascii=False, indent=2) + '\n')
    print(f'{len(records)} completed entries, {sum(r["provenance"]["reference"]["kind"] == "journal" for r in records)} archived Python references')


if __name__ == '__main__':
    main()
