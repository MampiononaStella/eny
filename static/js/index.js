document.addEventListener('DOMContentLoaded', () => {
  const screens = document.querySelectorAll('.screen');
  const btnBack1 = document.getElementById('backScreen1');
  const btnBack2 = document.getElementById('backScreen2');
  const btnBack3 = document.getElementById('backScreen3');
  const menuBtn1 = document.getElementById('menuBtn1');
  const menuBtn2 = document.getElementById('menuBtn2');
  const startBtn = document.getElementById('startBtn');
  const loginBtn = document.getElementById('loginBtn');
  const validateBtn = document.getElementById('validateBtn');
  const returnBtn = document.getElementById('returnBtn');

  const choix1Btn = document.querySelector('.btn.blue:nth-of-type(1)');
  const choix2Btn = document.querySelector('.btn.blue:nth-of-type(2)');
  const choix3Btn = document.querySelector('.btn.blue:nth-of-type(3)');

  function showScreen(id) {
    screens.forEach(screen => {
      if (screen.id === id) {
        screen.classList.add('active');
      } else {
        screen.classList.remove('active');
      }
    });
  }

  showScreen('screen1');

  // Boutons navigation
  startBtn.addEventListener('click', () => showScreen('screen2'));
  returnBtn.addEventListener('click', () => showScreen('screen2'));
  btnBack1.addEventListener('click', () => showScreen('screen1'));
  btnBack2.addEventListener('click', () => showScreen('screen1'));
  btnBack3.addEventListener('click', () => {
    saveScores();  // Enregistrer les scores quand on quitte screen3
    showScreen('screen2');
  });

  menuBtn1.addEventListener('click', () => window.location.href = '/menu');
  menuBtn2.addEventListener('click', () => window.location.href = '/menu');

  choix1Btn.addEventListener('click', () => window.location.href = '/section1');
  choix2Btn.addEventListener('click', () => window.location.href = '/section2');
  choix3Btn.addEventListener('click', () => window.location.href = '/section3');

  // ===== Enregistrement du nom =====
  validateBtn.addEventListener('click', () => {
    const nameInput = document.getElementById('userName');
    const playerName = nameInput.value.trim();
    const statusMsg = document.getElementById('statusMsg');

    if (!playerName) {
      statusMsg.innerText = "Veuillez entrer un nom.";
      return;
    }

    fetch('/submit_name', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name: playerName })
    })
    .then(response => response.json())
    .then(data => {
      if (data.error) {
        statusMsg.innerText = "Erreur : " + data.error;
      } else {
        localStorage.setItem('player_id', data.id);
        localStorage.setItem('player_name', data.name);
        localStorage.setItem('scores', JSON.stringify(data.scores));

        statusMsg.innerText = `Bienvenue ${data.name} !`;
        showScreen('screen3');
      }
    })
    .catch(err => {
      console.error("Erreur de communication :", err);
      statusMsg.innerText = "Erreur de connexion au serveur.";
    });
  });

  // ===== Enregistrement des scores =====
  function saveScores() {
    const score1 = window.scoreSection1 || 0;
    const score2 = window.scoreSection2 || 0;
    const score3 = window.scoreSection3 || 0;

    const player_id = localStorage.getItem('player_id');
    const player_name = localStorage.getItem('player_name');

    if (!player_id || !player_name) {
      console.error("Aucun joueur connecté.");
      return;
    }

    const scoreList = [
      { section: 1, niveau: 1, score: score1 },
      { section: 2, niveau: 1, score: score2 },
      { section: 3, niveau: 1, score: score3 }
    ];

    scoreList.forEach(item => {
      fetch('/update_score', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: player_id,
          name: player_name,
          section: item.section,
          niveau: item.niveau,
          score: item.score
        })
      })
      .then(res => res.json())
      .then(resp => {
        if (resp.success) {
          console.log(`Score section ${item.section} enregistré: ${item.score}`);
        } else {
          console.warn('Erreur serveur:', resp);
        }
      })
      .catch(err => {
        console.error('Erreur d’envoi score:', err);
      });
    });
  }
});
