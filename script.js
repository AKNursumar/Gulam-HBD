(() => {
  const welcome = document.getElementById("welcome");
  const experience = document.getElementById("experience");
  const surpriseButton = document.getElementById("surprise-button");
  const controls = document.getElementById("floating-controls");
  const musicToggle = document.getElementById("music-toggle");
  const musicState = musicToggle.querySelector(".music-state");
  const backToTop = document.getElementById("back-to-top");
  const announcement = document.getElementById("experience-announcement");
  const skyCanvas = document.getElementById("sky-canvas");
  const skyContext = skyCanvas.getContext("2d");
  const confettiCanvas = document.getElementById("confetti-canvas");
  const confettiContext = confettiCanvas.getContext("2d");
  const fireworkCanvas = document.getElementById("fireworks-canvas");
  const fireworkContext = fireworkCanvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const particles = [];
  const bursts = [];
  const confettiPieces = [];
  let audioContext;
  let musicTimer;
  let musicPlaying = false;
  let experienceOpened = false;
  let finaleVisible = false;
  let finaleStarted = false;
  let fireworkTimer;
  let resizeFrame = 0;

  function resizeCanvases() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    [skyCanvas, confettiCanvas, fireworkCanvas].forEach((canvas) => {
      const bounds = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(bounds.width * ratio));
      canvas.height = Math.max(1, Math.floor(bounds.height * ratio));
      const context = canvas.getContext("2d");
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    });
    seedParticles();
  }

  function seedParticles() {
    const bounds = skyCanvas.getBoundingClientRect();
    const count = Math.min(75, Math.max(24, Math.floor((bounds.width * bounds.height) / 19000)));
    particles.length = 0;
    for (let i = 0; i < count; i += 1) {
      particles.push({
        x: Math.random() * bounds.width,
        y: Math.random() * bounds.height,
        radius: Math.random() * 1.25 + 0.3,
        alpha: Math.random() * 0.55 + 0.12,
        speed: Math.random() * 0.16 + 0.025,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function animateSky(time) {
    const bounds = skyCanvas.getBoundingClientRect();
    skyContext.clearRect(0, 0, bounds.width, bounds.height);
    particles.forEach((particle) => {
      particle.y -= particle.speed;
      if (particle.y < -3) {
        particle.y = bounds.height + 3;
        particle.x = Math.random() * bounds.width;
      }
      const shimmer = reducedMotion ? 1 : 0.72 + Math.sin(time / 1300 + particle.phase) * 0.28;
      skyContext.beginPath();
      skyContext.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      skyContext.fillStyle = `rgba(235, 207, 156, ${particle.alpha * shimmer})`;
      skyContext.fill();
    });
    window.requestAnimationFrame(animateSky);
  }

  function launchConfetti() {
    const colors = ["#f1d69b", "#d7b575", "#d99b9d", "#e7cda6", "#b4a1c8", "#fff1d2"];
    const originX = window.innerWidth / 2;
    const originY = window.innerHeight * 0.46;
    for (let i = 0; i < (reducedMotion ? 18 : 95); i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 7;
      confettiPieces.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        gravity: 0.11 + Math.random() * 0.08,
        size: 2 + Math.random() * 4,
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.18,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1
      });
    }
    requestAnimationFrame(animateConfetti);
  }

  function animateConfetti() {
    const bounds = confettiCanvas.getBoundingClientRect();
    confettiContext.clearRect(0, 0, bounds.width, bounds.height);
    for (let index = confettiPieces.length - 1; index >= 0; index -= 1) {
      const piece = confettiPieces[index];
      piece.x += piece.vx;
      piece.y += piece.vy;
      piece.vy += piece.gravity;
      piece.life -= 0.008;
      piece.rotation += piece.spin;
      confettiContext.globalAlpha = Math.max(0, piece.life);
      confettiContext.fillStyle = piece.color;
      confettiContext.save();
      confettiContext.translate(piece.x, piece.y);
      confettiContext.rotate(piece.rotation);
      confettiContext.fillRect(-piece.size / 2, -piece.size, piece.size, piece.size * 1.8);
      confettiContext.restore();
      if (piece.life <= 0 || piece.y > bounds.height + 20) confettiPieces.splice(index, 1);
    }
    confettiContext.globalAlpha = 1;
    if (confettiPieces.length) requestAnimationFrame(animateConfetti);
  }

  function fireworkBurst(x, y) {
    const colors = ["#f1d69b", "#e6b866", "#f0aaa3", "#d4b8dc"];
    const color = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 31; i += 1) {
      const angle = (Math.PI * 2 * i) / 31;
      const speed = 1.2 + Math.random() * 2.1;
      bursts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.012,
        size: 1 + Math.random() * 1.6,
        color,
        life: 1
      });
    }
  }

  function animateFireworks() {
    const bounds = fireworkCanvas.getBoundingClientRect();
    fireworkContext.clearRect(0, 0, bounds.width, bounds.height);
    for (let index = bursts.length - 1; index >= 0; index -= 1) {
      const bit = bursts[index];
      bit.x += bit.vx;
      bit.y += bit.vy;
      bit.vy += bit.gravity;
      bit.life -= bit.confetti ? 0.008 : 0.012;
      fireworkContext.globalAlpha = Math.max(0, bit.life);
      fireworkContext.fillStyle = bit.color;
      fireworkContext.beginPath();
      fireworkContext.arc(bit.x, bit.y, bit.size, 0, Math.PI * 2);
      fireworkContext.fill();
      if (bit.life <= 0 || bit.y > bounds.height + 20) bursts.splice(index, 1);
    }
    fireworkContext.globalAlpha = 1;
    if (bursts.length) requestAnimationFrame(animateFireworks);
  }

  function openExperience() {
    if (experienceOpened) return;
    experienceOpened = true;
    launchConfetti();
    experience.classList.add("is-visible");
    experience.setAttribute("aria-hidden", "false");
    welcome.classList.add("is-dismissed");
    controls.classList.add("is-visible");
    announcement.textContent = "Your birthday surprise is ready. Happy Birthday, Gulammustufa!";
    window.setTimeout(() => {
      welcome.hidden = true;
      document.getElementById("home").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    }, reducedMotion ? 0 : 550);
  }

  function createMusic() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      musicState.textContent = "Unavailable";
      musicToggle.setAttribute("aria-label", "Birthday music is unavailable in this browser");
      musicToggle.disabled = true;
      return;
    }
    audioContext = audioContext || new AudioContext();
    const chords = [
      [261.63, 329.63, 392],
      [220, 261.63, 329.63],
      [174.61, 220, 261.63],
      [196, 246.94, 293.66]
    ];
    let chordIndex = 0;
    const playChord = () => {
      if (!musicPlaying || audioContext.state !== "running") return;
      const now = audioContext.currentTime;
      chords[chordIndex % chords.length].forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(index === 0 ? 0.022 : 0.011, now + 0.9);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start(now);
        oscillator.stop(now + 3.5);
      });
      chordIndex += 1;
      musicTimer = window.setTimeout(playChord, 3200);
    };
    playChord();
  }

  async function toggleMusic() {
    if (!musicPlaying) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) {
        musicState.textContent = "Unavailable";
        return;
      }
      audioContext = audioContext || new AudioContext();
      try {
        await audioContext.resume();
      } catch (error) {
        console.error("Could not start birthday music:", error);
        musicState.textContent = "Tap to retry";
        return;
      }
      musicPlaying = true;
      createMusic();
      musicState.textContent = "Music on";
      musicToggle.setAttribute("aria-pressed", "true");
      musicToggle.setAttribute("aria-label", "Turn birthday music off");
      return;
    }
    musicPlaying = false;
    window.clearTimeout(musicTimer);
    if (audioContext) {
      try {
        await audioContext.suspend();
      } catch (error) {
        console.error("Could not pause birthday music:", error);
      }
    }
    musicState.textContent = "Music off";
    musicToggle.setAttribute("aria-pressed", "false");
    musicToggle.setAttribute("aria-label", "Turn birthday music on");
  }

  function scheduleFirework() {
    if (!finaleVisible || document.visibilityState === "hidden") return;
    const bounds = fireworkCanvas.getBoundingClientRect();
    fireworkBurst(Math.random() * bounds.width, 30 + Math.random() * bounds.height * 0.36);
    fireworkTimer = window.setTimeout(scheduleFirework, 1000 + Math.random() * 1500);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.target.id === "finale") {
        finaleVisible = entry.isIntersecting;
        if (!finaleVisible) window.clearTimeout(fireworkTimer);
        else if (!reducedMotion && !finaleStarted) {
          finaleStarted = true;
          window.setTimeout(scheduleFirework, 500);
        }
      }
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in-view");
      }
    });
  }, { threshold: 0.13 });

  document.querySelectorAll(".reveal, .finale").forEach((element) => observer.observe(element));
  surpriseButton.addEventListener("click", openExperience);
  musicToggle.addEventListener("click", toggleMusic);
  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" }));
  window.addEventListener("scroll", () => {
    const currentScroll = window.scrollY;
    if (experienceOpened) {
      controls.classList.add("is-visible");
      backToTop.classList.toggle("is-visible", currentScroll > window.innerHeight * 0.35);
    }
  }, { passive: true });
  window.addEventListener("resize", () => {
    window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(resizeCanvases);
  }, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && finaleVisible && !reducedMotion) scheduleFirework();
    if (!musicPlaying || !audioContext) return;
    if (document.visibilityState === "hidden") audioContext.suspend().catch((error) => console.error("Could not pause birthday music:", error));
    else audioContext.resume().catch((error) => console.error("Could not resume birthday music:", error));
  });
  document.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const glow = document.querySelector(".cursor-glow");
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
  }, { passive: true });

  resizeCanvases();
  requestAnimationFrame(animateSky);
})();
