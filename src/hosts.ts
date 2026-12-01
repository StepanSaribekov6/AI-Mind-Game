export class Host {

    private enabled = true;

    private readonly supported =
        "speechSynthesis" in window &&
        "SpeechSynthesisUtterance" in window;

    speak(text: string): void {

        if (!this.enabled || !this.supported) return;

        window.speechSynthesis.cancel();

        const speech = new SpeechSynthesisUtterance(text);

        speech.lang = "ru-RU";
        speech.rate = 0.95;
        speech.pitch = 1.0;
        speech.volume = 1.0;

        const voices =
            window.speechSynthesis.getVoices();

        const russianVoice = voices.find(
            voice => voice.lang.startsWith("ru")
        );

        if (russianVoice) {
            speech.voice = russianVoice;
        }

        window.speechSynthesis.speak(speech);
    }

    setEnabled(enabled: boolean): void {

        this.enabled = enabled;

        if (!enabled) {
            this.stop();
        }
    }

    stop(): void {

        if (this.supported) {
            window.speechSynthesis.cancel();
        }
    }

    welcome(username: string): void {

        this.speak(
            `Добро пожаловать, ${username}! ` +
            "Вы успешно зарегистрированы. " +
            "Ожидайте начала игры."
        );
    }

    question(
        number: number,
        category: string,
        text: string
    ): void {

        this.speak(
            `Вопрос номер ${number}. ` +
            `Категория: ${category}. ` +
            `${text} ` +
            "У вас пять минут."
        );
    }

    correct(): void {

        const phrases = [
            "Абсолютно верно!",
            "Правильный ответ!",
            "Задание успешно выполнено.",
            "Верно. Ожидайте следующего задания.",
            "Ответ принят. Всё правильно."
        ];

        this.speak(this.randomPhrase(phrases));
    }

    wrong(): void {

        const phrases = [
            "К сожалению, ответ неверный.",
            "Неправильно. Попробуйте ещё раз.",
            "Ответ не принят. Продолжайте рассуждать.",
            "Проверьте своё решение.",
            "Неверно. У вас ещё есть время."
        ];

        this.speak(this.randomPhrase(phrases));
    }

    oneMinute(): void {

        this.speak(
            "Внимание! Осталась одна минута."
        );
    }

    fifteenSeconds(): void {

        this.speak(
            "Осталось пятнадцать секунд."
        );
    }

    defeat(reason: string): void {

        this.speak(reason);
    }

    retry(): void {

        this.speak(
            "Приготовьтесь к повторной попытке."
        );
    }

    victory(username: string): void {

        this.speak(
            `Поздравляем, ${username}! ` +
            "Вы успешно выполнили все задания. " +
            `${username}, ты гений!`
        );
    }

    private randomPhrase(phrases: string[]): string {

        const index =
            Math.floor(Math.random() * phrases.length);

        return phrases[index] ?? "";
    }
}

export const host = new Host();