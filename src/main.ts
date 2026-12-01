import { host } from "./hosts";
import "./style.css";
import { questions } from "./questions";

import {
    playSound,
    stopSound,
    stopAllSounds,
    setAudioEnabled
} from "./audio";

import {
    createPlayer,
    resetPlayer,
    getCurrentQuestion,
    isChoiceCorrect,
    isOrderCorrect,
    recordAnswer,
    advanceQuestion,
    isGameComplete,
    getProgress
} from "./game";

import type {
    GameScreen,
    Question
} from "./types";

// ========================================
// НАСТРОЙКИ ИГРЫ
// ========================================

const QUESTION_TIME = 300;
const ADMIN_PIN = "2026";

type Screen = GameScreen | "waiting";

let currentScreen: Screen = "menu";
let answered = false;
let soundEnabled = true;
let isAdmin = false;

let timeLeft = QUESTION_TIME;
let timerInterval: number | undefined;
let deadline = 0;

let minuteWarning = false;
let secondsWarning = false;

// ========================================
// ДАННЫЕ ИГРОКА
// ========================================

const player = createPlayer();

// ========================================
// ЭКРАНЫ
// ========================================

const menuScreen =
    document.querySelector<HTMLElement>("#menu-screen")!;

const waitingScreen =
    document.querySelector<HTMLElement>("#waiting-screen")!;

const quizScreen =
    document.querySelector<HTMLElement>("#quiz-screen")!;

const victoryScreen =
    document.querySelector<HTMLElement>("#victory-screen")!;

const defeatScreen =
    document.querySelector<HTMLElement>("#defeat-screen")!;

// ========================================
// ЭЛЕМЕНТЫ HTML
// ========================================

const usernameInput =
    document.querySelector<HTMLInputElement>("#username")!;

const waitingMessage =
    document.querySelector<HTMLElement>("#waiting-message")!;

const startBtn =
    document.querySelector<HTMLButtonElement>("#start-btn")!;

const nextBtn =
    document.querySelector<HTMLButtonElement>("#next-btn")!;

const resetBtn =
    document.querySelector<HTMLButtonElement>("#reset-btn")!;

const restartBtn =
    document.querySelector<HTMLButtonElement>("#restart-btn")!;

const retryBtn =
    document.querySelector<HTMLButtonElement>("#retry-btn")!;

const soundBtn =
    document.querySelector<HTMLButtonElement>("#sound-btn")!;

const questionCounter =
    document.querySelector<HTMLElement>("#question-counter")!;

const scoreElement =
    document.querySelector<HTMLElement>("#score")!;

const mistakesElement =
    document.querySelector<HTMLElement>("#mistakes")!;

const progressFill =
    document.querySelector<HTMLElement>("#progress-fill")!;

const questionCategory =
    document.querySelector<HTMLElement>("#question-category")!;

const questionText =
    document.querySelector<HTMLElement>("#question-text")!;

const answersContainer =
    document.querySelector<HTMLElement>("#answers")!;

const feedback =
    document.querySelector<HTMLElement>("#feedback")!;

const victoryMessage =
    document.querySelector<HTMLElement>("#victory-message")!;

const finalScore =
    document.querySelector<HTMLElement>("#final-score")!;

const defeatMessage =
    document.querySelector<HTMLElement>("#defeat-message")!;

// ========================================
// ЭЛЕМЕНТЫ ТАЙМЕРА
// ========================================

const timerElement =
    document.querySelector<HTMLElement>("#timer")!;

const timerFill =
    document.querySelector<HTMLElement>("#timer-fill")!;

// ========================================
// ЭЛЕМЕНТЫ АДМИН-ПАНЕЛИ
// ========================================

const adminBtn =
    document.querySelector<HTMLButtonElement>("#admin-btn")!;

const adminPanel =
    document.querySelector<HTMLElement>("#admin-panel")!;

const adminStatus =
    document.querySelector<HTMLElement>("#admin-status")!;

const adminStartBtn =
    document.querySelector<HTMLButtonElement>("#admin-start-btn")!;

const adminStopBtn =
    document.querySelector<HTMLButtonElement>("#admin-stop-btn")!;

// ========================================
// ПЕРЕКЛЮЧЕНИЕ ЭКРАНОВ
// ========================================

function showScreen(screen: Screen): void {
    currentScreen = screen;

    menuScreen.hidden = screen !== "menu";
    waitingScreen.hidden = screen !== "waiting";
    quizScreen.hidden = screen !== "playing";
    victoryScreen.hidden = screen !== "victory";
    defeatScreen.hidden = screen !== "defeat";

    updateAdminPanel();
}

// ========================================
// ВХОД АДМИНИСТРАТОРА
// ========================================

function adminLogin(): void {

    if (isAdmin) {
        isAdmin = false;

        adminBtn.textContent = "👑 Админ";

        updateAdminPanel();
        return;
    }

    const pin = window.prompt(
        "Введите PIN-код администратора:"
    );

    if (pin === null) return;

    if (pin !== ADMIN_PIN) {
        window.alert("Неверный PIN-код!");
        return;
    }

    isAdmin = true;

    adminBtn.textContent = "🔓 Выйти";

    updateAdminPanel();
}

// ========================================
// ПАНЕЛЬ ВЕДУЩЕГО
// ========================================

function updateAdminPanel(): void {

    adminPanel.hidden = !isAdmin;

    adminStartBtn.disabled =
        !isAdmin || currentScreen !== "waiting";

    nextBtn.disabled =
        !isAdmin ||
        currentScreen !== "playing" ||
        !answered;

    adminStopBtn.disabled =
        !isAdmin || currentScreen !== "playing";

    nextBtn.textContent =
        player.currentLevel === questions.length - 1
            ? "Объявить победителя"
            : "Следующий вопрос →";

    if (currentScreen === "menu") {

        adminStatus.textContent =
            "Ожидание регистрации игрока.";

    } else if (currentScreen === "waiting") {

        adminStatus.textContent =
            `${player.username} готов к запуску задания ` +
            `№${player.currentLevel + 1}.`;

    } else if (currentScreen === "playing") {

        adminStatus.textContent = answered
            ? `${player.username} ответил правильно. ` +
              "Можно продолжать."
            : `${player.username} решает задание ` +
              `№${player.currentLevel + 1}.`;

    } else if (currentScreen === "victory") {

        adminStatus.textContent =
            `Победитель: ${player.username}!`;

    } else if (currentScreen === "defeat") {

        adminStatus.textContent =
            "Задание не завершено. Ожидание повторной попытки.";

    }
}

// ========================================
// РЕГИСТРАЦИЯ ИГРОКА
// ========================================


function registerPlayer(): void {

    if (currentScreen !== "menu") return;

    const username = usernameInput.value.trim();

    if (username === "") {

        usernameInput.focus();

        usernameInput.setCustomValidity(
            "Введите имя игрока!"
        );

        usernameInput.reportValidity();

        return;
    }

    stopTimer();
    stopAllSounds();
    resetPlayer(player, username);

    answered = false;

    waitingMessage.textContent =
        `${player.username}, вы зарегистрированы!`;

    showScreen("waiting");

    host.welcome(player.username);
}

// ========================================
// ЗАПУСК ИГРЫ ВЕДУЩИМ
// ========================================

function startGame(): void {

    if (!isAdmin) return;

    if (currentScreen !== "waiting") return;

    stopAllSounds();

    showScreen("playing");

    playSound("background");

    beginQuestion();
}


function beginQuestion(): void {

    loadQuestion();

    if (currentScreen !== "playing") return;

    const question = getCurrentQuestion(
    questions,
    player
    );

    if (!question) return;

    // Запускаем таймер на 5 минут

    startTimer();

    // Ведущий объявляет вопрос

    host.question(
        player.currentLevel + 1,
        question.title,
        question.text
    );
}

// ========================================
// ТАЙМЕР
// ========================================

function startTimer(): void {

    stopTimer();

    timeLeft = QUESTION_TIME;

    minuteWarning = false;
    secondsWarning = false;

    deadline =
        performance.now() + QUESTION_TIME * 1000;

    updateTimerDisplay();

    timerInterval = window.setInterval(
        timerTick,
        100
    );
}


function timerTick(): void {

    if (currentScreen !== "playing" || answered) {
        stopTimer();
        return;
    }

    timeLeft = Math.max(
        0,
        Math.ceil(
            (deadline - performance.now()) / 1000
        )
    );

    updateTimerDisplay();

    if (timeLeft === 0) {

        defeat(
            "Время вышло! Попробуйте решить задание ещё раз."
        );

        return;
    }

    if (timeLeft <= 15 && !secondsWarning) {

        secondsWarning = true;
        minuteWarning = true;

        host.fifteenSeconds();

    } else if (timeLeft <= 60 && !minuteWarning) {

        minuteWarning = true;

        host.oneMinute();
    }
}

function stopTimer(): void {

    if (timerInterval !== undefined) {

        window.clearInterval(timerInterval);

        timerInterval = undefined;
    }

    deadline = 0;
}

function updateTimerDisplay(): void {

    const minutes = Math.floor(timeLeft / 60);

    const seconds = timeLeft % 60;

    timerElement.textContent =
        `${String(minutes).padStart(2, "0")}:` +
        `${String(seconds).padStart(2, "0")}`;

    timerFill.style.width =
        `${(timeLeft / QUESTION_TIME) * 100}%`;

    timerElement.classList.toggle(
        "timer-warning",
        timeLeft <= 60
    );

    timerElement.classList.toggle(
        "timer-danger",
        timeLeft <= 15
    );

    timerFill.classList.toggle(
        "timer-fill-danger",
        timeLeft <= 60
    );
}

function canAnswer(): boolean {

    if (
        currentScreen !== "playing" ||
        answered ||
        deadline === 0
    ) {
        return false;
    }

    if (performance.now() >= deadline) {

        timerTick();

        return false;
    }

    return true;
}

// ========================================
// ЗАГРУЗКА ВОПРОСА
// ========================================

function loadQuestion(): void {

    const question = questions[player.currentLevel];

    if (!question) {
        victory();
        return;
    }

    answered = false;

    resetBtn.disabled = false;

    questionCategory.textContent = question.title;

    questionText.textContent = question.text;

    feedback.textContent = "";
    feedback.className = "";

    answersContainer.replaceChildren();

    if (question.kind === "order") {

        renderOrderPuzzle(question);

    } else {

        question.options.forEach((option, index) => {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "answer-btn";
            button.textContent = option;

            button.addEventListener("click", () => {
                checkAnswer(index, button);
            });

            answersContainer.appendChild(button);

        });

    }

    updateStats();
    updateAdminPanel();
}

// ========================================
// ОБЫЧНЫЕ ВОПРОСЫ
// ========================================

function checkAnswer(
    selectedAnswer: number,
    button: HTMLButtonElement
): void {

    if (!canAnswer()) return;

    const question = questions[player.currentLevel];

    if (!question || question.kind === "order") return;

    answersContainer
        .querySelectorAll(".answer-btn")
        .forEach(btn => {
            btn.classList.remove("wrong");
        });

    const isCorrect = isChoiceCorrect(
    question,
    selectedAnswer
);

    button.classList.add(
        isCorrect ? "correct" : "wrong"
    );

    finishAnswer(isCorrect);
}

// ========================================
// ИНТЕРАКТИВНЫЕ ГОЛОВОЛОМКИ
// ========================================

function renderOrderPuzzle(
    question: Extract<Question, { kind: "order" }>
): void {

    const selected: number[] = [];

    const puzzle = document.createElement("div");

    puzzle.className = "order-puzzle";

    answersContainer.appendChild(puzzle);

    function clearFeedback(): void {
        feedback.textContent = "";
        feedback.className = "";
    }

    function draw(): void {

        puzzle.replaceChildren();

        // Название последовательности

        const sequenceTitle =
            document.createElement("p");

        sequenceTitle.className = "puzzle-label";

        sequenceTitle.textContent =
            "Твоя последовательность";

        puzzle.appendChild(sequenceTitle);

        // Ячейки

        const slots = document.createElement("div");

        slots.className = "puzzle-slots";

        question.options.forEach((_, position) => {

            const slot = document.createElement("button");

            slot.type = "button";
            slot.className = "puzzle-slot";

            const cardIndex = selected[position];

            if (cardIndex !== undefined) {

                slot.textContent =
                    question.options[cardIndex] ?? "";

                slot.classList.add("filled");

                slot.addEventListener("click", () => {

                    if (!canAnswer()) return;

                    selected.splice(position, 1);

                    clearFeedback();

                    draw();

                });

            } else {

                slot.textContent =
                    String(position + 1);

                slot.disabled = true;

            }

            slots.appendChild(slot);

        });

        puzzle.appendChild(slots);

        // Доступные карточки

        const cardsTitle =
            document.createElement("p");

        cardsTitle.className = "puzzle-label";

        cardsTitle.textContent =
            "Доступные карточки";

        puzzle.appendChild(cardsTitle);

        const cards = document.createElement("div");

        cards.className = "puzzle-cards";

        question.options.forEach((option, index) => {

            const card = document.createElement("button");

            card.type = "button";
            card.className = "puzzle-card";
            card.textContent = option;

            card.disabled = selected.includes(index);

            card.addEventListener("click", () => {

                if (!canAnswer()) return;

                if (selected.includes(index)) return;

                selected.push(index);

                clearFeedback();

                draw();

            });

            cards.appendChild(card);

        });

        puzzle.appendChild(cards);

        // Проверка последовательности

        const checkBtn =
            document.createElement("button");

        checkBtn.type = "button";
        checkBtn.className = "primary-btn";

        checkBtn.textContent =
            "Проверить последовательность";

        checkBtn.disabled =
            selected.length !== question.options.length;

        checkBtn.addEventListener("click", () => {

            if (!canAnswer()) return;

            if (
                selected.length !== question.options.length
            ) {
                return;
            }

            const isCorrect = isOrderCorrect(
                question,
                selected
            );

            if (isCorrect) {
                slots.classList.add("solved");
            }

            finishAnswer(isCorrect);

        });

        puzzle.appendChild(checkBtn);

    }

    draw();
}

// ========================================
// ПРОВЕРКА РЕЗУЛЬТАТА
// ========================================


function finishAnswer(isCorrect: boolean): void {

    if (!canAnswer()) return;

    const question = questions[player.currentLevel];

    if (!question) return;
    recordAnswer(player, isCorrect);

    if (isCorrect) {

        // Останавливаем таймер

        timeLeft = Math.max(
            0,
            Math.ceil(
                (deadline - performance.now()) / 1000
            )
        );

        updateTimerDisplay();

        stopTimer();

        answered = true;

        // Звуковая реакция

        stopSound("wrong");
        playSound("correct");

        // Голос ведущего

        host.correct();

        // Сообщение игроку

        feedback.className = "correct";

        feedback.textContent =
            "Правильно! " +
            question.explanation +
            " Ожидайте следующего задания.";

        // Блокируем ответы

        answersContainer
            .querySelectorAll<HTMLButtonElement>("button")
            .forEach(button => {
                button.disabled = true;
            });

        resetBtn.disabled = true;

    } else {

        // Звуковая реакция

        playSound("wrong");

        // Голос ведущего

        host.wrong();

        // Сообщение игроку

        feedback.className = "wrong";

        feedback.textContent =
            "Неправильно. Попробуйте ещё раз!";

    }

    updateStats();

    updateAdminPanel();
}

// ========================================
// СТАТИСТИКА
// ========================================

function updateStats(): void {

    questionCounter.textContent =
        `Вопрос ${player.currentLevel + 1} из ${questions.length}`;

    scoreElement.textContent =
        `Баллы: ${player.score}`;

    mistakesElement.textContent =
        `Ошибки: ${player.mistakes}`;

    const progress = getProgress(
        player,
        questions.length
    );

    progressFill.style.width = `${progress}%`;

    progressFill.parentElement?.setAttribute(
        "aria-valuenow",
        String(player.score)
    );

    progressFill.parentElement?.setAttribute(
        "aria-valuemax",
        String(questions.length)
    );
}

// ========================================
// СЛЕДУЮЩИЙ ВОПРОС
// УПРАВЛЯЕТ АДМИНИСТРАТОР
// ========================================

function nextQuestion(): void {

    if (
        !isAdmin ||
        currentScreen !== "playing" ||
        !answered
    ) {
        return;
    }

    stopTimer();
    stopSound("correct");

    advanceQuestion(player);

    if (isGameComplete(player, questions.length)) {

    victory();

    } else {

    beginQuestion();

}
}

// ========================================
// СБРОС ТЕКУЩЕГО ЗАДАНИЯ
// ТАЙМЕР НЕ ОБНУЛЯЕТСЯ
// ========================================

function resetQuestion(): void {

    if (!canAnswer()) return;

    stopSound("correct");
    stopSound("wrong");

    loadQuestion();
}

// ========================================
// ПОБЕДА
// ========================================


function victory(): void {

    // Останавливаем таймер и музыку

    stopTimer();
    stopAllSounds();

    // Показываем экран победы

    showScreen("victory");

    // Включаем музыку победы

    playSound("victory");

    // Персональное поздравление

    victoryMessage.textContent =
        `${player.username}, ты гений!`;

    // Итоговая статистика

    finalScore.textContent =
        `Результат: ${player.score} из ${questions.length}. ` +
        `Ошибок: ${player.mistakes}.`;

    // Голосовое поздравление ведущего

    host.victory(player.username);
}

// ========================================
// ПОРАЖЕНИЕ
// ========================================


function defeat(reason: string): void {

    if (currentScreen !== "playing") return;

    // Останавливаем таймер и звуки игры

    stopTimer();
    stopAllSounds();

    // Показываем поражение

    defeatMessage.textContent = reason;

    showScreen("defeat");

    // Звук поражения

    playSound("defeat");

    // Голос ведущего

    host.defeat(reason);
}

// ========================================
// ОСТАНОВКА ИГРЫ АДМИНИСТРАТОРОМ
// ========================================

function stopGame(): void {

    if (!isAdmin || currentScreen !== "playing") return;

    const confirmed = window.confirm(
        "Остановить игру?"
    );

    if (confirmed) {

        defeat(
            "Игра остановлена ведущим."
        );

    }
}

// ========================================
// ПОВТОР ТЕКУЩЕГО ЗАДАНИЯ
// ========================================


function retryQuestion(): void {

    if (currentScreen !== "defeat") return;

    // Останавливаем предыдущие звуки

    stopTimer();
    stopAllSounds();
    host.stop();

    // Если задание уже было засчитано,
    // убираем заработанный балл

    if (answered) {
        player.score = Math.max(0, player.score - 1);
    }

    answered = false;

    // Возвращаем игрока к ожиданию

    waitingMessage.textContent =
        `${player.username}, повторная попытка!`;

    showScreen("waiting");

    // Голос ведущего

    host.retry();

    updateStats();
}

// ========================================
// НОВАЯ ИГРА
// ========================================


function restartGame(): void {

    // Останавливаем ведущего, таймер и звуки

    host.stop();
    stopTimer();
    stopAllSounds();

    // Сбрасываем игрока

    resetPlayer(player);

    answered = false;

    // Сбрасываем таймер и предупреждения

    timeLeft = QUESTION_TIME;

    minuteWarning = false;
    secondsWarning = false;

    updateTimerDisplay();

    // Очищаем поле регистрации

    usernameInput.value = "";

    // Возвращаемся в меню

    showScreen("menu");

    usernameInput.focus();
}

// ========================================
// УПРАВЛЕНИЕ ЗВУКОМ
// ========================================



function toggleSound(): void {

    soundEnabled = !soundEnabled;

    // Голос ведущего

    host.setEnabled(soundEnabled);

    // Музыка и звуковые эффекты

    setAudioEnabled(soundEnabled);

    soundBtn.textContent =
        soundEnabled ? "🔊" : "🔇";

    soundBtn.setAttribute(
        "aria-label",
        soundEnabled
            ? "Выключить звук"
            : "Включить звук"
    );

    if (
        soundEnabled &&
        currentScreen === "playing"
    ) {
        playSound("background");
    }
}

// ========================================
// КНОПКА «СДАТЬСЯ»
// ========================================

const surrenderBtn =
    document.createElement("button");

surrenderBtn.type = "button";

surrenderBtn.textContent = "Сдаться";

surrenderBtn.className = "secondary-btn";

surrenderBtn.style.marginTop = "16px";

quizScreen.appendChild(surrenderBtn);

surrenderBtn.addEventListener("click", () => {

    if (currentScreen !== "playing") return;

    if (window.confirm("Ты действительно хочешь сдаться?")) {

        defeat("Игрок прекратил прохождение задания.");

    }
});

// ========================================
// ОБРАБОТЧИКИ СОБЫТИЙ
// ========================================

startBtn.addEventListener(
    "click",
    registerPlayer
);

adminBtn.addEventListener(
    "click",
    adminLogin
);

adminStartBtn.addEventListener(
    "click",
    startGame
);

adminStopBtn.addEventListener(
    "click",
    stopGame
);

nextBtn.addEventListener(
    "click",
    nextQuestion
);

resetBtn.addEventListener(
    "click",
    resetQuestion
);

restartBtn.addEventListener(
    "click",
    restartGame
);

retryBtn.addEventListener(
    "click",
    retryQuestion
);

soundBtn.addEventListener(
    "click",
    toggleSound
);

usernameInput.addEventListener("input", () => {

    usernameInput.setCustomValidity("");

});

usernameInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {

        registerPlayer();

    }
});

document.addEventListener("visibilitychange", () => {

    if (
        currentScreen === "playing" &&
        !answered &&
        deadline !== 0
    ) {
        timerTick();
    }
});

// ========================================
// ЗАПУСК ПРИЛОЖЕНИЯ
// ========================================

showScreen("menu");

updateTimerDisplay();

console.log("AI Quiz успешно запущена!");