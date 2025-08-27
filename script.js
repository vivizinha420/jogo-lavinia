document.addEventListener("DOMContentLoaded", () => {
  const emojis = ["🍎","🍌","🍇","🍉","🍒","🍩","🍕","🍔"];
  const colors = ["#ef4444","#f59e0b","#22c55e","#3b82f6","#a855f7","#ec4899","#14b8a6","#eab308"];

  const gameContainer = document.getElementById("game");
  const movesEl = document.getElementById("moves");
  const timerEl = document.getElementById("timer");
  const startBtn = document.getElementById("start");
  const pauseBtn = document.getElementById("pause");
  const restartBtn = document.getElementById("restart");
  const toast = document.getElementById("toast");

  let firstCard = null;
  let secondCard = null;
  let lockBoard = false;
  let moves = 0;
  let matchedPairs = 0;

  let timeLeft = 60;
  let timer = null;
  let playing = false;
  let paused = false;

  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(()=> toast.classList.remove("show"), 1200);
  }

  function createDeck() {
    const pairs = emojis.map((emoji, i) => ({ emoji, color: colors[i] }));
    let deck = [...pairs, ...pairs].sort(() => Math.random() - 0.5);

    gameContainer.innerHTML = "";
    matchedPairs = 0;
    moves = 0;
    movesEl.textContent = "0";

    deck.forEach(item => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <div class="card-inner">
          <div class="face card-front" style="background:${item.color}">${item.emoji}</div>
          <div class="face card-back">❓</div>
        </div>
      `;
      card.dataset.emoji = item.emoji;
      card.dataset.color = item.color;
      card.addEventListener("click", onFlip);
      gameContainer.appendChild(card);
    });
  }

  function onFlip(e) {
    if (!playing || paused) return;
    const card = e.currentTarget;
    if (lockBoard || card === firstCard || card.classList.contains("matched")) return;

    card.classList.add("flipped");

    if (!firstCard) {
      firstCard = card;
      return;
    }

    secondCard = card;
    checkMatch();
  }

  function checkMatch() {
    const isMatch =
      firstCard.dataset.emoji === secondCard.dataset.emoji &&
      firstCard.dataset.color === secondCard.dataset.color;

    moves++;
    movesEl.textContent = moves;

    if (isMatch) {
      firstCard.classList.add("matched");
      secondCard.classList.add("matched");
      firstCard.removeEventListener("click", onFlip);
      secondCard.removeEventListener("click", onFlip);
      resetTurn();
      matchedPairs++;
      if (matchedPairs === emojis.length) {
        endGame(true);
      }
    } else {
      lockBoard = true;
      setTimeout(() => {
        firstCard.classList.remove("flipped");
        secondCard.classList.remove("flipped");
        resetTurn();
      }, 800);
    }
  }

  function resetTurn() {
    [firstCard, secondCard, lockBoard] = [null, null, false];
  }

  function tick() {
    if (paused) return;
    timeLeft--;
    timerEl.textContent = timeLeft + "s";
    if (timeLeft <= 0) {
      endGame(false);
    }
  }

  function startGame() {
    createDeck();
    timeLeft = 60;
    timerEl.textContent = "60s";
    playing = true;
    paused = false;

    clearInterval(timer);
    timer = setInterval(tick, 1000);

    startBtn.disabled = true;
    pauseBtn.disabled = false;
    restartBtn.disabled = false;

    showToast("▶️ Jogo iniciado!");
  }

  function pauseGame() {
    if (!playing) return;
    paused = !paused;
    pauseBtn.textContent = paused ? "▶️ Retomar" : "⏸️ Pausar";
    showToast(paused ? "⏸️ Pausado" : "▶️ Retomado");
  }

  function restartGame() {
    clearInterval(timer);
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    restartBtn.disabled = true;
    pauseBtn.textContent = "⏸️ Pausar";
    playing = false;
    paused = false;
    timerEl.textContent = "60s";
    movesEl.textContent = "0";
    gameContainer.innerHTML = "";
    showToast("🔁 Reiniciado");
  }

  function endGame(win) {
    clearInterval(timer);
    playing = false;
    pauseBtn.disabled = true;
    showToast(win ? "🎉 Você venceu!" : "⌛ Tempo esgotado!");
  }

  startBtn.addEventListener("click", startGame);
  pauseBtn.addEventListener("click", pauseGame);
  restartBtn.addEventListener("click", restartGame);

  // já renderiza cartas, mas só começa quando clicar "Começar"
  createDeck();
});
