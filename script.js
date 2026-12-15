import { FilesetResolver, HandLandmarker } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";

const canvas = document.querySelector("#game-canvas");
const ctx = canvas.getContext("2d");
const video = document.querySelector("#camera");
const scoreEl = document.querySelector("#score");
const timeEl = document.querySelector("#time");
const statusEl = document.querySelector("#status");
const introPanel = document.querySelector("#intro-panel");
const loadingPanel = document.querySelector("#loading-panel");
const resultPanel = document.querySelector("#result-panel");
const startButton = document.querySelector("#start-button");
const restartButton = document.querySelector("#restart-button");

let handLandmarker;
let cameraStream;
let running = false;
let score = 0;
let timeLeft = 30;
let lastSpawn = 0;
let lastFrame = 0;
let lastVideoTime = -1;
let cursor = null;
let pinching = false;
let balls = [];
let animationId;
let timerId;

const COLORS = ["#ffcb6b", "#ff7f9d", "#77d9c4", "#9da9ff", "#c99cff"];

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

async function prepareCameraAndModel() {
  startButton.disabled = true;
  introPanel.classList.add("hidden");
  loadingPanel.classList.remove("hidden");
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false
    });
    video.srcObject = cameraStream;
    await new Promise(resolve => {
      video.onloadedmetadata = resolve;
    });
    await video.play();

    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
    );
    handLandmarker = await HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
        delegate: "GPU"
      },
      runningMode: "VIDEO",
      numHands: 1
    });
    loadingPanel.classList.add("hidden");
    beginGame();
  } catch (error) {
    console.error(error);
    loadingPanel.classList.add("hidden");
    introPanel.classList.remove("hidden");
    startButton.disabled = false;
    statusEl.textContent = "카메라 또는 손 인식 준비 실패";
    alert("카메라 권한을 확인하고 HTTPS 환경에서 다시 시도해 주세요.");
  }
}

function beginGame() {
  score = 0;
  timeLeft = 30;
  balls = [];
  cursor = null;
  pinching = false;
  lastSpawn = 0;
  scoreEl.textContent = score;
  timeEl.textContent = timeLeft;
  statusEl.textContent = "손을 화면에 보여주세요";
  resultPanel.classList.add("hidden");
  running = true;
  lastFrame = performance.now();
  animationId = requestAnimationFrame(gameLoop);
  clearInterval(timerId);
  timerId = setInterval(() => {
    if (!running) return;
    timeLeft -= 1;
    timeEl.textContent = timeLeft;
    if (timeLeft <= 0) endGame();
  }, 1000);
}

function endGame() {
  running = false;
  cancelAnimationFrame(animationId);
  clearInterval(timerId);
  document.querySelector("#final-score").textContent = score;
  resultPanel.classList.remove("hidden");
  statusEl.textContent = "게임 종료";
}

function detectHand() {
  if (!handLandmarker || video.readyState < 2) return;
  if (video.currentTime === lastVideoTime) return;
  lastVideoTime = video.currentTime;
  const result = handLandmarker.detectForVideo(video, performance.now());
  const landmarks = result.landmarks?.[0];
  if (!landmarks) {
    cursor = null;
    pinching = false;
    statusEl.textContent = "손을 화면에 보여주세요";
    return;
  }
  const indexTip = landmarks[8];
  const thumbTip = landmarks[4];
  const x = (1 - indexTip.x) * canvas.clientWidth;
  const y = indexTip.y * canvas.clientHeight;
  cursor = { x, y };
  const dx = indexTip.x - thumbTip.x;
  const dy = indexTip.y - thumbTip.y;
  const distance = Math.hypot(dx, dy);
  pinching = distance < 0.055;
  statusEl.textContent = pinching ? "잡기!" : "손 인식 중";
}

function spawnBall(now) {
  if (now - lastSpawn < 850) return;
  lastSpawn = now;
  const w = canvas.clientWidth;
  balls.push({
    x: 30 + Math.random() * Math.max(1, w - 60),
    y: -24,
    radius: 13 + Math.random() * 10,
    speed: 105 + Math.random() * 90,
    color: COLORS[Math.floor(Math.random() * COLORS.length)]
  });
}

function update(dt, now) {
  spawnBall(now);
  const h = canvas.clientHeight;
  const w = canvas.clientWidth;
  for (const ball of balls) {
    ball.y += ball.speed * dt;
    if (pinching && cursor) {
      const distance = Math.hypot(cursor.x - ball.x, cursor.y - ball.y);
      if (distance < ball.radius + 24) {
        ball.caught = true;
        score += 1;
        scoreEl.textContent = score;
      }
    }
  }
  balls = balls.filter(ball => !ball.caught && ball.y < h + 40 && ball.x > -40 && ball.x < w + 40);
}

function draw() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  ctx.clearRect(0, 0, w, h);

  ctx.save();
  ctx.strokeStyle = "#ffffff0c";
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 48) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 0; y < h; y += 48) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
  ctx.restore();

  for (const ball of balls) {
    ctx.beginPath();
    ctx.shadowColor = ball.color;
    ctx.shadowBlur = 18;
    ctx.fillStyle = ball.color;
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.fillStyle = "#ffffff70";
    ctx.arc(ball.x - ball.radius * .3, ball.y - ball.radius * .3, ball.radius * .22, 0, Math.PI * 2);
    ctx.fill();
  }

  if (cursor) {
    ctx.beginPath();
    ctx.lineWidth = 3;
    ctx.strokeStyle = pinching ? "#7fffd4" : "#ffffff";
    ctx.fillStyle = pinching ? "#7fffd455" : "#ffffff22";
    ctx.arc(cursor.x, cursor.y, pinching ? 22 : 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.fillStyle = "#ffffff";
    ctx.arc(cursor.x, cursor.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function gameLoop(now) {
  if (!running) return;
  const dt = Math.min((now - lastFrame) / 1000, 0.04);
  lastFrame = now;
  detectHand();
  update(dt, now);
  draw();
  animationId = requestAnimationFrame(gameLoop);
}

startButton.addEventListener("click", prepareCameraAndModel);
restartButton.addEventListener("click", beginGame);

window.addEventListener("beforeunload", () => {
  if (cameraStream) cameraStream.getTracks().forEach(track => track.stop());
  if (handLandmarker) handLandmarker.close();
});