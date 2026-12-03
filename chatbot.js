
document.addEventListener("DOMContentLoaded", () => {

  // =====================================
  // AUTHORVEYRA NAVIGATION
  // =====================================

  const menu = document.getElementById("av-menu");
  const navigation = document.getElementById("av-nav");

  if (menu && navigation) {

    menu.addEventListener("click", () => {

      const isOpen = navigation.classList.toggle("is-open");

      menu.setAttribute("aria-expanded", String(isOpen));
      menu.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
      );

    });

    navigation.querySelectorAll("a").forEach(link => {

      link.addEventListener("click", () => {

        navigation.classList.remove("is-open");
        menu.setAttribute("aria-expanded", "false");

      });

    });

  }


  // =====================================
  // COPYRIGHT YEAR
  // =====================================

  const year = document.getElementById("av-year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }


  // =====================================
  // SCROLL REVEAL ANIMATIONS
  // =====================================

  const revealItems = document.querySelectorAll(".av-reveal");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (
    reducedMotion ||
    !("IntersectionObserver" in window)
  ) {

    revealItems.forEach(item => {
      item.classList.add("is-visible");
    });

  } else {

    const observer = new IntersectionObserver((entries, currentObserver) => {

      entries.forEach(entry => {

        if (entry.isIntersecting) {

          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);

        }

      });

    }, {
      threshold: 0.12
    });

    revealItems.forEach(item => observer.observe(item));

  }


  // =====================================
  // HERO VIDEO SOUND
  // =====================================

  const heroVideo = document.getElementById("av-hero-video");
  const soundButton = document.getElementById("av-sound-toggle");
  const soundText = document.getElementById("av-sound-text");
  const soundSymbol = document.getElementById("av-sound-symbol");

  if (heroVideo && soundButton) {

    soundButton.addEventListener("click", async () => {

      if (heroVideo.muted) {

        heroVideo.muted = false;
        heroVideo.volume = 0.35;

        try {

          await heroVideo.play();

          soundButton.setAttribute("aria-pressed", "true");
          soundText.textContent = "Sound on";
          soundSymbol.textContent = "♫";

        } catch (error) {

          heroVideo.muted = true;
          soundText.textContent = "Sound unavailable";

        }

      } else {

        heroVideo.muted = true;

        soundButton.setAttribute("aria-pressed", "false");
        soundText.textContent = "Sound off";
        soundSymbol.textContent = "♫";

      }

    });

  }


  // =====================================
  // AUTHORVEYRA ASSISTANT
  // =====================================

  const launcher = document.getElementById("av-assistant-launcher");
  const panel = document.getElementById("av-chat-panel");
  const closeButton = document.getElementById("av-chat-close");

  const chatForm = document.getElementById("av-chat-form");
  const chatInput = document.getElementById("av-chat-input");
  const chatMessages = document.getElementById("av-chat-messages");
  const suggestions = document.getElementById("av-chat-suggestions");

  if (!launcher || !panel || !chatForm) return;


  // IMPORTANT:
  // This must point to a secure server endpoint that connects
  // to an AI provider. Do not put an API key in this file.

  const AI_ENDPOINT = "/api/assistant";


  // Open assistant

  function openAssistant() {

    panel.classList.add("is-open");
    panel.setAttribute("aria-hidden", "false");
    launcher.setAttribute("aria-expanded", "true");

    setTimeout(() => chatInput?.focus(), 200);

  }


  // Close assistant

  function closeAssistant() {

    panel.classList.remove("is-open");
    panel.setAttribute("aria-hidden", "true");
    launcher.setAttribute("aria-expanded", "false");

  }


  launcher.addEventListener("click", () => {

    if (panel.classList.contains("is-open")) {
      closeAssistant();
    } else {
      openAssistant();
    }

  });


  closeButton?.addEventListener("click", closeAssistant);


  // Add message safely

  function addMessage(text, sender = "bot") {

    const message = document.createElement("div");

    message.className =
      sender === "user"
        ? "av-message av-message-user"
        : "av-message av-message-bot";

    message.textContent = text;

    chatMessages.appendChild(message);

    chatMessages.scrollTop = chatMessages.scrollHeight;

    return message;

  }


  // Temporary loading indicator

  function showTyping() {

    const typing = document.createElement("div");

    typing.className = "av-message av-message-bot";
    typing.textContent = "Thinking...";

    chatMessages.appendChild(typing);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return typing;

  }


  // Send a message to the AI backend

  async function sendToAssistant(message) {

    const response = await fetch(AI_ENDPOINT, {

      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        message: message,
        page: "homepage",
        conversation: "authorveyra"
      })

    });

    if (!response.ok) {
      throw new Error("Assistant service unavailable.");
    }

    const data = await response.json();

    if (!data.reply || typeof data.reply !== "string") {
      throw new Error("Invalid assistant response.");
    }

    return data.reply;

  }


  // Handle messages

  async function handleMessage(message) {

    const cleanMessage = message.trim();

    if (!cleanMessage) return;

    addMessage(cleanMessage, "user");

    if (suggestions) {
      suggestions.style.display = "none";
    }

    const typing = showTyping();

    try {

      const reply = await sendToAssistant(cleanMessage);

      typing.remove();

      addMessage(reply, "bot");

    } catch (error) {

      typing.remove();

      addMessage(
        "I’m unable to connect to the assistant service right now. " +
        "You can still speak directly with AuthorVeyra through the contact page.",
        "bot"
      );

      const contactLink = document.createElement("a");

      contactLink.href = "contact.html";
      contactLink.textContent = "Contact AuthorVeyra →";
      contactLink.className = "av-text-link";

      chatMessages.appendChild(contactLink);

    }

  }


  // Form submission

  chatForm.addEventListener("submit", async event => {

    event.preventDefault();

    const message = chatInput.value.trim();

    if (!message) return;

    chatInput.value = "";

    await handleMessage(message);

  });


  // Suggested questions

  suggestions?.querySelectorAll("button").forEach(button => {

    button.addEventListener("click", () => {

      const question = button.dataset.question;

      if (question) {
        handleMessage(question);
      }

    });

  });


  // Close assistant with Escape

  document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
      closeAssistant();
    }

  });

});
