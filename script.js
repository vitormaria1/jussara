const STORAGE_KEY = "jussara-chat-history-v2";

const initialAssistantMessage =
  "Olá, eu sou a J.U.S.S.A.R.A. Posso te orientar sobre Simples Nacional, MEI, folha de pagamento, obrigações acessórias, pró-labore, regime tributário e cálculos estimados.";

const baseKnowledge = [
  {
    match: /(simples|anexo|fator r)/i,
    answer:
      "No Simples Nacional, os tributos são pagos no DAS. A alíquota varia pelo anexo e receita acumulada dos últimos 12 meses. Em serviços, o Fator R pode alterar o anexo entre III e V.",
  },
  {
    match: /(mei|microempreendedor|dasn)/i,
    answer:
      "Para MEI, você paga DAS mensal e entrega DASN-SIMEI anual. Também é importante emitir notas quando exigido e acompanhar limite de faturamento para evitar desenquadramento.",
  },
  {
    match: /(folha|esocial|fgts|inss|funcion[áa]rio|rescis[aã]o)/i,
    answer:
      "Na folha, observe eventos no eSocial, cálculo de INSS/FGTS/IRRF, adicionais e prazos. Erros de rubrica ou prazo podem gerar multas e inconsistências previdenciárias.",
  },
  {
    match: /(lucro presumido|lucro real|regime tribut[aá]rio)/i,
    answer:
      "A escolha do regime tributário depende de margem, folha, faturamento, tipo de atividade e créditos possíveis. Uma simulação comparativa anual costuma reduzir riscos e carga tributária.",
  },
  {
    match: /(abrir empresa|cnpj|alvar[aá]|inscri[cç][aã]o)/i,
    answer:
      "Para abrir empresa, defina CNAE, natureza jurídica, regime tributário e viabilidade municipal/estadual. Em seguida, faça registro, CNPJ e licenças conforme atividade.",
  },
];

const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const messages = document.getElementById("messages");
const voiceButton = document.getElementById("voice-button");
const speakToggle = document.getElementById("speak-toggle");
const quickActions = document.getElementById("quick-actions");
const clearHistoryBtn = document.getElementById("clear-history");
const assistantStatus = document.getElementById("assistant-status");

let speechOutputEnabled = false;

function nowTime() {
  return new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function createMessageMarkup(text, role) {
  const item = document.createElement("li");
  item.className = `message ${role === "assistant" ? "assistant-message" : "user-message"}`;
  const content = document.createElement("span");
  content.textContent = text;
  const timestamp = document.createElement("small");
  timestamp.textContent = nowTime();
  item.append(content, timestamp);
  return item;
}

function appendMessage(text, role, save = true) {
  const item = createMessageMarkup(text, role);
  messages.appendChild(item);
  messages.scrollTop = messages.scrollHeight;

  if (save) {
    const history = loadHistory();
    history.push({ text, role });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(-80)));
  }
}

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function renderHistory() {
  const history = loadHistory();

  if (!history.length) {
    appendMessage(initialAssistantMessage, "assistant");
    return;
  }

  history.forEach((entry) => appendMessage(entry.text, entry.role, false));
}

function addTypingIndicator() {
  const item = document.createElement("li");
  item.id = "typing";
  item.className = "typing";
  item.textContent = "J.U.S.S.A.R.A está analisando...";
  messages.appendChild(item);
  messages.scrollTop = messages.scrollHeight;
}

function removeTypingIndicator() {
  const typing = document.getElementById("typing");
  if (typing) {
    typing.remove();
  }
}

function calculateExpression(question) {
  const normalized = question.replace(/,/g, ".").toLowerCase();
  const match = normalized.match(/calcular\s+(\d+(?:\.\d+)?)\s*%\s*(?:de)?\s*(\d+(?:\.\d+)?)/i);

  if (!match) {
    return null;
  }

  const percentage = Number(match[1]);
  const amount = Number(match[2]);

  if (Number.isNaN(percentage) || Number.isNaN(amount)) {
    return null;
  }

  const result = (amount * percentage) / 100;

  return `Cálculo rápido: ${percentage.toFixed(2)}% de R$ ${amount.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} = R$ ${result.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}. Se quiser, posso simular outros cenários.`;
}

function getAssistantReply(question) {
  const calcAnswer = calculateExpression(question);
  if (calcAnswer) {
    return calcAnswer;
  }

  const knowledgeItem = baseKnowledge.find((item) => item.match.test(question));
  if (knowledgeItem) {
    return knowledgeItem.answer;
  }

  return "Entendi sua dúvida. Para te orientar com precisão, informe: tipo de empresa, cidade/estado, faturamento médio mensal e regime atual. Assim te entrego uma resposta mais assertiva.";
}

function speak(text) {
  if (!speechOutputEnabled || !("speechSynthesis" in window)) {
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text.replace(/\*\*/g, ""));
  utterance.lang = "pt-BR";
  utterance.rate = 1;
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}

function processQuestion(question) {
  appendMessage(question, "user");
  assistantStatus.textContent = "Sistema online • analisando pergunta";
  addTypingIndicator();

  window.setTimeout(() => {
    removeTypingIndicator();
    const reply = getAssistantReply(question);
    appendMessage(reply, "assistant");
    speak(reply);
    assistantStatus.textContent = "Sistema online • pronto para atendimento";
  }, 550);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const question = input.value.trim();
  if (!question) return;

  processQuestion(question);
  input.value = "";
  input.focus();
});

quickActions.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) return;
  const question = target.dataset.question;
  if (!question) return;

  processQuestion(question);
});

clearHistoryBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  messages.innerHTML = "";
  appendMessage("Histórico limpo com sucesso. Como posso ajudar agora?", "assistant");
});

speakToggle.addEventListener("click", () => {
  speechOutputEnabled = !speechOutputEnabled;
  speakToggle.setAttribute("aria-pressed", String(speechOutputEnabled));
  speakToggle.textContent = `🔊 Resposta por voz: ${speechOutputEnabled ? "On" : "Off"}`;
});

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.lang = "pt-BR";
  recognition.interimResults = false;

  voiceButton.addEventListener("click", () => {
    const pressed = voiceButton.getAttribute("aria-pressed") === "true";
    if (pressed) {
      recognition.stop();
      return;
    }

    voiceButton.setAttribute("aria-pressed", "true");
    voiceButton.textContent = "🎙️ Ouvindo...";
    recognition.start();
  });

  recognition.addEventListener("result", (event) => {
    const transcript = event.results[0][0].transcript;
    input.value = transcript;
    input.focus();
  });

  recognition.addEventListener("end", () => {
    voiceButton.setAttribute("aria-pressed", "false");
    voiceButton.textContent = "🎙️ Falar";
  });
} else {
  voiceButton.disabled = true;
  voiceButton.textContent = "🎙️ Voz indisponível";
  voiceButton.title = "Seu navegador não suporta reconhecimento de voz.";
}

renderHistory();
