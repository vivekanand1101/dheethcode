// Capture a constructor and its chronological calls in the public design-problem format.
export function trace(constructor, args, write) {
  const operations = [constructor],
    argumentsList = [args],
    expected = [null];
  write((method, params = [], value = null) => {
    operations.push(method);
    argumentsList.push(params);
    expected.push(value);
  });
  return [[operations, argumentsList], expected];
}

export function letters(index) {
  let word = '';
  do {
    word = String.fromCharCode(97 + (index % 26)) + word;
    index = Math.floor(index / 26) - 1;
  } while (index >= 0);
  return word;
}
