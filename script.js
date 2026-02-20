const modelsGroq = [
  "llama-3.3-70b-versatile",
  "mixtral-8x7b-32768",
  "llama3-70b-8192",
];
const modelsOpenAI = ["gpt-4o-mini"];
const apiUrl = "http://127.0.0.1:9999/chat";

// Initialize models on page load
window.onload = updateModels;

function updateModels() {
  const provider = document.getElementById("provider").value;
  const modelSelect = document.getElementById("model-name");

  // Clear current options
  modelSelect.innerHTML = "";

  const options = provider === "Groq" ? modelsGroq : modelsOpenAI;

  options.forEach((model) => {
    const opt = document.createElement("option");
    opt.value = model;
    opt.textContent = model;
    modelSelect.appendChild(opt);
  });
}

async function askAgent() {
  const btn = document.getElementById("ask-btn");
  const responseContainer = document.getElementById("response-container");
  const responseBox = document.getElementById("response-box");

  const payload = {
    model_provider: document.getElementById("provider").value,
    model_name: document.getElementById("model-name").value,
    system_prompt:
      document.getElementById("system-prompt").value ||
      "You are a helpful assistant.",
    message: document.getElementById("user-query").value,
    allow_search: document.getElementById("allow-search").checked,
  };

  if (!payload.message.trim()) {
    alert("Please enter a query.");
    return;
  }

  // UI Loading state
  btn.disabled = true;
  btn.textContent = "Thinking...";
  responseContainer.classList.add("hidden");
  responseBox.classList.remove("error-text");

  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    responseContainer.classList.remove("hidden");

    if (data.error) {
      responseBox.textContent = `Error: ${data.error}`;
      responseBox.classList.add("error-text");
    } else {
      responseBox.textContent = data.response;
    }
  } catch (error) {
    responseContainer.classList.remove("hidden");
    responseBox.textContent =
      "Failed to connect to the backend. Make sure FastAPI is running.";
    responseBox.classList.add("error-text");
  } finally {
    // Reset UI
    btn.disabled = false;
    btn.textContent = "Ask Agent!";
  }
}
