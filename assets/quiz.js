/* Reusable quiz widget.
   Markup: <div class="quiz" data-correct="1">
             <p class="q">Question</p>
             <div class="opts"><button class="opt">A</button>...</div>
             <p class="fb" data-right="Why right" data-wrong="Why wrong"></p></div>
   data-correct is the zero-based index of the right option.
   Optional: <p class="score" id="score"></p> shows the running score. */
(function () {
  var quizzes = document.querySelectorAll(".quiz");
  var done = 0, right = 0;
  var score = document.getElementById("score");
  function update() { if (score) score.textContent = "Score: " + right + " / " + quizzes.length + (done === quizzes.length ? " (finished)" : ""); }
  quizzes.forEach(function (quiz) {
    var correct = Number(quiz.dataset.correct);
    var opts = quiz.querySelectorAll(".opt");
    var fb = quiz.querySelector(".fb");
    opts.forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        var ok = i === correct;
        opts.forEach(function (b) { b.disabled = true; });
        btn.classList.add(ok ? "right" : "wrong");
        if (!ok) opts[correct].classList.add("right");
        fb.textContent = (ok ? "Correct. " : "Not quite. ") + (ok ? fb.dataset.right : fb.dataset.wrong);
        done++; if (ok) right++; update();
      });
    });
  });
  update();
})();
