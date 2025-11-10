const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const BACKEND_URL = "http://127.0.0.1:5000/detect";
let ultimaAnomalia = null;

async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
    video.play();

    // checa a cada 2 segundos
    setInterval(detectFrame, 2000);
  } catch (err) {
    console.error("Erro ao acessar a webcam:", err);
  }
}

async function detectFrame() {
  // captura o frame atual
  const tempCanvas = document.createElement("canvas");
  const tempCtx = tempCanvas.getContext("2d");
  tempCanvas.width = canvas.width;
  tempCanvas.height = canvas.height;
  tempCtx.drawImage(video, 0, 0, canvas.width, canvas.height);
  const base64 = tempCanvas.toDataURL("image/jpeg");

  try {
    const res = await fetch(BACKEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: base64 })
    });

    const detections = await res.json();
    const anomalia = detections.find(d => d.class === "garrafa_sem_tampa");

    // só atualiza o canvas se encontrar uma nova anomalia
    if (anomalia) {
      console.warn("⚠️ Nova anomalia detectada:", anomalia.class);
      ultimaAnomalia = anomalia;

      // desenha o frame exato em que a anomalia foi detectada
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const [x1, y1, x2, y2] = anomalia.box;
      ctx.lineWidth = 3;
      ctx.strokeStyle = "red";
      ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);

      // exibe o nome dentro da caixa (sem o texto fixo na tela)
      ctx.fillStyle = "red";
      ctx.font = "16px Arial";
      ctx.fillText(anomalia.class, x1 + 5, y1 - 5);
    }

  } catch (err) {
    console.error("Erro ao enviar frame:", err);
  }
}

startCamera();
