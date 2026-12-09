
const API_BASE = "";

// ELEMENTS
const messages = document.getElementById("messages");
const questionInput = document.getElementById("question");
const photoInput = document.getElementById("photoInput");

let cameraStream = null;
let selectedPhoto = null;
let recognition = null;

// SAFE LOCAL STORAGE
function readStorage(key, fallback = []) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

// PAGE NAVIGATION
function showPage(pageName) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  const page = document.getElementById(pageName);
  if (page) page.classList.add("active");

  if (pageName === "history") showHistory();
  if (pageName === "memory") showMemories();
}

// CHAT HISTORY
function saveHistory(text, sender) {
  const history = readStorage("nexoraHistory");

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

function addMessage(text, sender) {
  const message = document.createElement("p");
  message.className = sender;
  message.textContent =
    (sender === "bot" ? "🤖 " : "तुम: ") + text;

  messages.appendChild(message);
  messages.scrollTop = messages.scrollHeight;

  saveHistory(text, sender);
}

// CHAT WITH AI
async function sendMessage() {
  const question = questionInput.value.trim();
  if (!question) return;

  addMessage(question, "user");
  questionInput.value = "";

  const loading = document.createElement("p");
  loading.className = "bot";
  loading.textContent = "🤖 NEXORA सोच रहा है...";
  messages.appendChild(loading);

  const memories = readStorage("nexoraMemory");
  const memoryText = memories.join("\n").slice(0, 3000);
  const language = document.getElementById("language").value;

  try {
    const response = await fetch(API_BASE + "/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        question,
        memory: memoryText,
        language
      })
    });

    const data = await response.json();
    loading.remove();

    if (!response.ok) {
      throw new Error(data.error || "AI Server Error");
    }

    const answer = data.answer || "जवाब नहीं मिला।";
    addMessage(answer, "bot");

    if (document.getElementById("voiceReply").checked) {
      speakText(answer);
    }

  } catch (error) {
    loading.remove();
    addMessage("AI से कनेक्शन नहीं हो पाया: " + error.message, "bot");
  }
}

// ENTER KEY
questionInput.addEventListener("keydown", event => {
  if (event.key === "Enter") sendMessage();
});

// VOICE INPUT
function startVoice() {
  const Recognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  const status = document.getElementById("voiceStatus");

  if (!Recognition) {
    status.textContent =
      "इस ब्राउज़र में Voice Typing उपलब्ध नहीं है।";
    return;
  }

  if (recognition) {
    try { recognition.stop(); } catch {}
  }

  recognition = new Recognition();

  const language = document.getElementById("language").value;
  recognition.lang = language === "en" ? "en-US" : "hi-IN";
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    status.textContent = "🎤 सुन रहा हूँ...";
  };

  recognition.onresult = event => {
    const spokenText = event.results[0][0].transcript;
    questionInput.value = spokenText;
    status.textContent = "आवाज़ समझ आ गई।";
    sendMessage();
  };

  recognition.onerror = event => {
    status.textContent = "Voice Error: " + event.error;
  };

  recognition.onend = () => {
    if (status.textContent === "🎤 सुन रहा हूँ...") {
      status.textContent = "Voice बंद हो गई।";
    }
  };

  recognition.start();
}

// VOICE OUTPUT
function speakText(text) {
  if (!window.speechSynthesis) return;

  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);
  const language = document.getElementById("language").value;

  if (language === "en") {
    speech.lang = "en-US";
  } else if (language === "hi") {
    speech.lang = "hi-IN";
  } else {
    speech.lang = /[\u0900-\u097F]/.test(text) ? "hi-IN" : "en-US";
  }

  speech.rate = 0.95;
  window.speechSynthesis.speak(speech);
}

function stopSpeaking() {
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

// MEMORY
function saveMemory() {
  const input = document.getElementById("memoryInput");
  const value = input.value.trim();

  if (!value) {
    alert("पहले कोई बात लिखो।");
    return;
  }

  const memories = readStorage("nexoraMemory");

  if (memories.includes(value)) {
    alert("यह Memory पहले से सेव है।");
    return;
  }

  memories.push(value);
  localStorage.setItem("nexoraMemory", JSON.stringify(memories));

  input.value = "";
  showMemories();
  alert("Memory सेव हो गई 💚");
}

function showMemories() {
  const list = document.getElementById("memoryList");
  const memories = readStorage("nexoraMemory");

  list.innerHTML = "";

  if (!memories.length) {
    list.textContent = "अभी कोई Memory सेव नहीं है।";
    return;
  }

  memories.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "memory-item";

    const text = document.createElement("span");
    text.textContent = item;

    const remove = document.createElement("button");
    remove.textContent = "✕";
    remove.className = "delete-btn";
    remove.onclick = () => deleteMemory(index);

    row.append(text, remove);
    list.appendChild(row);
  });
}

function deleteMemory(index) {
  const memories = readStorage("nexoraMemory");
  memories.splice(index, 1);
  localStorage.setItem("nexoraMemory", JSON.stringify(memories));
  showMemories();
}

// HISTORY
function showHistory() {
  const list = document.getElementById("historyList");
  const history = readStorage("nexoraHistory");

  list.innerHTML = "";

  if (!history.length) {
    list.textContent = "अभी कोई पुरानी बातचीत नहीं है।";
    return;
  }

  history.slice().reverse().forEach(item => {
    const row = document.createElement("p");
    row.className = item.sender === "user" ? "user" : "bot";
    row.textContent =
      (item.sender === "user" ? "तुम: " : "NEXORA: ") +
      item.text + " (" + item.time + ")";
    list.appendChild(row);
  });
}

function clearHistory() {
  if (!confirm("क्या पूरी Chat History हटानी है?")) return;

  localStorage.removeItem("nexoraHistory");
  showHistory();
}

// IMAGE COMPRESSION
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const canvas = document.createElement("canvas");
        const maxSize = 1200;

        const scale = Math.min(
          1,
          maxSize / Math.max(image.width, image.height)
        );

        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        const ctx = canvas.getContext("2d");
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };

      image.onerror = () => reject(new Error("फोटो खुल नहीं पाई।"));
      image.src = reader.result;
    };

    reader.onerror = () => reject(new Error("फोटो पढ़ी नहीं जा सकी।"));
    reader.readAsDataURL(file);
  });
}

// SELECT PHOTO
photoInput.addEventListener("change", async () => {
  const file = photoInput.files[0];
  const status = document.getElementById("visionStatus");

  if (!file) return;

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    status.textContent = "JPG, PNG या WEBP फोटो चुनें।";
    photoInput.value = "";
    return;
  }

  if (file.size > 8 * 1024 * 1024) {
    status.textContent = "फोटो 8 MB से छोटी होनी चाहिए।";
    photoInput.value = "";
    return;
  }

  try {
    status.textContent = "फोटो तैयार हो रही है...";
    selectedPhoto = await compressImage(file);

    document.getElementById("photoPreview").src = selectedPhoto;
    document.getElementById("photoPreview").style.display = "block";
    status.textContent = "फोटो तैयार है। अब पहचान कर सकते हो।";

  } catch (error) {
    status.textContent = error.message;
  }
});

// SEND IMAGE TO GEMINI
async function askVision(imageData, prompt, outputElement) {
  const status = document.getElementById("visionStatus");

  if (outputElement) {
    outputElement.textContent = "🤖 NEXORA फोटो देख रहा है...";
  }

  if (status) status.textContent = "AI फोटो का विश्लेषण कर रहा है...";

  try {
    const parts = imageData.split(",");
    if (parts.length !== 2) {
      throw new Error("फोटो का डेटा सही नहीं है।");
    }

    const mimeMatch = parts[0].match(/data:(image\/[a-zA-Z0-9.+-]+);base64/);
    if (!mimeMatch) throw new Error("फोटो का प्रकार सही नहीं है।");

    const response = await fetch(API_BASE + "/api/vision", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        imageBase64: parts[1],
        mimeType: mimeMatch[1],
        prompt
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Vision AI Error");
    }

    if (outputElement) outputElement.textContent = "🤖 " + data.answer;
    if (status) status.textContent = "फोटो का विश्लेषण पूरा हुआ।";

    return data.answer;

  } catch (error) {
    if (outputElement) {
      outputElement.textContent = "समस्या: " + error.message;
    }

    if (status) status.textContent = "Vision Error: " + error.message;
    throw error;
  }
}

// PHOTO ANALYSIS
async function analyzePhoto() {
  if (!selectedPhoto) {
    alert("पहले फोटो चुनो।");
    return;
  }

  const prompt =
    document.getElementById("visionQuestion").value.trim() ||
    "इस फोटो में क्या दिखाई दे रहा है? हिंदी में बताओ।";

  try {
    await askVision(
      selectedPhoto,
      prompt,
      document.getElementById("visionResult")
    );
  } catch {}
}

// CAMERA
async function startCamera() {
  const status = document.getElementById("visionStatus");

  try {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("इस ब्राउज़र में कैमरा सुविधा उपलब्ध नहीं है।");
    }

    if (!cameraStream) {
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false
      });
    }

    const video = document.getElementById("callCamera");
    if (video) video.srcObject = cameraStream;

    if (status) status.textContent = "Camera चालू है।";

  } catch (error) {
    if (status) status.textContent = "Camera Error: " + error.message;
    throw error;
  }
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }

  ["callCamera"].forEach(id => {
    const video = document.getElementById(id);
    if (video) video.srcObject = null;
  });
}

// VIDEO CALL SCREEN
async function startCall() {
  const status = document.getElementById("callStatus");

  try {
    await startCamera();
    status.textContent =
      "Camera चालू है। तस्वीर दिखाने के लिए नीचे बटन दबाओ।";
  } catch (error) {
    status.textContent = error.message;
  }
}

async function captureCallFrame() {
  const video = document.getElementById("callCamera");
  const answer = document.getElementById("callAnswer");

  if (!cameraStream || !video.videoWidth) {
    alert("पहले Start Camera दबाओ।");
    return;
  }

  const canvas = document.createElement("canvas");
  const maxSize = 1200;
  const scale = Math.min(
    1,
    maxSize / Math.max(video.videoWidth, video.videoHeight)
  );

  canvas.width = Math.round(video.videoWidth * scale);
  canvas.height = Math.round(video.videoHeight * scale);

  canvas.getContext("2d").drawImage(
    video, 0, 0, canvas.width, canvas.height
  );

  const imageData = canvas.toDataURL("image/jpeg", 0.75);

  try {
    const result = await askVision(
      imageData,
      "इस कैमरे की तस्वीर में क्या दिखाई दे रहा है? हिंदी में बताओ।",
      answer
    );

    speakText(result);
  } catch {}
}

function endCall() {
  stopCamera();
  document.getElementById("callStatus").textContent = "Camera बंद हो गया।";
  document.getElementById("callAnswer").textContent = "";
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

// START
showMemories();
checkBackend();
console.log("NEXORA AI VISION Ready 💚");
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/service-worker.js")
      .then(() => console.log("NEXORA PWA Ready 💚"))
      .catch(error => console.log("PWA Error:", error));
  });
}
