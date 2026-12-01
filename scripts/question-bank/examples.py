"""Build the offline example and constraint data from local question exports.

Pass a directory containing one JSON object per question with content, metaData
and questionFrontendId. The bank keeps examples, constraints and argument types.
"""
import argparse
import html
import json
import re
from itertools import groupby
from pathlib import Path


# App-local versions of sample strings and histories. Each retains the same
# problem contract, result type and edge condition as the corresponding row.
LOCAL_EXAMPLES = {
    (28, 2): (['oaktrees', 'oakto'], -1),
    (139, 1): (['rainfall', ['rain', 'fall']], True),
    (432, 1): (
        [['AllOne', 'inc', 'inc', 'getMaxKey', 'getMinKey', 'inc', 'getMaxKey', 'getMinKey'],
         [[], ['hello'], ['hello'], [], [], ['world'], [], []]],
        [None, None, None, 'hello', 'hello', None, 'hello', 'world'],
    ),
    (583, 2): (['rainfall', 'aifa'], 4),
    (692, 1): ([['i', 'love', 'practice', 'i', 'love', 'coding'], 2], ['i', 'love']),
    (943, 1): ([['alex', 'loves', 'puzzles']], 'alexlovespuzzles'),
    (1071, 3): (['MINT', 'PEAR'], ''),
    (1278, 3): (['notebook', 8], 0),
    (1316, 2): (['notebooknotebook'], 2),
    (1472, 1): (
        [
            ['BrowserHistory', 'visit', 'visit', 'visit', 'back', 'back', 'forward',
             'visit', 'forward', 'back', 'back'],
            [['home.example'], ['one.example'], ['two.example'], ['three.example'],
             [1], [1], [1], ['four.example'], [2], [2], [7]],
        ],
        [None, None, None, None, 'two.example', 'one.example', 'two.example',
         None, 'four.example', 'one.example', 'home.example'],
    ),
}


def plain(markup):
    markup = re.sub(r'<sup>(.*?)</sup>', r'^\1', markup, flags=re.I | re.S)
    markup = re.sub(r'<(?:br\s*/?|/p|/div|/pre|/li)>', '\n', markup, flags=re.I)
    return html.unescape(re.sub(r'<[^>]+>', '', markup)).replace('\xa0', ' ').replace('\u200b', '')


def json_values(text):
    decoder = json.JSONDecoder()
    while text.strip():
        text = re.sub(r"^\s*,?\s*(?:[\w]+\s*=\s*)?", "", text)
        value, end = decoder.raw_decode(text)
        yield value
        text = text.lstrip()[end:]


def examples(q):
    number = int(q['questionFrontendId'])
    content = q['content']
    parts = re.split(r'<strong[^>]*>\s*Constraints\s*:?</strong>', content, flags=re.I, maxsplit=1)
    main = parts[0]
    tail = parts[1] if len(parts) > 1 else ''
    constraints = []
    for clause in re.findall(r'<li[^>]*>(.*?)</li>',tail.partition('</ul>')[0], re.I | re.S):
        text = ' '.join(plain(clause).split()).replace('<=','≤').replace('>=','≥')
        constraints.append(text)
    blocks = re.split(r'^[ \t]*Input[ \t]*(?::|$)', plain(main), flags=re.I | re.M)[1:]
    pairs = [re.split(r'^[ \t]*Output[ \t]*(?::|$)', block, flags=re.I | re.M, maxsplit=1) for block in blocks]
    rows=[]
    for i, (raw, output) in enumerate(pairs):
        try:
            args=list(json_values(raw))
            output=output.strip()
            expected = normalize(number, args, output)
            if number == 160:
                args = args[1:]
            if number == 341:
                # The public example spells out the consumer loop instead of a trace.
                operations = ['NestedIterator']
                arguments = [[args[0]]]
                trace = [None]
                for value in expected:
                    operations += ['hasNext', 'next']
                    arguments += [[], []]
                    trace += [True, value]
                args = [operations + ['hasNext'], arguments + [[]]]
                expected = trace + [False]
            args, expected = LOCAL_EXAMPLES.get((number, i + 1), (args, expected))
            rows.append(dict(input=args, expected=expected, label=f'Example {i + 1}'))
        except (ValueError, IndexError) as err:
            raise ValueError(f'Problem {number}, example {i + 1}: {err}') from err
    metadata = json.loads(q['metaData'])
    types = [entry['type'] for entry in metadata.get('params', [])]
    if 'classname' in metadata:
        types = ['string[]', 'arguments']
    overrides = {
        133: ['integer[][]'], 138: ['pointers'], 141: ['integer[]', 'integer'],
        142: ['integer[]', 'integer'], 160: ['integer[]', 'integer[]', 'integer', 'integer'],
        235: ['TreeNode', 'integer', 'integer'], 236: ['TreeNode', 'integer', 'integer'],
        278: ['integer', 'integer'], 284: ['string[]', 'arguments'], 297: ['TreeNode'], 341: ['string[]', 'arguments'], 470: ['integer'],
    }
    return {'constraints':constraints, 'examples':rows, 'inputTypes':overrides.get(number, types)}


def normalize(n, args, output):
    if n in (26, 80):
        limit = 1 if n == 26 else 2
        prefix = []
        for value, group in groupby(args[0]):
            prefix.extend([value] * min(limit, len(list(group))))
        return prefix
    if n == 443:
        result=[]
        for v,g in groupby(args[0]):
            length=len(list(g))
            result+=[v]+(list(str(length)) if length>1 else [])
        return result
    if n==142: return args[1] if args[1]!=-1 else None
    if n==160: return args[0] or None
    return json.JSONDecoder().raw_decode(output)[0]


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory',type=Path)
    parser.add_argument('--output',type=Path,default=Path('src/bank/public.json'))
    options=parser.parse_args()
    bank={}
    errors=[]
    for path in sorted(options.directory.glob('*.json')):
        q=json.loads(path.read_text())
        try: bank[int(q['questionFrontendId'])]=examples(q)
        except ValueError as err: errors.append(str(err))
    if errors:
        parser.exit(1, '\n'.join(errors) + '\n')
    if not bank or any(not row['examples'] for row in bank.values()):
        parser.error('Expected published examples for every input question.')
    print(f'{len(bank)} questions, {sum(len(v["examples"]) for v in bank.values())} examples, {len(errors)} to resolve')
    options.output.write_text('{\n'+',\n'.join('  '+json.dumps(str(k))+': '+json.dumps(v,ensure_ascii=False,separators=(',',':')) for k,v in sorted(bank.items()))+'\n}\n')
