
export interface QuestionBase {
    id: number;
    title: string;
    text: string;
    options: string[];
    explanation: string;
}

// Обычный вопрос викторины

export type QuizQuestion = QuestionBase & {
    kind?: "quiz";
    correctAnswer: number;
};

// Головоломка на последовательность

export type OrderQuestion = QuestionBase & {
    kind: "order";
    correctOrder: number[];
};

// Общий тип вопроса

export type Question =
    | QuizQuestion
    | OrderQuestion;

// Игрок

export interface Player {
    username: string;
    score: number;
    mistakes: number;
    currentLevel: number;
}

// Экраны игры

export type GameScreen =
    | "menu"
    | "playing"
    | "victory"
    | "defeat";

// Звуки

export type SoundType =
    | "background"
    | "correct"
    | "wrong"
    | "victory"
    | "defeat";