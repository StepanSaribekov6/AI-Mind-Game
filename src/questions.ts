import type { Question } from "./types";

export const questions: Question[] = [
    {
        id: 1,
        title: "География",
        text: "Какой город является столицей США?",
        options: [
            "Вашингтон",
            "Нью-Йорк",
            "Лас-Вегас",
            "Лос-Анджелес"
        ],
        correctAnswer: 0,
        explanation: "Столица США — Вашингтон."
    },
    {
    id: 2,
    kind: "order",
    title: "Математика",
    text: "Расположи выражения по возрастанию их результатов.",
    options: [
        "100 ÷ 2",
        "25% от 80",
        "6 × 5"
    ],
    correctOrder: [1, 2, 0],
    explanation: "Правильная последовательность: 20, 30, 50."
    },
    {
        id: 3,
        title: "Биология",
        text: "Сколько камер в сердце человека?",
        options: [
            "4",
            "2",
            "3",
            "6"
        ],
        correctAnswer: 0,
        explanation: "Сердце состоит из двух предсердий и двух желудочков."
    },
    {
        id: 4,
        title: "История",
        text: "В каком году состоялся первый полёт человека в космос?",
        options: [
            "1957",
            "1969",
            "1961",
            "1975"
        ],
        correctAnswer: 2,
        explanation: "Юрий Гагарин полетел в космос 12 апреля 1961 года."
    },
    {
    id: 5,
    kind: "order",
    title: "Информатика",
    text: "Расположи двоичные числа по возрастанию их десятичных значений.",
    options: [
        "1100",
        "0011",
        "1001",
        "0110"
    ],
    correctOrder: [1, 3, 2, 0],
    explanation: "0011 = 3, 0110 = 6, 1001 = 9, 1100 = 12."
    },
    {
        id: 6,
        title: "Автомобили",
        text: "Для чего предназначена система ABS в автомобиле?",
        options: [
            "Для экономии топлива",
            "Для увеличения мощности двигателя",
            "Для автоматической парковки",
            "Для предотвращения блокировки колёс при торможении"
        ],
        correctAnswer: 3,
        explanation: "ABS — антиблокировочная тормозная система."
    },
    {
        id: 7,
        title: "English",
        text: "Choose the correct option: If I ___ more time, I would travel around the world.",
        options: [
            "had",
            "have",
            "will have",
            "would have"
        ],
        correctAnswer: 0,
        explanation: "Second Conditional: If + Past Simple, would + infinitive."
    },
    {
        id: 8,
        title: "Химия",
        text: "Какой химический элемент обозначается символом W?",
        options: [
            "Водород",
            "Ванадий",
            "Вольфрам",
            "Висмут"
        ],
        correctAnswer: 2,
        explanation: "W — химический символ вольфрама."
    },
    {
        id: 9,
        title: "Литература",
        text: "Кто написал роман «Портрет Дориана Грея»?",
        options: [
            "Чарльз Диккенс",
            "Оскар Уайльд",
            "Джордж Оруэлл",
            "Джек Лондон"
        ],
        correctAnswer: 1,
        explanation: "Автор романа — Оскар Уайльд."
    },
    {
    id: 10,
    kind: "order",
    title: "Финальная головоломка",
    text: "Фиолетовый — первый. Жёлтый — последний. Красный сразу после синего. Зелёный находится перед синим.",
    options: [
        "🔴",
        "🟡",
        "🟢",
        "🟣",
        "🔵"
    ],
    correctOrder: [3, 2, 4, 0, 1],
    explanation: "Правильная последовательность: 🟣 🟢 🔵 🔴 🟡."
    }
];