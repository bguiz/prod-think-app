const test = require("node:test");
const assert = require("node:assert");
const { el, install, load, memoryStorage } = require("./fake-dom");

function buildQuiz(correct, nOpts = 3) {
  const opts = Array.from({ length: nOpts }, () => el());
  const fb = el({ dataset: { right: "Because.", wrong: "Think again." } });
  const quiz = el({ dataset: { correct: String(correct) } });
  quiz._children[".opt"] = opts;
  quiz._children[".fb"] = fb;
  return { quiz, opts, fb };
}

function run(quizzes, score) {
  const doc = el();
  doc._children[".quiz"] = quizzes.map((q) => q.quiz);
  doc.getElementById = (id) => (id === "score" ? score : null);
  install(doc, memoryStorage());
  load("../assets/quiz.js");
}

test("shows the initial score", () => {
  const score = el();
  run([buildQuiz(0), buildQuiz(1)], score);
  assert.strictEqual(score.textContent, "Score: 0 / 2");
});

test("correct answer is marked right and counted", () => {
  const score = el();
  const q = buildQuiz(1);
  run([q], score);
  q.opts[1].dispatch("click");
  assert.ok(q.opts[1].classList.has("right"));
  assert.strictEqual(q.fb.textContent, "Correct. Because.");
  assert.strictEqual(score.textContent, "Score: 1 / 1 (finished)");
  assert.ok(q.opts.every((b) => b.disabled));
});

test("wrong answer marks the pick wrong and reveals the right one", () => {
  const score = el();
  const q = buildQuiz(2);
  run([q], score);
  q.opts[0].dispatch("click");
  assert.ok(q.opts[0].classList.has("wrong"));
  assert.ok(q.opts[2].classList.has("right"));
  assert.strictEqual(q.fb.textContent, "Not quite. Think again.");
  assert.strictEqual(score.textContent, "Score: 0 / 1 (finished)");
});

test("score is not finished until every quiz is answered", () => {
  const score = el();
  const a = buildQuiz(0), b = buildQuiz(0);
  run([a, b], score);
  a.opts[0].dispatch("click");
  assert.strictEqual(score.textContent, "Score: 1 / 2");
  b.opts[1].dispatch("click");
  assert.strictEqual(score.textContent, "Score: 1 / 2 (finished)");
});

test("works without a score element", () => {
  const q = buildQuiz(0);
  run([q], null);
  q.opts[0].dispatch("click");
  assert.ok(q.opts[0].classList.has("right"));
});
