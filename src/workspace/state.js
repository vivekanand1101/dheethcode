import { problems } from '../problems.js';
import { read } from '../shared/storage.js';

/** Mutable state shared by the practice workspace modules. */
export const state = {
  problem: problems.find(item => item.id === read('active')) ?? problems[0],
  page: 'description',          // 'description' | 'submissions'
  activeTab: 'cases',           // 'cases' | 'results'
  selectedExample: 0,
  caseFields: [],               // Raw text for each visible testcase, one string per parameter.
  invalidInput: null,           // {fields, fieldIndex, message} for the case that failed validation.
  execution: null,              // The last Run or Submit outcome.
  busy: false,
  editor: undefined,
  editorLoading: undefined,
  clock: undefined,
  panes: undefined,
  dashboardOpen: false,
  libraryView: 'problems',
};
