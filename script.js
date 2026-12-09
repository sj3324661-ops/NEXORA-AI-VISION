
// =====================================
// NEXORA AI VISION - NEW script.js
// =====================================

const API_BASE = "";

// HTML elements
const chatBox = document.querySelector(
  "#chatMessages, #messages, .chat-messages"
);

const messageInput = document.querySelector(
  "#userInput, #messageInput, #chatInput"
);

const sendButton = document.querySelector(
  "#sendBtn, #sendButton, #sendMessageBtn"
);

// Add a message to the chat screen
function addMessage(text, sender) {
  if (!chatBox) {
    alert("Chat box nahi mila. index.html check karo.");
    return;
  }

  const message = document.createElement("div");
  message.className = "message " + sender;
  message.textContent = text;

  chatBox.appendChild(message);
  chatBox.scrollTop = chatBox.scrollHeight;

  saveChat(text, sender);
}

// Save chat history on this device
function saveChat(text, sender) {
  try {
    const history = JSON.parse(
      localStorage.getItem("nexoraHistory") || "[]"
    );

    history.push({
      text: text,
      sender: sender,
      time: new Date().toLocaleString()
    });

    localStorage.setItem(
      "nexoraHistory",
      JSON.stringify(history.slice(-100))
    );
  } catch (error) {
    console.log("History save error:", error);
  }
}

// Send question to Gemini through Render backend
async function sendMessage() {
  if (!messageInput) {
    alert("Message input nahi mila. index.html check karo.");
    return;
  }

  const question = messageInput.value.trim();

  if (!question) return;

  addMessage(question, "user");
  messageInput.value = "";

  const loading = document.createElement("div");
  loading.className = "message bot";
  loading.textContent = "NEXORA सोच रहा है...";
  chatBox.appendChild(loading);
  chatBox.scrollTop = chatBox.scrollHeight;

  if (sendButton) sendButton.disabled = true;

  try {
    const response = await fetch(API_BASE + "/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        question: question
      })
    });

    const data = await response.json();

    loading.remove();

    if (!response.ok) {
      throw new Error(data.error || "Server error: " + response.status);
    }

    addMessage(
      data.answer || "AI se jawab nahi mila.",
      "bot"
    );

  } catch (error) {
    loading.remove();

    addMessage(
      "माफ करना! AI से कनेक्शन नहीं हो पाया। " +
      error.message,
      "bot"
    );

    console.error("NEXORA error:", error);

  } finally {
    if (sendButton) sendButton.disabled = false;
  }
}

// Send button
if (sendButton) {
  sendButton.addEventListener("click", sendMessage);
}

// Enter key to send
if (messageInput) {
  messageInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      sendMessage();
    }
  });
}

// Check backend status
async function checkBackend() {
  try {
    const response = await fetch(API_BASE + "/api/status");
    const data = await response.json();

    console.log("NEXORA Backend:", data.status);
  } catch (error) {
    console.log("Backend connection failed:", error);
  }
}

// Voice input
function startVoice() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("इस browser में voice typing उपलब्ध नहीं है।");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "hi-IN";
  recognition.start();

  recognition.onresult = function(event) {
    const spokenText = event.results[0][0].transcript;

    if (messageInput) {
      messageInput.value = spokenText;
      sendMessage();
    }
  };

  recognition.onerror = function() {
    alert("आवाज समझने में समस्या हुई। फिर कोशिश करो।");
  };
}

// Read AI answer aloud
function speakText(text) {
  if (!("speechSynthesis" in window)) {
    alert("इस browser में बोलकर सुनाने की सुविधा नहीं है।");
    return;
  }

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "hi-IN";
  speech.rate = 1;

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(speech);
}

// Camera preview
let cameraStream = null;

async function startCamera() {
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false
    });

    const video = document.querySelector(
      "#cameraPreview, #videoPreview, video"
    );

    if (video) {
      video.srcObject = cameraStream;
      video.play();
    } else {
      alert("Camera preview ke liye HTML mein video element chahiye.");
    }

  } catch (error) {
    alert("Camera start nahi hua: " + error.message);
  }
}

// Stop camera
function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }
}

// Start AI call screen
function startCall() {
  alert("NEXORA AI Call screen ready karne ke liye camera aur voice buttons connect karne honge.");
}

// Clear chat
function clearChat() {
  if (!chatBox) return;

  chatBox.innerHTML = "";
  localStorage.removeItem("nexoraHistory");
}

// Load saved history in console
function loadHistory() {
  const history = JSON.parse(
    localStorage.getItem("nexoraHistory") || "[]"
  );

  console.log("NEXORA History:", history);
}

// Start app
checkBackend();
console.log("NEXORA AI VISION loaded successfully!");
