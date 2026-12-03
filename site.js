(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];

  // Accessible mobile navigation.
  const menu = $('.menu');
  const links = $('.links');
  if (menu && links) {
    // Replace legacy inline toggles so the menu is never toggled twice.
    menu.removeAttribute('onclick');
    menu.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
    });
    $$('.links a').forEach(a => a.addEventListener('click', () => {
      links.classList.remove('open'); menu.setAttribute('aria-expanded','false');
    }));
  }

  // Gentle reveal on scroll; content remains visible if motion is reduced or JS is unavailable.
  const revealTargets = $$('.section-head, .split, .grid3, .step, .content, .contact-grid, .callout');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('reveal-ready');
    revealTargets.forEach(el => el.classList.add('reveal'));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
      });
    }, {threshold: .12});
    revealTargets.forEach(el => observer.observe(el));
  }

  // Website guide. Configure window.AUTHORVEYRA_CHAT_ENDPOINT to connect a private AI endpoint.
  const toggle = $('#av-chat-toggle'), panel = $('#av-chat-panel'), close = $('#av-chat-close');
  const form = $('#av-chat-form'), input = $('#av-chat-input'), messages = $('#av-chat-messages');
  if (!toggle || !panel || !form || !input || !messages) return;
  const openChat = (open) => {
    panel.classList.toggle('open', open);
    panel.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    if (open) setTimeout(() => input.focus(), 80);
  };
  toggle.addEventListener('click', () => openChat(!panel.classList.contains('open')));
  close?.addEventListener('click', () => openChat(false));

  const addMessage = (text, who='bot') => {
    const el = document.createElement('div'); el.className = `av-chat-message ${who}`; el.textContent = text;
    messages.appendChild(el); messages.scrollTop = messages.scrollHeight; return el;
  };
  const localAnswer = (q) => {
    const t=q.toLowerCase();
    if (/guarantee|promise|sales result/.test(t)) return 'We do not guarantee book sales or specific commercial results. We examine the book, its positioning, reader fit and discovery opportunities, then explain a practical strategy based on what the evidence supports.';
    if (/price|cost|fee|how much/.test(t)) return 'The investment depends on the author’s goal, the book’s current position and the scope of work required. We first understand the situation, then explain the recommended scope and cost before anything begins.';
    if (/help|service|what do you do|book/.test(t)) return 'AuthorVeyra Global is a publishing strategy company. We investigate challenges around book positioning, reader discovery, author visibility and wider publishing direction. We start with the book and your goal rather than asking you to choose from a fixed service list.';
    if (/contact|next|enquiry|start/.test(t)) return 'The next step is to share your book title or link, what you want to achieve and the main challenge you are facing. Use the contact page and the team can review the context before recommending a direction.';
    if (/publisher|traditional|self.?publish/.test(t)) return 'We consider the author’s current publishing route and the opportunities or constraints that come with it. Our starting point is understanding your specific book and publishing situation.';
    return 'Thank you for sharing that. The best next step is to tell us a little about your book, your goal and what is currently getting in the way. We can then understand the situation before suggesting a direction. You can share those details through the contact page.';
  };
  async function answer(q) {
    const endpoint = window.AUTHORVEYRA_CHAT_ENDPOINT;
    if (endpoint) {
      try {
        const response = await fetch(endpoint, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q, page:location.pathname})});
        if (!response.ok) throw new Error('Assistant service unavailable');
        const data = await response.json();
        return data.reply || data.message || localAnswer(q);
      } catch (_) { return 'I could not reach the assistant service just now. Please use the contact page and the team will review your enquiry.'; }
    }
    return localAnswer(q);
  }
  async function submitQuestion(q) {
    const question=q.trim(); if (!question) return;
    addMessage(question,'user'); input.value='';
    const waiting=addMessage('One moment…','bot');
    const reply=await answer(question); waiting.textContent=reply;
  }
  form.addEventListener('submit', e => {e.preventDefault(); submitQuestion(input.value);});
  $$('.av-chat-suggestions button').forEach(b => b.addEventListener('click', () => submitQuestion(b.dataset.question || b.textContent)));
})();
