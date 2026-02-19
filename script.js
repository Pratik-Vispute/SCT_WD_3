

let questionCount = 10;

function setCount(count) {
  questionCount = count;

  document.querySelectorAll(".count-btns button")
    .forEach(btn => btn.classList.remove("active"));

  event.target.classList.add("active");
}



const sounds = {
  correct: new Audio("sound/right.mp3"),
  wrong: new Audio("sound/wrong.mp3"),
  timeout: new Audio("sound/timeout.mp3"),
  click: new Audio("sound/click.mp3")
};



let questions = [];
let index = 0;
let score = 0;
let timer;
let time = 15;

const qEl = document.getElementById("question");
const oEl = document.getElementById("options");
const scoreEl = document.getElementById("score");
const timeEl = document.getElementById("time");
const nextBtn = document.getElementById("nextBtn");
const progressBar = document.getElementById("progressBar");
const highScoreEl = document.getElementById("highScore");

const highScore = localStorage.getItem("quizHighScore") || 0;
highScoreEl.textContent = highScore;

/* 🌙 THEME */
document.getElementById("themeToggle").onclick = () => {
  document.body.classList.toggle("light");
};

/* 🎯 START QUIZ */
function startQuiz(categoryId) {
  document.getElementById("categoryScreen").classList.add("hidden");
  document.getElementById("quizScreen").classList.remove("hidden");
  fetchQuestions(categoryId);
}

/* 🌍 FETCH QUESTIONS */
async function fetchQuestions(categoryId) {
  const url = `https://opentdb.com/api.php?amount=${questionCount}&category=${categoryId}&difficulty=easy&type=multiple`;
  const res = await fetch(url);
  const data = await res.json();

  questions = data.results.map(q => ({
    question: decode(q.question),
    options: shuffle([...q.incorrect_answers, q.correct_answer].map(decode)),
    answer: decode(q.correct_answer)
  }));

  loadQuestion();
}

/* LOAD QUESTION */
function loadQuestion() {
  resetTimer();
  nextBtn.style.display = "none";

  const q = questions[index];
  qEl.textContent = q.question;
  oEl.innerHTML = "";

  q.options.forEach(opt => {
    const btn = document.createElement("button");
    btn.textContent = opt;
    btn.onclick = () => checkAnswer(btn, opt);
    oEl.appendChild(btn);
  });

  progressBar.style.width = ((index + 1) / questions.length) * 100 + "%";
  startTimer();
}

/* CHECK ANSWER */
function checkAnswer(btn, selected) {
  clearInterval(timer);
  [...oEl.children].forEach(b => b.disabled = true);

  if (selected === questions[index].answer) {
    btn.classList.add("correct");
    sounds.correct.play();
    score += 10;
  } else {
    btn.classList.add("wrong");
    sounds.wrong.play();

    [...oEl.children].forEach(b => {
      if (b.textContent === questions[index].answer) {
        b.classList.add("correct");
      }
    });
  }

  scoreEl.textContent = score;
  nextBtn.style.display = "block";
}


/* NEXT */
nextBtn.onclick = () => {
  index++;
  index < questions.length ? loadQuestion() : showResult();
};

/* TIMER */
function startTimer() {
  time = 15;
  timeEl.textContent = time;
  timer = setInterval(() => {
    time--;
    timeEl.textContent = time;
    if (time === 0) {
      clearInterval(timer);
      nextBtn.style.display = "block";
    }
  }, 1000);
}

function resetTimer() {
  clearInterval(timer);
}

/* RESULT */
function showResult() {
  document.getElementById("quizScreen").classList.add("hidden");
  document.getElementById("resultScreen").classList.remove("hidden");
  document.getElementById("finalScore").textContent = score;

  if (score > highScore) {
    localStorage.setItem("quizHighScore", score);
  }
}

/* UTILS */
function shuffle(arr) {
  return arr.sort(() => Math.random() - 0.5);
}

function decode(str) {
  const txt = document.createElement("textarea");
  txt.innerHTML = str;
  return txt.value;
}
