const MAX_QUESTIONS = 100;
const WIN_SCORE = MAX_QUESTIONS / 100 * 5;
const CORRECT_DELAY_MS = 500;
const WRONG_DELAY_MS = 3000;
const MAX_MATH_QUESTIONS = 50;
const MATH_WIN_SCORE = MAX_MATH_QUESTIONS / 100 * 5;
const MAX_MULTIPLICATION_QUESTIONS = 50;
const MULTIPLICATION_WIN_SCORE = MAX_MULTIPLICATION_QUESTIONS / 100 * 5;

const allEntries = Object.entries(images);
if (allEntries.length < 4) {
    throw new Error("At least 4 words are required for this quiz.");
}

const quizImage = document.getElementById("quiz-image");
const wordSentence = document.getElementById("word-sentence");
const optionsContainer = document.getElementById("options");
const feedback = document.getElementById("feedback");
const scoreLabel = document.getElementById("score");
const restartBtn = document.getElementById("restart-btn");
const wordScoresContainer = document.getElementById("word-scores");
const appTitle = document.getElementById("app-title");
const mathToggleBtn = document.getElementById("math-toggle-btn");
const wordsSection = document.getElementById("words-section");
const mathSection = document.getElementById("math-section");
const multiplicationSection = document.getElementById("multiplication-section");
const mathProblem = document.getElementById("math-problem");
const mathOptionsContainer = document.getElementById("math-options");
const multiplicationNavBtn = document.getElementById("multiplication-nav-btn");
const multiplicationBackBtn = document.getElementById("multiplication-back-btn");
const multiplicationTables = document.getElementById("multiplication-tables");
const multiplicationProblem = document.getElementById("multiplication-problem");
const multiplicationAnswerInput = document.getElementById("multiplication-answer-input");
const multiplicationFeedback = document.getElementById("multiplication-feedback");
const multiplicationCheckBtn = document.getElementById("multiplication-check-btn");
const wrongLogSection = document.getElementById("wrong-log-section");
const wrongLogContainer = document.getElementById("wrong-log-list");
const wrongLogBtn = document.getElementById("wrong-log-btn");
const resultOverlay = document.getElementById("result-overlay");
const resultCloseBtn = document.getElementById("result-close-btn");
const resultMessage = document.getElementById("result-message");
const resultImage = document.getElementById("result-image");
const questionCountInput = document.getElementById("question-count-input");

let currentMode = "words";
let wordQuestionCount = MAX_QUESTIONS;
let mathQuestionCount = MAX_MATH_QUESTIONS;
let multiplicationQuestionCount = MAX_MULTIPLICATION_QUESTIONS;
const WORD_WIN_RATIO = WIN_SCORE / MAX_QUESTIONS;
const MATH_WIN_RATIO = MATH_WIN_SCORE / MAX_MATH_QUESTIONS;
const MULTIPLICATION_WIN_RATIO = MULTIPLICATION_WIN_SCORE / MAX_MULTIPLICATION_QUESTIONS;

function toValidQuestionCount(value, fallback) {
    const parsed = Number.parseInt(String(value), 10);
    if (!Number.isFinite(parsed) || parsed < 1) {
        return fallback;
    }

    return parsed;
}

function getCurrentModeQuestionCount() {
    if (currentMode === "multiplication") {
        return multiplicationQuestionCount;
    }

    return currentMode === "math" ? mathQuestionCount : wordQuestionCount;
}

function getWinScoreForMode(mode, questionCount) {
    const ratio = mode === "math"
        ? MATH_WIN_RATIO
        : mode === "multiplication"
            ? MULTIPLICATION_WIN_RATIO
            : WORD_WIN_RATIO;
    return questionCount * ratio;
}

function syncQuestionCountInput() {
    if (!questionCountInput) {
        return;
    }

    questionCountInput.value = String(getCurrentModeQuestionCount());
}

function applyQuestionCountForCurrentMode(nextQuestionCount) {
    const nextWinScore = getWinScoreForMode(currentMode, nextQuestionCount);

    if (currentMode === "multiplication") {
        multiplicationQuestionCount = nextQuestionCount;
        multiplicationQuiz.configure({
            maxQuestions: nextQuestionCount,
            winScore: nextWinScore
        });
        multiplicationQuiz.restart();
        return;
    }

    if (currentMode === "math") {
        mathQuestionCount = nextQuestionCount;
        mathQuiz.configure({
            maxQuestions: nextQuestionCount,
            winScore: nextWinScore
        });
        mathQuiz.restart();
        return;
    }

    wordQuestionCount = nextQuestionCount;
    wordQuiz.configure({
        maxQuestions: nextQuestionCount,
        winScore: nextWinScore
    });
    wordQuiz.restart();
}

function hideResultImage() {
    if (!resultImage || !resultOverlay || !resultMessage) {
        return;
    }

    resultOverlay.hidden = true;
    resultImage.removeAttribute("src");
    resultMessage.textContent = "";
}

function pickRandomImageUrl(imageMap) {
    if (!imageMap) {
        return "";
    }

    const urls = Object.values(imageMap).filter((url) => typeof url === "string" && url.length > 0);
    if (urls.length === 0) {
        return "";
    }

    const index = Math.floor(Math.random() * urls.length);
    return urls[index];
}

function showResultImage(didWin) {
    if (!resultImage || !resultOverlay || !resultMessage) {
        return;
    }

    const selectedImageUrl = didWin
        ? pickRandomImageUrl(winImageUrl)
        : pickRandomImageUrl(loseImageUrl);

    if (!selectedImageUrl) {
        hideResultImage();
        return;
    }

    resultMessage.textContent = didWin
        ? "כָּל הַכָּבוֹד, נִצַּחַתְּ !!!"
        : "לֹא נוֹרָא, פַּעַם הַבָּאָה תַּצְלִיחִי !";
    resultImage.src = selectedImageUrl;
    resultOverlay.hidden = false;
}

function hideWrongLogUI() {
    wrongLogBtn.hidden = true;
    wrongLogSection.hidden = true;
}

function handleGameEnd(endState) {
    if (!endState) {
        hideWrongLogUI();
        hideResultImage();
        return;
    }

    const shouldShowButton = !endState.didWin && endState.wrongCount > 0;
    wrongLogBtn.hidden = !shouldShowButton;
    wrongLogSection.hidden = true;
    showResultImage(endState.didWin);
}

const wordQuiz = window.createWordQuizModule({
    allEntries,
    sentenceTemplates,
    maxQuestions: MAX_QUESTIONS,
    winScore: WIN_SCORE,
    correctDelayMs: CORRECT_DELAY_MS,
    wrongDelayMs: WRONG_DELAY_MS,
    quizImage,
    wordSentence,
    optionsContainer,
    feedback,
    wordScoresContainer,
    wrongLogContainer,
    onGameEnd: handleGameEnd,
    onStatsChange: (stats) => {
        if (currentMode !== "words") {
            return;
        }

        scoreLabel.textContent = `נִיקּוּד: ${stats.score} | נוֹתְרוּ שְׁאֵלוֹת: ${stats.remaining}`;
    }
});

const mathQuiz = window.createMathQuizModule({
    maxQuestions: MAX_MATH_QUESTIONS,
    winScore: MATH_WIN_SCORE,
    correctDelayMs: CORRECT_DELAY_MS,
    wrongDelayMs: WRONG_DELAY_MS,
    feedback,
    mathProblem,
    mathOptionsContainer,
    wrongLogContainer,
    onGameEnd: handleGameEnd,
    onStatsChange: (stats) => {
        if (currentMode !== "math") {
            return;
        }

        scoreLabel.textContent = `נִיקּוּד: ${stats.score} | נוֹתְרוּ תַּרְגִּילִים: ${stats.remaining}`;
    }
});

const multiplicationQuiz = window.createMultiplicationQuizModule({
    tablesContainer: multiplicationTables,
    problemElement: multiplicationProblem,
    answerInput: multiplicationAnswerInput,
    feedbackElement: multiplicationFeedback,
    checkButton: multiplicationCheckBtn,
    maxQuestions: MAX_MULTIPLICATION_QUESTIONS,
    winScore: MULTIPLICATION_WIN_SCORE,
    correctDelayMs: CORRECT_DELAY_MS,
    wrongDelayMs: WRONG_DELAY_MS,
    onGameEnd: handleGameEnd,
    onStatsChange: (stats) => {
        if (currentMode !== "multiplication") {
            return;
        }

        scoreLabel.textContent = `נִיקּוּד: ${stats.score} | נוֹתְרוּ תַּרְגִּילִים: ${stats.remaining}`;
    }
});

function setQuestionControlsVisibility(isVisible) {
    scoreLabel.hidden = !isVisible;
    questionCountInput.parentElement.hidden = !isVisible;
}

function setMode(mode) {
    currentMode = mode;
    feedback.textContent = "";
    hideWrongLogUI();
    hideResultImage();
    syncQuestionCountInput();

    if (mode === "math") {
        appTitle.textContent = "תַּרְגּוּל חֶשְׁבּוֹן";
        scoreLabel.hidden = false;
        mathToggleBtn.textContent = "מילים";
        mathToggleBtn.classList.add("active");
        mathToggleBtn.hidden = false;
        multiplicationNavBtn.hidden = false;
        wordsSection.hidden = true;
        mathSection.hidden = false;
        multiplicationSection.hidden = true;
        setQuestionControlsVisibility(true);
        wordQuiz.deactivate();
        mathQuiz.activate();
        multiplicationQuiz.deactivate();
        return;
    }

    if (mode === "multiplication") {
        appTitle.textContent = "לִמּוּד לוּחַ הַכֶּפֶל";
        scoreLabel.hidden = false;
        mathToggleBtn.hidden = true;
        multiplicationNavBtn.hidden = true;
        wordsSection.hidden = true;
        mathSection.hidden = true;
        multiplicationSection.hidden = false;
        setQuestionControlsVisibility(true);
        wordQuiz.deactivate();
        mathQuiz.deactivate();
        multiplicationQuiz.activate();
        return;
    }

    appTitle.textContent = "הַתְאֵם מִלָּה לַתְּמוּנָה";
    scoreLabel.hidden = false;
    mathToggleBtn.textContent = "חשבון";
    mathToggleBtn.classList.remove("active");
    mathToggleBtn.hidden = false;
    multiplicationNavBtn.hidden = true;
    wordsSection.hidden = false;
    mathSection.hidden = true;
    multiplicationSection.hidden = true;
    setQuestionControlsVisibility(true);
    mathQuiz.deactivate();
    multiplicationQuiz.deactivate();
    wordQuiz.activate();
}

function restartCurrentMode() {
    const activeQuiz = currentMode === "math"
        ? mathQuiz
        : currentMode === "multiplication"
            ? multiplicationQuiz
            : wordQuiz;
    const { totalQuestions } = activeQuiz.getStats();
    const shouldConfirmRestart = totalQuestions > 0;

    if (shouldConfirmRestart) {
        const confirmed = window.confirm("לְהַתְחִיל מֵחָדָשׁ? כָּל הַהִתְקַדְּמוּת הַנּוֹכְחִית תִּמָּחֵק.");
        if (!confirmed) {
            return;
        }
    }

    if (currentMode === "math") {
        mathQuiz.restart();
        return;
    }

    if (currentMode === "multiplication") {
        multiplicationQuiz.restart();
        return;
    }

    wordQuiz.restart();
}

restartBtn.addEventListener("click", restartCurrentMode);
resultCloseBtn.addEventListener("click", hideResultImage);
questionCountInput.addEventListener("change", () => {
    const fallback = getCurrentModeQuestionCount();
    const nextQuestionCount = toValidQuestionCount(questionCountInput.value, fallback);
    questionCountInput.value = String(nextQuestionCount);
    applyQuestionCountForCurrentMode(nextQuestionCount);
});
wrongLogBtn.addEventListener("click", () => {
    wrongLogSection.hidden = false;
});
if (multiplicationNavBtn) {
    multiplicationNavBtn.addEventListener("click", () => {
        setMode("multiplication");
    });
}
if (multiplicationBackBtn) {
    multiplicationBackBtn.addEventListener("click", () => {
        setMode("math");
    });
}
mathToggleBtn.addEventListener("click", () => {
    const nextMode = currentMode === "words" ? "math" : "words";
    setMode(nextMode);
});

setMode("words");
