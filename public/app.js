const API_URL = ""; // empty = same domain when deployed
const sessionId = "session_" + Math.random().toString(36).substr(2, 9);

let mediaRecorder;
let audioChunks = [];
let isRecording = false;

const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const micBtn = document.getElementById("mic-btn");
const clearBtn = document.getElementById("clear-btn");

function addMessage(role, content) {
  const div = document.createElement("div");
  div.classList.add("message", role);
  div.textContent = content;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

async function sendMessage(text) {
  if (!text.trim()) return;

  addMessage("user", text);
  userInput.value = "";
  sendBtn.disabled = true;

  addMessage("system", "thinking...");

  try {
    const res = await fetch(`${API_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text, sessionId }),
    });

    const data = await res.json();
    chatBox.removeChild(chatBox.lastChild);

    if (data.reply) {
      addMessage("assistant", data.reply);
    } else {
      addMessage("system", "Error: " + data.error);
    }
  } catch (err) {
    chatBox.removeChild(chatBox.lastChild);
    addMessage("system", "Something went wrong. Try again.");
  }

  sendBtn.disabled = false;
}

// Send on button click
sendBtn.addEventListener("click", () => {
  sendMessage(userInput.value);
});

// Send on Enter key (Shift+Enter for new line)
userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage(userInput.value);
  }
});

// Voice recording
micBtn.addEventListener("click", async () => {
  if (!isRecording) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder = new MediaRecorder(stream);
      audioChunks = [];

      mediaRecorder.ondataavailable = (e) => {
        audioChunks.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
        const formData = new FormData();
        formData.append("audio", audioBlob, "recording.webm");

        addMessage("system", "transcribing...");

        try {
          const res = await fetch(`${API_URL}/transcribe`, {
            method: "POST",
            body: formData,
          });
          const data = await res.json();
          chatBox.removeChild(chatBox.lastChild);

          if (data.text) {
            sendMessage(data.text);
          } else {
            addMessage("system", "Could not transcribe audio.");
          }
        } catch (err) {
          chatBox.removeChild(chatBox.lastChild);
          addMessage("system", "Transcription failed.");
        }

        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorder.start();
      isRecording = true;
      micBtn.classList.add("recording");
      micBtn.textContent = "⏹ Stop";
    } catch (err) {
      addMessage("system", "Microphone access denied.");
    }
  } else {
    mediaRecorder.stop();
    isRecording = false;
    micBtn.classList.remove("recording");
    micBtn.textContent = "🎤 Speak";
  }
});

// Clear chat
clearBtn.addEventListener("click", async () => {
  await fetch(`${API_URL}/clear`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId }),
  });
  chatBox.innerHTML = "";
  addMessage("system", "Conversation cleared.");
});

// Welcome message
addMessage("system", "Ask a coding question or paste code — type or speak!");