const URL = "https://teachablemachine.withgoogle.com/models/cKuA6cVwP/";

let model, webcam;
let lastWord = "";
let canSpeak = true;


async function init() {

    model = await tmImage.load(
        URL + "model.json",
        URL + "metadata.json"
    );

    webcam = new tmImage.Webcam(300, 300, true);

    await webcam.setup();
    await webcam.play();

    window.requestAnimationFrame(loop);

    document.getElementById("webcam-container")
        .appendChild(webcam.canvas);
}

async function loop() {
    webcam.update();
    await predict();
    window.requestAnimationFrame(loop);
}

async function predict() {

    const prediction = await model.predict(webcam.canvas);

    let highest = prediction[0];

    for (let i = 1; i < prediction.length; i++) {
        if (prediction[i].probability > highest.probability) {
            highest = prediction[i];
        }
    }

    if (highest.probability > 0.85) {

        const word = highest.className;

        document.getElementById("result").innerHTML =
        `
          Word: ${word}<br>
          Spelling: ${spellWord(word)}
        `;

        if (word !== lastWord || canSpeak) {

            speak(word);

            lastWord = word;

            canSpeak = false;
        }

    } else {

        lastWord = "";

        canSpeak = true;

        document.getElementById("result").innerHTML =
        "Show an object to the camera";
    }
}

function spellWord(word) {
    return word.split("").join("-");
}





function speak(text) {

    speechSynthesis.cancel();

    // Say normal word
    const wordSpeech = new SpeechSynthesisUtterance(text);

    wordSpeech.lang = "en-US";
    wordSpeech.rate = 0.8;

    // Spell slowly
    const spelling = text.split("").join(" ... ");

    const spellSpeech = new SpeechSynthesisUtterance(spelling);

    spellSpeech.lang = "en-US";
    spellSpeech.rate = 0.5;

    // Speak spelling after word
    wordSpeech.onend = function () {
        speechSynthesis.speak(spellSpeech);
    };

    speechSynthesis.speak(wordSpeech);
}