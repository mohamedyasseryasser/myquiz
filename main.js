"use strict";

// Quiz data intentionally lives in this JavaScript array instead of an external file.
const questions = [
  {
    title: "Choose the correct verb: She ___ to school every day.",
    answer_1: "go",
    answer_2: "goes",
    answer_3: "going",
    answer_4: "gone",
    right_answer: "goes",
  },
  {
    title: "What is the opposite of the word 'difficult'?",
    answer_1: "Easy",
    answer_2: "Heavy",
    answer_3: "Strong",
    answer_4: "Late",
    right_answer: "Easy",
  },
  {
    title: "Choose the correct sentence.",
    answer_1: "He don't like coffee.",
    answer_2: "He doesn't likes coffee.",
    answer_3: "He doesn't like coffee.",
    answer_4: "He not like coffee.",
    right_answer: "He doesn't like coffee.",
  },
  {
    title: "What is the past tense of the verb 'write'?",
    answer_1: "Writed",
    answer_2: "Written",
    answer_3: "Wrote",
    answer_4: "Writing",
    right_answer: "Wrote",
  },
  {
    title: "Complete the sentence: I have lived here ___ 2018.",
    answer_1: "for",
    answer_2: "since",
    answer_3: "during",
    answer_4: "at",
    right_answer: "since",
  },
  {
    title: "Which word is a synonym for 'begin'?",
    answer_1: "Finish",
    answer_2: "Start",
    answer_3: "Stop",
    answer_4: "Close",
    right_answer: "Start",
  },
  {
    title: "Choose the correct article: She is ___ honest person.",
    answer_1: "a",
    answer_2: "an",
    answer_3: "the",
    answer_4: "no article",
    right_answer: "an",
  },
  {
    title: "What is the comparative form of 'good'?",
    answer_1: "Gooder",
    answer_2: "More good",
    answer_3: "Better",
    answer_4: "Best",
    right_answer: "Better",
  },
  {
    title: "Complete the sentence: They ___ watching a movie now.",
    answer_1: "is",
    answer_2: "are",
    answer_3: "am",
    answer_4: "be",
    right_answer: "are",
  },
  {
    title: "Which word is spelled correctly?",
    answer_1: "Beautifull",
    answer_2: "Beutiful",
    answer_3: "Beautiful",
    answer_4: "Beautifule",
    right_answer: "Beautiful",
  },
];

const EXAM_DURATION = 10 * 60;
const elements = {
  count: document.querySelector(".countnumber"),
  question: document.querySelector(".quiz-area"),
  answers: document.querySelector(".answers-area"),
  previous: document.querySelector(".previous-button"),
  next: document.querySelector(".next-button"),
  finish: document.querySelector(".finish-button"),
  bullets: document.querySelector(".spans"),
  countdown: document.querySelector(".countdown"),
  results: document.querySelector(".results"),
  content: document.querySelector(".quiz-content"),
  footer: document.querySelector(".quiz-footer"),
};

const state = {
  currentQuestion: 0,
  selectedAnswers: Array(questions.length).fill(null),
  remainingSeconds: EXAM_DURATION,
  timerId: null,
};

function cleanText(value) {
  return String(value).replace(/<[^>]*>/g, "").trim();
}

function getAnswerOptions(question) {
  return [1, 2, 3, 4].map((number) => question[`answer_${number}`]);
}

function createProgressBullets() {
  const fragment = document.createDocumentFragment();

  questions.forEach((_, index) => {
    const bullet = document.createElement("button");
    bullet.type = "button";
    bullet.className = "progress-bullet";
    bullet.setAttribute("aria-label", `Go to question ${index + 1}`);
    bullet.addEventListener("click", () => navigateToQuestion(index));
    fragment.appendChild(bullet);
  });

  elements.bullets.replaceChildren(fragment);
}

function updateProgress() {
  [...elements.bullets.children].forEach((bullet, index) => {
    const isActive = index === state.currentQuestion;
    bullet.classList.toggle("active", isActive);
    bullet.classList.toggle("completed", state.selectedAnswers[index] !== null);
    bullet.setAttribute("aria-current", isActive ? "step" : "false");
  });
}

function saveCurrentAnswer() {
  const selectedAnswer = elements.answers.querySelector('input[name="answer"]:checked');
  state.selectedAnswers[state.currentQuestion] = selectedAnswer?.value ?? null;
  updateProgress();
}

function renderQuestion() {
  const question = questions[state.currentQuestion];
  const selectedAnswer = state.selectedAnswers[state.currentQuestion];
  const fragment = document.createDocumentFragment();

  const questionHeading = document.createElement("h2");
  questionHeading.textContent = cleanText(question.title);
  elements.question.replaceChildren(questionHeading);

  getAnswerOptions(question).forEach((answer, index) => {
    const answerId = `answer-${state.currentQuestion}-${index}`;
    const displayAnswer = cleanText(answer);
    const answerWrapper = document.createElement("div");
    const input = document.createElement("input");
    const label = document.createElement("label");

    answerWrapper.className = "answer";
    input.id = answerId;
    input.type = "radio";
    input.name = "answer";
    input.value = displayAnswer;
    input.checked = selectedAnswer === displayAnswer || (selectedAnswer === null && index === 0);
    label.htmlFor = answerId;
    label.textContent = displayAnswer;

    answerWrapper.append(input, label);
    fragment.appendChild(answerWrapper);
  });

  elements.answers.replaceChildren(fragment);
  updateNavigationButtons();
  updateProgress();
}

function navigateToQuestion(index) {
  if (index < 0 || index >= questions.length) return;
  saveCurrentAnswer();
  state.currentQuestion = index;
  renderQuestion();
}

function updateNavigationButtons() {
  if (!elements.previous || !elements.next) return;

  elements.previous.disabled = state.currentQuestion === 0;
  elements.next.disabled = state.currentQuestion === questions.length - 1;
}

function finishExam() {
  saveCurrentAnswer();
  stopExamTimer();
  showResults();
}

function startExamTimer() {
  stopExamTimer();
  updateCountdown();

  state.timerId = window.setInterval(() => {
    state.remainingSeconds -= 1;
    updateCountdown();

    if (state.remainingSeconds <= 0) {
      finishExam();
    }
  }, 1000);
}

function stopExamTimer() {
  if (state.timerId !== null) {
    window.clearInterval(state.timerId);
    state.timerId = null;
  }
}

function updateCountdown() {
  const minutes = Math.floor(state.remainingSeconds / 60);
  const seconds = state.remainingSeconds % 60;
  elements.countdown.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  elements.countdown.classList.toggle("warning", state.remainingSeconds <= 60);
}

function getResultMessage() {
  const totalQuestions = questions.length;
  const rightAnswers = state.selectedAnswers.filter(
    (answer, index) => answer === cleanText(questions[index].right_answer),
  ).length;

  if (rightAnswers === totalQuestions) {
    return { className: "perfect", message: "Perfect, All Answers Is Good" };
  }

  if (rightAnswers > totalQuestions / 2) {
    return { className: "good", message: `Good, ${rightAnswers} From ${totalQuestions}` };
  }

  return { className: "bad", message: `Bad, ${rightAnswers} From ${totalQuestions}` };
}

function showResults() {
  const result = getResultMessage();
  elements.content.hidden = true;
  elements.footer.hidden = true;
  elements.results.hidden = false;
  elements.results.innerHTML = `<span class="${result.className}">${result.message}</span>`;
}

function initializeQuiz() {
  if (questions.length === 0) {
    elements.content.hidden = true;
    elements.footer.hidden = true;
    elements.results.hidden = false;
    elements.results.textContent = "There are no questions available.";
    return;
  }

  elements.count.textContent = questions.length;
  createProgressBullets();
  elements.previous?.addEventListener("click", () => navigateToQuestion(state.currentQuestion - 1));
  elements.next?.addEventListener("click", () => navigateToQuestion(state.currentQuestion + 1));
  elements.finish?.addEventListener("click", finishExam);
  elements.answers?.addEventListener("change", saveCurrentAnswer);
  renderQuestion();
  startExamTimer();
}

initializeQuiz();
