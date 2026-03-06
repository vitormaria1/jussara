const responses = [
  {
    match: /(mei|microempreendedor)/i,
    text: "Para MEI, os tributos são recolhidos no DAS mensal. É importante também entregar a DASN-SIMEI anual e manter o controle de faturamento para não ultrapassar o limite da categoria.",
  },
  {
    match: /(simples|anexo)/i,
    text: "No Simples Nacional, a empresa paga os tributos em guia única (DAS). A alíquota depende do anexo, faturamento acumulado e, em alguns casos, do fator R.",
  },
  {
    match: /(folha|sal[aá]rio|funcion[áa]rio)/i,
    text: "Na folha de pagamento, os principais pontos são INSS, FGTS, IRRF e envio correto do eSocial. Também é essencial observar convenções coletivas e prazos de pagamento.",
  },
  {
    match: /(imposto|tributo|irpj|csll|pis|cofins|icms|iss)/i,
    text: "O regime tributário define quais impostos incidem e como serão apurados. Uma boa estratégia é revisar periodicamente o enquadramento para evitar pagamento indevido.",
  },
];

const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const messages = document.getElementById("messages");
const voiceButton = document.getElementById("voice-button");

function appendMessage(content, className) {
  const item = document.createElement("li");
  item.className = `message ${className}`;
  item.textContent = content;
  messages.appendChild(item);
  messages.scrollTop = messages.scrollHeight;
}

function getAssistantReply(question) {
  const found = responses.find((entry) => entry.match.test(question));
  if (found) {
    return found.text;
  }

  return "Posso te ajudar com esse tema! Para um direcionamento preciso, me conte o tipo de empresa, regime tributário atual e sua dúvida específica.";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const question = input.value.trim();

  if (!question) {
    return;
  }

  appendMessage(question, "user-message");
  appendMessage(getAssistantReply(question), "assistant-message");
  input.value = "";
  input.focus();
});

const speechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (speechRecognition) {
  const recognition = new speechRecognition();
  recognition.lang = "pt-BR";
  recognition.interimResults = false;

  voiceButton.addEventListener("click", () => {
    const isPressed = voiceButton.getAttribute("aria-pressed") === "true";
    if (isPressed) {
      recognition.stop();
      return;
    }

    voiceButton.setAttribute("aria-pressed", "true");
    voiceButton.textContent = "🎤 Ouvindo...";
    recognition.start();
  });

  recognition.addEventListener("result", (event) => {
    const transcript = event.results[0][0].transcript;
    input.value = transcript;
    input.focus();
  });

  recognition.addEventListener("end", () => {
    voiceButton.setAttribute("aria-pressed", "false");
    voiceButton.textContent = "🎤 Comando de voz";
  });
} else {
  voiceButton.disabled = true;
  voiceButton.title = "Seu navegador não suporta comando de voz.";
  voiceButton.textContent = "🎤 Comando de voz indisponível";
}
