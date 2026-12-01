import type {
    Player,
    Question,
    OrderQuestion
} from "./types";

// ========================================
// AI QUIZ — GAME ENGINE
// ========================================

// ========================================
// СОЗДАНИЕ ИГРОКА
// ========================================

export function createPlayer(): Player {

    return {

        username: "",

        score: 0,

        mistakes: 0,

        currentLevel: 0

    };

}

// ========================================
// СБРОС ИГРОКА
// ========================================

export function resetPlayer(
    player: Player,
    username = ""
): void {

    player.username = username;

    player.score = 0;

    player.mistakes = 0;

    player.currentLevel = 0;

}

// ========================================
// ПОЛУЧЕНИЕ ТЕКУЩЕГО ВОПРОСА
// ========================================

export function getCurrentQuestion(
    questions: readonly Question[],
    player: Player
): Question | undefined {

    return questions[player.currentLevel];

}

// ========================================
// ПРОВЕРКА ОБЫЧНОГО ОТВЕТА
// ========================================

export function isChoiceCorrect(
    question: Question,
    selectedAnswer: number
): boolean {

    if (question.kind === "order") {
        return false;
    }

    return selectedAnswer === question.correctAnswer;

}

// ========================================
// ПРОВЕРКА ГОЛОВОЛОМКИ
// ========================================

export function isOrderCorrect(
    question: OrderQuestion,
    selectedOrder: readonly number[]
): boolean {

    if (
        selectedOrder.length !==
        question.correctOrder.length
    ) {
        return false;
    }

    return question.correctOrder.every(
        (correctValue, index) => {

            return selectedOrder[index] === correctValue;

        }
    );

}

// ========================================
// НАЧИСЛЕНИЕ БАЛЛОВ И ОШИБОК
// ========================================

export function recordAnswer(
    player: Player,
    isCorrect: boolean
): void {

    if (isCorrect) {

        player.score++;

    } else {

        player.mistakes++;

    }

}

// ========================================
// ПЕРЕХОД К СЛЕДУЮЩЕМУ ВОПРОСУ
// ========================================

export function advanceQuestion(
    player: Player
): void {

    player.currentLevel++;

}

// ========================================
// ПРОВЕРКА ЗАВЕРШЕНИЯ ИГРЫ
// ========================================

export function isGameComplete(
    player: Player,
    totalQuestions: number
): boolean {

    return player.currentLevel >= totalQuestions;

}

// ========================================
// ПРОГРЕСС ИГРОКА
// ========================================

export function getProgress(
    player: Player,
    totalQuestions: number
): number {

    if (totalQuestions <= 0) {
        return 0;
    }

    return Math.min(
        100,
        Math.max(
            0,
            (player.score / totalQuestions) * 100
        )
    );

}