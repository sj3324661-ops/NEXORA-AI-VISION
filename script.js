
const API_BASE = "";

// PAGE NAVIGATION
function showPage(pageName) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  const page = document.getElementById(pageName);
  if (page) page.classList.add("active");

  if (pageName === "history") {
    showHistory();
  }
}

// CHAT ELEMENTS
const messages = document.getElementById("messages");
const questionInput = document.getElementById("question");

// ADD CHAT MESSAGE
function addMessage(text, sender) {
  const message = document.createElement("p");
  message.className = sender;
  message.textContent = (sender === "bot" ? "🤖 " : "तुम: ") + text;

  messages.appendChild(message);
  messages.scrollTop = messages.scrollHeight;

  saveHistory(text, sender);
}

// SAVE HISTORY
function saveHistory(text, sender) {
  let history = JSON.parse(
    localStorage.getItem("nexoraHistory") || "[]"
  );

  history.push({
    text,
    sender,
    time: new Date().toLocaleString("hi-IN")
  });

  localStorage.setItem(
    "nexoraHistory",
    JSON.stringify(history.slice(-100))
  );
}

// SEND MESSAGE TO AI
async function sendMessage() {
  const question = questionInput.value.trim();

  if (!question) return;

  addMessage(question, "user");
  questionInput.value = "";

  const loading = document.createElement("p");
  loading.className = "bot";
  loading.textContent = "🤖 NEXORA सोच रहा है...";
  messages.appendChild(loading);

  try {
    const response = await fetch(API_BASE + "/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ question })
    });

    const data = await response.json();
    loading.remove();

    if (!response.ok) {
      throw new Error(data.error || "AI Server Error");
    }

    addMessage(data.answer || "जवाब नहीं मिला।", "bot");

  } catch (error) {
    loading.remove();
    addMessage(
      "AI से कनेक्शन नहीं हो पाया। " + error.message,
      "bot"
    );
  }
}

// ENTER KEY
questionInput.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    sendMessage();
  }
});

// CHAT HISTORY
function showHistory() {
  const historyList = document.getElementById("historyList");

  const history = JSON.parse(
    localStorage.getItem("nexoraHistory") || "[]"
  );

  historyList.innerHTML = "";

  if (history.length === 0) {
    historyList.textContent = "अभी कोई पुरानी बातचीत नहीं है।";
    return;
  }

  history.forEach(item => {
    const row = document.createElement("p");
    row.textContent =
      (item.sender === "user" ? "तुम: " : "NEXORA: ") +
      item.text + " (" + item.time + ")";
    historyList.appendChild(row);
  });
}

// CAMERA
let cameraStream = null;

async function startCamera() {
  const video = document.getElementById("camera");
  const status = document.getElementById("visionStatus");

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false
    });

    video.srcObject = cameraStream;
    status.textContent = "Camera चालू है।";

  } catch (error) {
    status.textContent = "Camera शुरू नहीं हुआ: " + error.message;
  }
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }

  document.getElementById("camera").srcObject = null;
  document.getElementById("visionStatus").textContent =
    "Camera बंद है।";
}

// LIVE CALL - BASIC CAMERA + VOICE
function startCall() {
  const status = document.getElementById("callStatus");
  status.textContent = "कॉल शुरू हो रही है...";

  startCamera().then(() => {
    status.textContent = cameraStream
      ? "Camera चालू है। Voice feature अभी basic है।"
      : "Camera connect नहीं हुआ।";
  });
}

function endCall() {
  stopCamera();
  document.getElementById("callStatus").textContent =
    "Call बंद हो गई।";
}

// VOICE INPUT
function startVoice() {
  const Recognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!Recognition) {
    alert("Voice typing इस browser में उपलब्ध नहीं है।");
    return;
  }

  const recognition = new Recognition();
  recognition.lang = "hi-IN";

  recognition.onresult = function(event) {
    questionInput.value = event.results[0][0].transcript;
    sendMessage();
  };

  recognition.start();
}

// SPEAK ANSWER
function speakText(text) {
  if (!window.speechSynthesis) return;

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "hi-IN";

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(speech);
}

// BACKEND STATUS
async function checkBackend() {
  try {
    const response = await fetch("/api/status");
    const data = await response.json();
    console.log("NEXORA:", data);
  } catch (error) {
    console.log("Backend connection error:", error);
  }
}

checkBackend();
console.log("NEXORA AI VISION Ready 💚");
