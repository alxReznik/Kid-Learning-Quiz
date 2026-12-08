function createMultiplicationQuizModule(config) {
    const {
        tablesContainer,
        problemElement,
        answerInput,
        feedbackElement,
        checkButton,
        maxQuestions,
        winScore,
        correctDelayMs,
        wrongDelayMs,
        onStatsChange,
        onGameEnd,
        availableTables = [2, 3, 4, 5, 6, 7, 8, 9, 10]
    } = config;

    let currentMaxQuestions = maxQuestions;
    let currentWinScore = winScore;

    let active = false;
    let selectedTables = [2];
    let currentQuestion = null;
    let score = 0;
    let totalQuestions = 0;
    let gameEnded = false;
    let advanceTimeoutId = null;

    function notifyStatsChange() {
        onStatsChange({
            score,
            remaining: currentMaxQuestions - totalQuestions,
            totalQuestions,
            maxQuestions: currentMaxQuestions
        });
    }

    function clearAdvanceTimeout() {
        if (advanceTimeoutId !== null) {
            clearTimeout(advanceTimeoutId);
            advanceTimeoutId = null;
        }
    }

    function scheduleNextQuestion(delayMs) {
        clearAdvanceTimeout();
        advanceTimeoutId = setTimeout(() => {
            advanceTimeoutId = null;
            createNextQuestion();
        }, delayMs);
    }

    function getSelectedTablesFromUI() {
        const selected = [...tablesContainer.querySelectorAll("input[type='checkbox']:checked")]
            .map((checkbox) => Number(checkbox.value))
            .filter((value) => Number.isFinite(value) && value >= 2);

        return selected;
    }

    function renderTableOptions() {
        tablesContainer.innerHTML = "";

        availableTables.forEach((table) => {
            const label = document.createElement("label");
            label.className = "multiplication-table-item";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.value = String(table);
            checkbox.checked = table === 2;

            checkbox.addEventListener("change", () => {
                clearAdvanceTimeout();
                selectedTables = getSelectedTablesFromUI();
                if (selectedTables.length === 0) {
                    currentQuestion = null;
                    problemElement.textContent = "בחרו לפחות טבלה אחת";
                    feedbackElement.textContent = "";
                    return;
                }

                if (gameEnded) {
                    return;
                }

                createNextQuestion();
            });

            const text = document.createElement("span");
            text.textContent = `x${table}`;

            label.appendChild(checkbox);
            label.appendChild(text);
            tablesContainer.appendChild(label);
        });
    }

    function buildQuestion() {
        if (selectedTables.length === 0) {
            return null;
        }

        const table = selectedTables[Math.floor(Math.random() * selectedTables.length)];
        const multiplier = Math.floor(Math.random() * 9) + 2;

        return {
            text: `${table} × ${multiplier} = ?`,
            answer: table * multiplier
        };
    }

    function createNextQuestion() {
        if (!active || gameEnded) {
            return;
        }

        if (selectedTables.length === 0) {
            currentQuestion = null;
            problemElement.textContent = "בחרו לפחות טבלה אחת";
            return;
        }

        currentQuestion = buildQuestion();
        problemElement.textContent = currentQuestion.text;
        feedbackElement.textContent = "";
        answerInput.value = "";
        answerInput.focus();
    }

    function endGame() {
        gameEnded = true;
        clearAdvanceTimeout();
        currentQuestion = null;

        if (score >= currentWinScore) {
            feedbackElement.textContent = `כל הכבוד! ${score} נכונות מתוך ${currentMaxQuestions}.`;
        } else {
            feedbackElement.textContent = `סיום תרגול: ${score} נכונות מתוך ${currentMaxQuestions}.`;
        }

        if (onGameEnd) {
            onGameEnd({
                didWin: score >= currentWinScore,
                score,
                maxQuestions: currentMaxQuestions,
                wrongCount: 0
            });
        }
    }

    function checkAnswer() {
        if (!active || !currentQuestion || gameEnded) {
            return;
        }

        const userAnswer = Number.parseInt(answerInput.value, 10);
        if (!Number.isFinite(userAnswer)) {
            feedbackElement.textContent = "כתבו מספר לפני בדיקה.";
            return;
        }

        totalQuestions += 1;

        if (userAnswer === currentQuestion.answer) {
            score += 1;
            feedbackElement.textContent = "נכון!";
            notifyStatsChange();
            if (totalQuestions >= currentMaxQuestions) {
                endGame();
                return;
            }

            scheduleNextQuestion(correctDelayMs);
        } else {
            feedbackElement.textContent = `לא נכון. התשובה היא ${currentQuestion.answer}`;
            notifyStatsChange();
            if (totalQuestions >= currentMaxQuestions) {
                endGame();
                return;
            }

            scheduleNextQuestion(wrongDelayMs);
        }
    }

    function activate() {
        active = true;
        notifyStatsChange();
        selectedTables = getSelectedTablesFromUI();

        if (selectedTables.length === 0) {
            problemElement.textContent = "בחרו לפחות טבלה אחת";
            feedbackElement.textContent = "";
            return;
        }

        if (!currentQuestion && !gameEnded) {
            createNextQuestion();
        }
    }

    function deactivate() {
        active = false;
        clearAdvanceTimeout();
    }

    function restart() {
        clearAdvanceTimeout();
        selectedTables = getSelectedTablesFromUI();
        score = 0;
        totalQuestions = 0;
        gameEnded = false;
        notifyStatsChange();
        feedbackElement.textContent = "";

        if (onGameEnd) {
            onGameEnd(null);
        }

        createNextQuestion();
    }

    checkButton.addEventListener("click", checkAnswer);
    answerInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            checkAnswer();
        }
    });

    renderTableOptions();
    notifyStatsChange();

    function getStats() {
        return {
            score,
            remaining: currentMaxQuestions - totalQuestions,
            totalQuestions,
            maxQuestions: currentMaxQuestions
        };
    }

    function configure(configUpdate) {
        if (!configUpdate) {
            return;
        }

        const { maxQuestions: nextMaxQuestions, winScore: nextWinScore } = configUpdate;

        if (typeof nextMaxQuestions === "number" && Number.isFinite(nextMaxQuestions) && nextMaxQuestions >= 1) {
            currentMaxQuestions = Math.floor(nextMaxQuestions);
        }

        if (typeof nextWinScore === "number" && Number.isFinite(nextWinScore) && nextWinScore >= 0) {
            currentWinScore = nextWinScore;
        }

        notifyStatsChange();
    }

    return {
        activate,
        deactivate,
        restart,
        getStats,
        configure
    };
}

window.createMultiplicationQuizModule = createMultiplicationQuizModule;
