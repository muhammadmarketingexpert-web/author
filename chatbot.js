(function(){
  const panel=document.getElementById('av-chat-panel');
  const toggle=document.getElementById('av-chat-toggle');
  const close=document.getElementById('av-chat-close');
  const form=document.getElementById('av-chat-form');
  const input=document.getElementById('av-chat-input');
  const messages=document.getElementById('av-chat-messages');
  if(!panel||!toggle||!form||!input||!messages)return;
  function openChat(){panel.classList.add('open');panel.setAttribute('aria-hidden','false');toggle.setAttribute('aria-expanded','true');input.focus();}
  function closeChat(){panel.classList.remove('open');panel.setAttribute('aria-hidden','true');toggle.setAttribute('aria-expanded','false');toggle.focus();}
  toggle.addEventListener('click',()=>panel.classList.contains('open')?closeChat():openChat());
  close&&close.addEventListener('click',closeChat);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('open'))closeChat();});
  function addMessage(text,who){const el=document.createElement('div');el.className='av-chat-message '+who;el.textContent=text;messages.appendChild(el);messages.scrollTop=messages.scrollHeight;}
  const answers=[
    {keys:['how do you help','help authors','what do you do','how can you help','services','work with authors'],answer:"AuthorVeyra starts by understanding the author’s goal and the challenge behind it. We examine the book, its presentation, discoverability, intended readership and wider publishing context, then recommend a practical strategy. Any further work is agreed clearly before it begins."},
    {keys:['process','what happens','contact','enquiry','next step','after i contact'],answer:"First, tell us about your book, what you want to achieve and what feels difficult right now. We review the information you share, ask any necessary questions and consider whether we can help. If there is a suitable way forward, we explain the proposed scope, responsibilities, timing and fee before you decide."},
    {keys:['guarantee','guaranteed','sales','revenue','rankings','reviews'],answer:"No. AuthorVeyra does not guarantee sales, revenue, rankings, reviews or audience growth. Our work is intended to improve strategic decisions and the way a book or author is positioned. Results depend on many factors outside any consultancy’s control."},
    {keys:['price','cost','fee','how much','pricing'],answer:"The fee depends on the author’s objective, the complexity of the challenge and the work required. We discuss the situation first and provide a clear proposal before any paid work begins. There is no obligation to proceed after making an enquiry."},
    {keys:['book visibility','discoverability','readers','not selling','not reaching','amazon'],answer:"A book’s visibility can be affected by several connected factors, including audience fit, positioning, categories, keywords, metadata, the product page and the clarity of its reason-to-read. We would need to review the specific book before identifying which factors matter in your case."},
    {keys:['publisher','publishing','distribution','international','market','rights'],answer:"Publishing decisions can involve routes to market, distribution, availability, audience expectations and suitable professional relationships. AuthorVeyra can help examine the requirements and clarify practical next steps. The appropriate approach depends on the book and the markets involved."},
    {keys:['confidential','privacy','share my book','manuscript'],answer:"We treat enquiries and non-public project information with care and use information shared with us to respond to the enquiry or provide agreed work, subject to applicable law and any separate confidentiality agreement. Please do not send passwords, payment details or highly sensitive personal information through this chat."}
  ];
  function reply(q){
    const normalized=q.toLowerCase();
    const match=answers.find(item=>item.keys.some(k=>normalized.includes(k)));
    if(match)return match.answer;
    return "I don’t want to guess or give you an inaccurate answer. If you share a little more context, I may be able to point you in the right direction. For a question about your particular book or author goals, please use the contact page and include your book link if available.";
  }
  function ask(q){const clean=q.trim();if(!clean)return;addMessage(clean,'user');input.value='';window.setTimeout(()=>addMessage(reply(clean),'bot'),180);}
  form.addEventListener('submit',e=>{e.preventDefault();ask(input.value);});
  messages.addEventListener('click',e=>{const b=e.target.closest('button[data-question]');if(b)ask(b.dataset.question);});
})();