export function difficultyLabel(difficulty, className = '') {
  const label = document.createElement('span');
  label.className = className;
  label.dataset.difficulty = difficulty;
  label.textContent = difficulty;
  return label;
}
