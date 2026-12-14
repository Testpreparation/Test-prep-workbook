const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const core = fs.readFileSync('assets/js/app-core.js', 'utf8');
const exam = fs.readFileSync('assets/js/exam-mode.js', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');

test('exam mode enforces 50 supported questions and excludes implicit option fallbacks', () => {
  assert.match(core, /_npExamExplicitOptions === true/);
  assert.match(exam, /questions\.length >= 50/);
  assert.match(exam, /questions\.slice\(0, 50\)/);
  assert.match(exam, /!q\.wordBox/);
  assert.match(exam, /q\.answers\.every\(a => Number\.isInteger\(a\)/);
});

test('exam mode uses one absolute 30-minute deadline and persists resume state', () => {
  assert.match(exam, /30 \* 60 \* 1000/);
  assert.match(exam, /deadline: Date\.now\(\) \+ DURATION_MS/);
  assert.match(exam, /localStorage\.setItem\(STORAGE_KEY/);
  assert.match(exam, /function restore\(\)/);
  assert.match(exam, /saved\.deadline <= Date\.now\(\)/);
});

test('submission occurs on completion or timeout; explanations are rendered after submission', () => {
  assert.match(exam, /if \(allAnswered\) finish\(false\)/);
  assert.match(exam, /if \(left <= 0\) finish\(true\)/);
  assert.match(exam, /function renderResult\(/);
  assert.match(exam, /np-exam-explanation/);
});

test('exam branch stays separate from normal quiz renderer and timer', () => {
  const start = core.indexOf('function startQuiz()');
  const examBranch = core.indexOf('if (npExamModeSelected)', start);
  const normalBranch = core.indexOf('let reqCount =', examBranch);
  assert.ok(start >= 0 && examBranch > start && normalBranch > examBranch);
  const branch = core.slice(examBranch, normalBranch);
  assert.doesNotMatch(branch, /renderQuestion\(|startQuizTimer\(/);
});

test('exam toggle hides normal per-question timer and question count controls', () => {
  assert.match(core, /normal-time-limit-setting/);
  assert.match(core, /countSetting\.classList\.toggle\('hidden', accepted/);
  assert.match(html, /id="normal-time-limit-setting"/);
  assert.match(html, /id="exam-mode-setting"/);
  assert.match(html, /50問固定・全体30分/);
  assert.ok(html.indexOf('id="exam-mode-setting"') < html.indexOf('id="normal-time-limit-setting"'));
  assert.match(html, /data-time-option="10"/);
  assert.match(html, /data-time-option="20"/);
  assert.match(html, /data-time-option="30"/);
  assert.match(html, /data-count-option="5"/);
  assert.match(html, /data-count-option="30"/);
  assert.match(core, /function selectPracticeTime/);
  assert.match(core, /function selectPracticeCount/);
  assert.ok(html.indexOf('exam-mode.js') < html.indexOf('app-core.js?v=20261214-exam-mode-4'));
});


test('exam mode toggle remains visible without 50 eligible questions and rejects ON with OFF reset', () => {
  assert.match(core, /section\.classList\.remove\('hidden'\)/);
  assert.match(core, /eligibleCount < 50/);
  assert.match(core, /本番モードに非対応です/);
  assert.match(core, /toggle\.checked = false/);
});
test('exam mode screen supports the light theme', () => {
  assert.match(fs.readFileSync('assets/css/exam-mode.css', 'utf8'), /html\.np-light-theme \.np-exam-screen/);
  assert.match(fs.readFileSync('assets/css/exam-mode.css', 'utf8'), /html\.np-light-theme \.np-exam-option/);
});


test('exam mode uses a fixed-height question area and provides interrupt and finish controls', () => {
  const examJs = fs.readFileSync('assets/js/exam-mode.js', 'utf8');
  const examCss = fs.readFileSync('assets/css/exam-mode.css', 'utf8');
  assert.match(examJs, /np-exam-abort', '中断'/);
  assert.match(examJs, /終了する/);
  assert.match(examJs, /localStorage\.removeItem\(STORAGE_KEY\)/);
  assert.match(examCss, /height:180px/);
  assert.match(examCss, /overflow-y:auto/);
});


test('exam mode toggle is visible from initial markup and has distinct ON/OFF track colors', () => {
  assert.match(html, /<section id="exam-mode-setting">/);
  assert.doesNotMatch(html, /<section id="exam-mode-setting" class="hidden">/);
  assert.match(html, /np-exam-mode-switch/);
  const css = fs.readFileSync('assets/css/exam-mode.css', 'utf8');
  assert.match(css, /#exam-mode-setting \{ display:block !important; \}/);
  assert.match(css, /input:checked \+ span \{ background:#16a34a; \}/);
  assert.match(css, /input \+ span \{[\s\S]*background:#64748b/);
});


test('exam result renders all 50 questions as compact, initially closed independent accordions', () => {
  assert.match(exam, /const resultList = \$\('div', 'np-exam-result-list'\)/);
  assert.match(exam, /\$\('details', 'np-exam-result-item'\)/);
  assert.match(exam, /\$\('summary', 'np-exam-result-summary'\)/);
  assert.match(exam, /result\.rows\.forEach\(row =>/);
  assert.match(exam, /np-exam-result-question/);
  assert.match(exam, /np-exam-result-answer/);
  assert.match(exam, /np-exam-explanation/);
  assert.doesNotMatch(exam, /section\.open\s*=\s*true/);
  const resultCss = fs.readFileSync('assets/css/exam-mode.css', 'utf8');
  assert.match(resultCss, /\.np-exam-result-list[\s\S]*display:grid/);
  assert.match(resultCss, /\.np-exam-result-item\[open\]/);
  assert.match(resultCss, /html\.np-light-theme \.np-exam-result-item/);
});
