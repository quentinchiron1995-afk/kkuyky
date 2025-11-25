// ---------------------------
// PAGES
// ---------------------------
const pages = {
    sound: document.getElementById('page-sound'),
    home: document.getElementById('page-home'),
    rules: document.getElementById('page-rules'),
    menu: document.getElementById('page-menu'),
    game: document.getElementById('page-game')
};

// ---------------------------
// ELEMENTS
// ---------------------------
const btnActivateSound = document.getElementById('btn-activate-sound');
const btnToggleSound = document.getElementById('btn-toggle-sound');
const btnPlay = document.getElementById('btn-play');
const btnRules = document.getElementById('btn-rules');
const btnEndGame = document.getElementById('btn-end-game');
const chronoEl = document.getElementById('chrono');
const diffs = document.querySelectorAll('.diff');
const btnBacks = document.querySelectorAll('.btn-back');

// ---------------------------
// AUDIO
// ---------------------------
const bgMusic = document.getElementById("music");
bgMusic.volume = 1;

// Coups audio
let coupsAudio = new Audio("coups.mp3");
coupsAudio.preload = "auto";
coupsAudio.volume = 0.1; // volume initial faible

let musicMuted = false;
let timerInterval = null;
let timeLeft = 0;

// ---------------------------
// FONCTIONS PAGES
// ---------------------------
function showPage(page){
    Object.values(pages).forEach(p => p.classList.remove('active'));
    page.classList.add('active');
    bgMusic.volume = (page === pages.home) ? 1 : 0.003;
}

// ---------------------------
// FONCTION MUTE
// ---------------------------
function toggleMute(){
    musicMuted = !musicMuted;
    bgMusic.muted = musicMuted;
    btnToggleSound.textContent = musicMuted ? "🔇" : "🔊";
}

// ---------------------------
// CHRONO
// ---------------------------
function startTimer(duration){
    clearInterval(timerInterval);
    timeLeft = duration;
    updateChrono();
    btnEndGame.style.display = 'none';

    timerInterval = setInterval(() => {
        timeLeft--;
        updateChrono();

        if(timeLeft <= 0){
            clearInterval(timerInterval);
            chronoEl.textContent = '00:00';
            btnEndGame.style.display = 'block';

            // 🔥 Augmenter le volume du son à la fin du chrono
            coupsAudio.volume = 1;
        }
    }, 1000);
}

function updateChrono(){
    const m = Math.floor(timeLeft / 60);
    const s = timeLeft % 60;
    chronoEl.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function clearTimer(){
    if(timerInterval){ clearInterval(timerInterval); timerInterval = null; }
}

// ---------------------------
// EVENTS
// ---------------------------
btnActivateSound.addEventListener('click', async () => {
    try { await bgMusic.play(); } catch(e){ console.log("Erreur musique :", e); }
    showPage(pages.home);
});

btnToggleSound.addEventListener('click', toggleMute);
btnPlay.addEventListener('click', () => showPage(pages.menu));
btnRules.addEventListener('click', () => showPage(pages.rules));

btnBacks.forEach(b => b.addEventListener('click', () => {
    clearTimer();
    btnEndGame.style.display = 'none';
    showPage(pages.home);
}));

// ---------------------------
// DIFFICULTÉ ET COUPS
// ---------------------------
diffs.forEach(d => {
    d.addEventListener('click', () => {
        const sec = parseInt(d.dataset.sec);
        showPage(pages.game);
        startTimer(sec);

        // Jouer le son dès maintenant à volume faible
        coupsAudio.currentTime = 0;
        coupsAudio.play().catch(e => console.log("Erreur lecture coups :", e));
        coupsAudio.volume = 0.1; // volume faible au départ

        // Le volume montera automatiquement à 1 à la fin du chrono
        setTimeout(() => {
            coupsAudio.volume = 1;
        }, sec * 1000);
    });
});

btnEndGame.addEventListener('click', () => {
    showPage(pages.menu);
    btnEndGame.style.display='none';
});
diffs.forEach(d => {
    d.addEventListener('click', () => {
        const sec = parseInt(d.dataset.sec);
        showPage(pages.game);
        startTimer(sec);

        // Remettre le son au début et volume faible
        coupsAudio.pause();       // stop si déjà en train de jouer
        coupsAudio.currentTime = 0;
        coupsAudio.volume = 0.1;

        // Jouer le son à volume faible
        coupsAudio.play().catch(e => console.log("Erreur lecture coups :", e));

        // Après la durée du chrono, monter le volume à 1
        setTimeout(() => {
            coupsAudio.pause();      // stop le son faible
            coupsAudio.currentTime = 0; 
            coupsAudio.volume = 1;
            coupsAudio.play().catch(e => console.log("Erreur play coups fin :", e));
        }, sec * 1000);
    });
});