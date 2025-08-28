// === 🎮 SECTION 3 : NIVEAU 1 — QUIZ TRI DES DÉCHETS ===

// Tableau de questions
const originalQuestions = [
    { q: "Que signifie 'trier les déchets' ?", answers: ["Les mélanger", "Les séparer selon leur type", "Les enterrer"], correct: 1 },
    { q: "Pourquoi trier les déchets ?", answers: ["Pour polluer plus", "Pour recycler et protéger la nature", "Pour décorer la maison"], correct: 1 },
    { q: "Quel objet peut-on réutiliser ?", answers: ["Sac en tissu", "Canette jetée", "Papier sale"], correct: 0 },
    { q: "Quelle est la couleur des poubelles de recyclage plastique ?", answers: ["Jaune", "Rouge", "Bleu"], correct: 0 },
    { q: "Que faire avec du papier propre ?", answers: ["Le jeter", "Le réutiliser", "Le brûler"], correct: 1 }
];

let questions = [];
let currentQuestion = 0;
let score = 0;
let selectedAnswer = null;
let isGameMode = true;

// Démarrer le quiz
function startQuizPage() {
    document.getElementById("home-page").style.display = "none";
    document.getElementById("quiz-page").style.display = "block";
    document.getElementById("level2-page").style.display = "none"; // s'assurer que level2 est caché
    startQuiz();
}

// Revenir à l’accueil
function goBackToHome() {
    document.getElementById("quiz-page").style.display = "none";
    document.getElementById("level2-page").style.display = "none";
    document.getElementById("home-page").style.display = "flex";
}

// Mélanger les questions
function shuffleQuestions(array) {
    let arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function pickFiveRandomQuestions() {
    return shuffleQuestions(originalQuestions).slice(0, 5);
}

// Démarrer quiz
function startQuiz() {
    questions = pickFiveRandomQuestions();
    currentQuestion = 0;
    score = 0;
    selectedAnswer = null;
    isGameMode = true;
    document.getElementById("result-content").classList.remove("active");
    document.querySelector(".question-container").style.display = "block";
    document.getElementById("nextlevel-btn").style.display = "none";
    document.getElementById("restart-btn").style.display = "none";
    loadQuestion();
}

// Charger une question
function loadQuestion() {
    isGameMode = true;
    const q = questions[currentQuestion];
    document.getElementById("question-number").textContent = currentQuestion + 1;
    document.getElementById("question").textContent = q.q;

    const answersDiv = document.getElementById("answers");
    answersDiv.innerHTML = "";

    ["A", "B", "C"].forEach((letter, index) => {
        if (q.answers[index]) {
            const btn = document.createElement("button");
            btn.className = "answer-btn";
            btn.innerHTML = `<div class="answer-letter">${letter}</div><div>${q.answers[index]}</div>`;
            btn.onclick = () => selectAnswer(btn, index);
            answersDiv.appendChild(btn);
        }
    });

    selectedAnswer = null;
    document.getElementById("validate-btn").style.display = "none";
}

function selectAnswer(button, index) {
    document.querySelectorAll('.answer-btn').forEach(btn => btn.classList.remove('selected'));
    button.classList.add('selected');
    selectedAnswer = index;
    document.getElementById("validate-btn").style.display = "block";
}

function validateAnswer() {
    if (selectedAnswer === null) {
        alert("Sélectionnez une réponse !");
        return;
    }

    if (selectedAnswer === questions[currentQuestion].correct) {
        score++;
    }

    currentQuestion++;
    if (currentQuestion < questions.length) {
        loadQuestion();
    } else {
        endQuiz();
    }
}

function endQuiz() {
    isGameMode = false;
    document.querySelector(".question-container").style.display = "none";
    document.getElementById("result-content").classList.add("active");

    const resultMessage = document.getElementById("result-message");
    const scoreDisplay = document.getElementById("score-display");
    const responsibilityMessage = document.getElementById("responsibility-message");

    scoreDisplay.textContent = `Ton score : ${score}/5`;

    if (score >= 3) {
        resultMessage.innerHTML = `<div class="wow-text">Félicitations ! 🎉 Vous avez réussi !</div>`;
        responsibilityMessage.textContent = "Vous êtes responsable";
        document.getElementById("nextlevel-btn").style.display = "block";
        document.getElementById("restart-btn").style.display = "none";

        // Stocker score pour backend
        window.scoreSection3 = score;

    } else {
        resultMessage.innerHTML = `<div class="oh-non-text">Dommage... 😢 Essayez encore !</div>`;
        responsibilityMessage.textContent = "Vous êtes irresponsable";
        document.getElementById("restart-btn").style.display = "block";
        document.getElementById("nextlevel-btn").style.display = "none";
    }
}

function restartQuiz() {
    document.getElementById("result-content").classList.remove("active");
    startQuiz();
}

// === 🎮 SECTION 3 : NIVEAU 2 — MINI-JEU AVEC LA MASCOTTE ===

let mascotte, gameArea;
let scoreLevel2 = 0;
let timer = 60;
let timerInterval;
let wasteInterval;
let currentWaste = null;
let heldWaste = null;

function nextLevel() {
    document.getElementById("quiz-page").style.display = "none";
    document.getElementById("level2-page").style.display = "block";
    startLevel2();
}

document.getElementById("nextlevel-btn").addEventListener("click", nextLevel);

document.getElementById("startLevel2Btn").addEventListener("click", () => {
    document.getElementById("instructions").style.display = "none";
    document.getElementById("hud").style.display = "flex";
    document.getElementById("game-area").style.display = "block";
    startLevel2();
});

document.getElementById("restart-btn").addEventListener("click", restartQuiz);

function startLevel2() {
    mascotte = document.getElementById("mascotte");
    gameArea = document.getElementById("game-area");

    scoreLevel2 = 0;
    timer = 60;
    document.getElementById("score").textContent = "Score : " + scoreLevel2;
    document.getElementById("timer").textContent = "Temps : " + timer + "s";

    if (currentWaste) currentWaste.remove();
    heldWaste = null;

    clearInterval(timerInterval);
    clearInterval(wasteInterval);

    timerInterval = setInterval(updateTimer, 1000);
    spawnWaste();
    wasteInterval = setInterval(spawnWaste, 3000);
}

function updateTimer() {
    timer--;
    document.getElementById("timer").textContent = "Temps : " + timer + "s";
    if (timer <= 0) {
        clearInterval(timerInterval);
        clearInterval(wasteInterval);
        endLevel2();
    }
}

function endLevel2() {
    if (currentWaste) currentWaste.remove();

    // Stocker score niveau 2
    window.scoreSection3 = scoreLevel2;

    alert("⏰ Temps écoulé ! Ton score final est " + scoreLevel2);

    document.getElementById("level2-page").style.display = "none";
    document.getElementById("home-page").style.display = "flex";
}

function spawnWaste() {
    if (heldWaste) return;
    if (currentWaste) currentWaste.remove();

    const wastes = [
        { src: "banane.png", type: "compost" },
        { src: "orange.png", type: "compost" },
        { src: "papier.png", type: "papier" },
        { src: "carton.png", type: "papier" },
        { src: "sachet.png", type: "plastique" },
        { src: "bouteille.png", type: "plastique" }
    ];

    const wasteData = wastes[Math.floor(Math.random() * wastes.length)];
    const waste = document.createElement("img");
    waste.src = `/static/images/${wasteData.src}`;
    waste.className = "waste";
    waste.dataset.type = wasteData.type;
    waste.style.left = Math.floor(Math.random() * 600) + "px";
    waste.style.top = "100px";

    gameArea.appendChild(waste);
    currentWaste = waste;
}

document.addEventListener("keydown", (e) => {
    if (!mascotte) return;

    let left = mascotte.offsetLeft;
    let top = mascotte.offsetTop;

    if (e.key === "ArrowLeft") mascotte.style.left = (left - 20) + "px";
    if (e.key === "ArrowRight") mascotte.style.left = (left + 20) + "px";
    if (e.key === "ArrowUp") mascotte.style.top = (top - 20) + "px";
    if (e.key === "ArrowDown") mascotte.style.top = (top + 20) + "px";

    checkCollision();
});

function checkCollision() {
    const mascotteRect = mascotte.getBoundingClientRect();

    // Collision avec déchet
    if (currentWaste && !heldWaste) {
        const wasteRect = currentWaste.getBoundingClientRect();
        if (!(mascotteRect.right < wasteRect.left ||
              mascotteRect.left > wasteRect.right ||
              mascotteRect.bottom < wasteRect.top ||
              mascotteRect.top > wasteRect.bottom)) {
            heldWaste = currentWaste.dataset.type;
            currentWaste.remove();
            currentWaste = null;
            mascotte.style.border = "3px solid orange";
        }
    }

    // Collision avec poubelles
    ["bin-yellow", "bin-blue", "bin-green"].forEach(id => {
        const bin = document.getElementById(id);
        const binRect = bin.getBoundingClientRect();

        if (!(mascotteRect.right < binRect.left ||
              mascotteRect.left > binRect.right ||
              mascotteRect.bottom < binRect.top ||
              mascotteRect.top > binRect.bottom)) {
            
            if (heldWaste) {
                const correct = (
                    (heldWaste === "compost" && id === "bin-yellow") ||
                    (heldWaste === "papier" && id === "bin-blue") ||
                    (heldWaste === "plastique" && id === "bin-green")
                );
                if (correct) {
                    scoreLevel2++;
                    document.getElementById("score").textContent = "Score : " + scoreLevel2;
                }
                heldWaste = null;
                mascotte.style.border = "none";
                spawnWaste();
            }
        }
    });
}
