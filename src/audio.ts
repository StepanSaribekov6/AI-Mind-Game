import type { SoundType } from "./types";

// ========================================
// AI QUIZ — AUDIO SYSTEM
// ========================================

const sounds: Record<SoundType, HTMLAudioElement> = {

    background: new Audio(
        `${import.meta.env.BASE_URL}sounds/background.mp3`
    ),

    correct: new Audio(
        `${import.meta.env.BASE_URL}sounds/right.mp3`
    ),

    wrong: new Audio(
        `${import.meta.env.BASE_URL}sounds/wrong.mp3`
    ),

    victory: new Audio(
        `${import.meta.env.BASE_URL}sounds/win.mp3`
    ),

    defeat: new Audio(
        `${import.meta.env.BASE_URL}sounds/defeat.mp3`
    )

};

// ========================================
// НАСТРОЙКИ ГРОМКОСТИ
// ========================================

sounds.background.loop = true;

sounds.background.volume = 0.15;
sounds.correct.volume = 0.5;
sounds.wrong.volume = 0.4;
sounds.victory.volume = 0.6;
sounds.defeat.volume = 0.6;

let audioEnabled = true;

// ========================================
// ВОСПРОИЗВЕДЕНИЕ
// ========================================

export function playSound(sound: SoundType): void {

    if (!audioEnabled) return;

    const audio = sounds[sound];

    if (sound !== "background") {
        audio.currentTime = 0;
    }

    audio.play().catch(error => {

        console.warn(
            `Не удалось воспроизвести звук: ${sound}`,
            error
        );

    });
}

// ========================================
// ОСТАНОВКА ОДНОГО ЗВУКА
// ========================================

export function stopSound(sound: SoundType): void {

    const audio = sounds[sound];

    audio.pause();
    audio.currentTime = 0;
}

// ========================================
// ОСТАНОВКА ВСЕХ ЗВУКОВ
// ========================================

export function stopAllSounds(): void {

    Object.values(sounds).forEach(audio => {

        audio.pause();
        audio.currentTime = 0;

    });
}

// ========================================
// ВКЛЮЧЕНИЕ И ОТКЛЮЧЕНИЕ ЗВУКА
// ========================================

export function setAudioEnabled(enabled: boolean): void {

    audioEnabled = enabled;

    if (!enabled) {

        Object.values(sounds).forEach(audio => {
            audio.pause();
        });

    }
}