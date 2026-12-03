(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Accessible mobile navigation.
  const menu = $('.menu');
  const links = $('.links');
  if (menu && links) {
    menu.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      menu.textContent = open ? '×' : '☰';
    });
    $$('.links a').forEach(link => link.addEventListener('click', () => {
      links.classList.remove('open');
      menu.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-label', 'Open navigation');
      menu.textContent = '☰';
    }));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && links.classList.contains('open')) {
        links.classList.remove('open');
        menu.setAttribute('aria-expanded', 'false');
        menu.focus();
      }
    });
  }

  // Reveal elements only when motion is allowed; content stays readable without JS.
  const targets = $$('.section-head, .split, .grid3, .step, .content, .contact-grid, .callout');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion && 'IntersectionObserver' in window && targets.length) {
    document.documentElement.classList.add('reveal-ready');
    targets.forEach(el => el.classList.add('reveal'));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    targets.forEach(el => observer.observe(el));
  }

  // Lightweight website assistant. Connect a private endpoint by defining
  // window.AUTHORVEYRA_CHAT_ENDPOINT before site.js is loaded.
  const toggle = $('#av-chat-toggle');
  const panel = $('#av-chat-panel');
  const close = $('#av-chat-close');
  const form = $('#av-chat-form');
  const input = $('#av-chat-input');
  const messages = $('#av-chat-messages');
  if (!toggle || !panel || !form || !input || !messages) return;

  const openChat = open => {
    panel.classList.toggle('open', open);
    panel.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    if (open) window.setTimeout(() => input.focus(), 80);
    else toggle.focus();
  };
  toggle.addEventListener('click', () => openChat(!panel.classList.contains('open')));
  close?.addEventListener('click', () => openChat(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && panel.classList.contains('open')) openChat(false);
  });

  const addMessage = (message, who = 'bot') => {
    const el = document.createElement('div');
    el.className = `av-chat-message ${who}`;
    el.textContent = message;
    messages.appendChild(el);
    messages.scrollTop = messages.scrollHeight;
    return el;
  };
  const localAnswer = question => {
    const q = question.toLowerCase();
    if (/guarantee|promise|sales result/.test(q)) return 'We do not guarantee book sales or specific commercial results. We examine the book, its positioning, reader fit and discovery opportunities, then explain a practical strategy based on what the evidence supports.';
    if (/price|cost|fee|how much/.test(q)) return 'The investment depends on your goal, the book’s current position and the scope of work required. We first understand the situation, then explain the recommended scope and cost before anything begins.';
    if (/help|service|what do you do|book/.test(q)) return 'AuthorVeyra Global is a publishing strategy company. We investigate challenges around book positioning, reader discovery, author visibility and wider publishing direction. We start with the book and your goal rather than asking you to choose from a fixed service list.';
    if (/contact|next|enquiry|start/.test(q)) return 'Share your book title or link, what you want to achieve and the main challenge you are facing through the contact page. The team can review the context before recommending a direction.';
    if (/publisher|traditional|self.?publish/.test(q)) return 'We consider your current publishing route and the opportunities or constraints that come with it. Our starting point is understanding your specific book and publishing situation.';
    return 'Thank you for sharing that. The best next step is to tell us about your book, your goal and what is currently getting in the way. You can share those details through the contact page.';
  };
  async function answer(question) {
    const endpoint = window.AUTHORVEYRA_CHAT_ENDPOINT;
    if (!endpoint) return localAnswer(question);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question, page: window.location.pathname })
      });
      if (!response.ok) throw new Error('Assistant unavailable');
      const data = await response.json();
      return data.reply || data.message || localAnswer(question);
    } catch (_) {
      return 'The assistant service is temporarily unavailable. Please use the contact page and the team will review your enquiry.';
    }
  }
  async function submitQuestion(value) {
    const question = value.trim();
    if (!question) return;
    addMessage(question, 'user');
    input.value = '';
    const waiting = addMessage('One moment…');
    waiting.textContent = await answer(question);
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    submitQuestion(input.value);
  });
  $$('.av-chat-suggestions button').forEach(button => {
    button.addEventListener('click', () => submitQuestion(button.dataset.question || button.textContent));
  });
})();
