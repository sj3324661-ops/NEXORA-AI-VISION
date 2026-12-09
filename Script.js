
let cameraStream = null;

function showPage(pageName) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  document.getElementById(pageName).classList.add("active");

  if (pageName !== "vision") {
    stopCamera();
  }

  if (pageName === "history") {
    updateHistory();
  }
}

function sendMessage() {
  const input = document.getElementById("question");
  const messages = document.getElementById("messages");

  const question = input.value.trim();

  if (!question) return;

  const userMessage = document.createElement("p");
  userMessage.className = "user";
  userMessage.textContent = "तुम: " + question;

  messages.appendChild(userMessage);

  const reply = document.createElement("p");
  reply.className = "bot";
  reply.textContent =
    "🤖 मैं NEXORA AI हूँ। मेरा AI दिमाग अभी कनेक्ट नहीं हुआ है।";

  messages.appendChild(reply);

  let history = JSON.parse(
    localStorage.getItem("nexoraHistory") || "[]"
  );

  history.push(question);
  localStorage.setItem("nexoraHistory", JSON.stringify(history));

  input.value = "";
  messages.scrollTop = messages.scrollHeight;
}

document.getElementById("question")
  .addEventListener("keydown", function(event) {
    if (event.key === "Enter") sendMessage();
  });

async function startCamera() {
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false
    });

    document.getElementById("camera").srcObject = cameraStream;
    document.getElementById("visionStatus").textContent =
      "Camera चालू है।";

  } catch (error) {
    document.getElementById("visionStatus").textContent =
      "Camera नहीं खुला। Permission और HTTPS जाँचें।";
  }
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }

  const video = document.getElementById("camera");
  if (video) video.srcObject = null;
}

function startCall() {
  document.getElementById("callStatus").textContent =
    "अभी AI Live Call सेवा कनेक्ट नहीं है।";

  alert("Live AI Call के लिए अगला चरण: AI Voice और Video सेवा जोड़ना।");
}

function endCall() {
  document.getElementById("callStatus").textContent =
    "Call बंद है।";
}

function updateHistory() {
  const history = JSON.parse(
    localStorage.getItem("nexoraHistory") || "[]"
  );

  const list = document.getElementById("historyList");

  list.innerHTML = "";

  if (history.length === 0) {
    list.textContent = "अभी कोई पुरानी बातचीत नहीं है।";
    return;
  }

  history.slice().reverse().forEach(item => {
    const p = document.createElement("p");
    p.className = "bot";
    p.textContent = "💬 " + item;
    list.appendChild(p);
  });
}
