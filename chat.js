/* ALDOAGRO — Chat automático con IA (Cloudflare Workers AI) + envío de conversación por correo */
(function () {
  const chatFab = document.getElementById('chatFab');
  const chatPanel = document.getElementById('chatPanel');
  const chatInput = document.getElementById('chatInput');
  const chatSend = document.getElementById('chatSend');
  if (!chatFab || !chatPanel || !chatInput || !chatSend) return;

  const chatBody = chatPanel.querySelector('.chat-body');
  const chatFoot = chatPanel.querySelector('.chat-foot');
  const history = [];
  let sending = false;
  const FINISH_LABEL = '✓ Finalizar y enviar conversación por correo';

  const chatHead = chatPanel.querySelector('.chat-head');
  const initialBody = chatBody.innerHTML;
  let sent = false;

  function resetChat() {
    chatBody.innerHTML = initialBody;
    history.length = 0;
    const n = document.getElementById('chatName');
    const e = document.getElementById('chatEmail');
    if (n) n.value = '';
    if (e) e.value = '';
    chatInput.value = '';
    const f = document.getElementById('chatFinish');
    if (f) { f.disabled = false; f.textContent = FINISH_LABEL; }
    sent = false;
  }

  function openChat() {
    chatPanel.classList.add('open');
    chatPanel.classList.remove('minimized');
    chatFab.setAttribute('aria-expanded', 'true');
    syncControls();
    hideGreeting();
  }

  function closeChat() {
    chatPanel.classList.remove('open', 'minimized', 'expanded');
    chatFab.setAttribute('aria-expanded', 'false');
    syncControls();
    // si la persona ya envio sus datos, el chat queda limpio para la siguiente conversacion
    if (sent) resetChat();
  }

  chatFab.setAttribute('aria-expanded', 'false');
  chatFab.addEventListener('click', () => {
    if (chatPanel.classList.contains('open')) closeChat(); else openChat();
  });

  const style = document.createElement('style');
  style.textContent =
    '.chat-head{display:flex; align-items:center; justify-content:space-between; gap:8px; padding:10px 10px 10px 18px;}' +
    '.chat-title{flex:1; min-width:0;}' +
    '.chat-controls{display:flex; gap:2px;}' +
    '.chat-controls button{width:30px; height:30px; border:none; border-radius:8px; background:transparent; color:#fff; cursor:pointer; display:flex; align-items:center; justify-content:center; padding:0;}' +
    '.chat-controls button:hover,.chat-controls button:focus-visible{background:rgba(255,255,255,.2); outline:none;}' +
    '.chat-controls svg{width:16px; height:16px; fill:none; stroke:currentColor; stroke-width:2.2; stroke-linecap:round; stroke-linejoin:round;}' +
    '.chat-panel.minimized .chat-body,.chat-panel.minimized .chat-info-bar,.chat-panel.minimized .chat-foot,.chat-panel.minimized .chat-finish-bar{display:none;}' +
    '.chat-panel.minimized .chat-head{cursor:pointer;}' +
    '.chat-panel.expanded{width:min(560px, calc(100vw - 40px));}' +
    '.chat-panel.expanded .chat-body{max-height:min(58vh, 520px); font-size:14.5px;}' +
    '@media(max-width:600px){.chat-panel.expanded{left:12px; right:12px; width:auto;} .chat-panel.expanded .chat-body{max-height:calc(100vh - 360px);}}' +
    '.chat-info-bar{display:flex; gap:6px; padding:0 18px 10px;}' +
    '.chat-info-bar input{flex:1; min-width:0; border:1px solid var(--borde,#DCEAE3); border-radius:8px; padding:7px 10px; font-size:12px; font-family:inherit;}' +
    '.chat-finish-bar{padding:8px 12px 12px; border-top:1px solid var(--borde,#DCEAE3);}' +
    '.chat-finish-bar button{width:100%; background:none; border:1px solid var(--verde,#1B8A5A); color:var(--verde-oscuro,#115C3C); border-radius:8px; padding:8px; font-size:12px; font-weight:600; cursor:pointer; font-family:inherit;}' +
    '.chat-finish-bar button:disabled{opacity:.6; cursor:default;}' +
    '@keyframes chatMascotGreet{0%{transform:translateY(0);}15%{transform:translateY(-64px);}85%{transform:translateY(-64px);}100%{transform:translateY(0);}}' +
    '.chat-mascot-greet{animation: chatMascotGreet 4.6s cubic-bezier(.34,1.56,.64,1);}' +
    '@keyframes chatArmWave{0%,18%{transform:rotate(0deg);}28%{transform:rotate(30deg);}38%{transform:rotate(-8deg);}48%{transform:rotate(30deg);}58%{transform:rotate(-8deg);}68%,100%{transform:rotate(0deg);}}' +
    '.chat-mascot-greet .chat-arm{animation: chatArmWave 4.6s ease; transform-box: fill-box; transform-origin: 20% 30%;}' +
    '.chat-greeting{position:fixed; right:14px; bottom:150px; z-index:79; background:#fff; color:var(--tinta,#16261F); border:1px solid var(--borde,#DCEAE3); border-radius:14px; padding:10px 14px; font-size:13px; font-weight:600; max-width:190px; box-shadow:0 12px 28px rgba(17,38,31,.22); opacity:0; transform:translateY(8px) scale(.92); transition:opacity .25s, transform .25s; pointer-events:none;}' +
    '.chat-greeting.show{opacity:1; transform:translateY(0) scale(1);}' +
    '.chat-greeting::after{content:""; position:absolute; bottom:-6px; right:26px; width:12px; height:12px; background:#fff; border-right:1px solid var(--borde,#DCEAE3); border-bottom:1px solid var(--borde,#DCEAE3); transform:rotate(45deg);}';
  document.head.appendChild(style);

  chatFab.innerHTML =
    '<svg viewBox="0 0 100 100" width="34" height="34" fill="none" aria-hidden="true">' +
    '<line x1="50" y1="8" x2="50" y2="20" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' +
    '<circle cx="50" cy="6" r="5" fill="#fff"/>' +
    '<rect x="20" y="20" width="60" height="50" rx="18" fill="#fff"/>' +
    '<circle cx="38" cy="45" r="6" fill="#115C3C"/>' +
    '<circle cx="62" cy="45" r="6" fill="#115C3C"/>' +
    '<path d="M38 58 Q50 68 62 58" stroke="#115C3C" stroke-width="4" stroke-linecap="round" fill="none"/>' +
    '<circle cx="14" cy="55" r="7" fill="#fff"/>' +
    '<circle class="chat-arm" cx="86" cy="52" r="7" fill="#fff"/>' +
    '</svg>';

  const greeting = document.createElement('div');
  greeting.className = 'chat-greeting';
  greeting.textContent = '¡Hola! Soy el asistente de ALDOAGRO 👋';
  document.body.appendChild(greeting);

  let greetingTimer = null;
  function showGreeting() {
    if (chatPanel.classList.contains('open')) return;
    greeting.classList.add('show');
    chatFab.classList.remove('chat-mascot-greet');
    void chatFab.offsetWidth;
    chatFab.classList.add('chat-mascot-greet');
    clearTimeout(greetingTimer);
    greetingTimer = setTimeout(hideGreeting, 4000);
  }
  function hideGreeting() {
    greeting.classList.remove('show');
    clearTimeout(greetingTimer);
  }

  setTimeout(showGreeting, 4000);
  setInterval(showGreeting, 18000);

  const ICON_MIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>';
  const ICON_EXPAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
  const ICON_RESTORE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10h-6V4M4 14h6v6M14 10l7-7M3 21l7-7"/></svg>';
  const ICON_CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  const titleText = chatHead.textContent.trim() || 'ALDOAGRO — Chat';
  chatHead.innerHTML = '';
  const titleEl = document.createElement('span');
  titleEl.className = 'chat-title';
  titleEl.textContent = titleText;
  const controls = document.createElement('div');
  controls.className = 'chat-controls';

  function makeBtn(label, icon, onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.title = label;
    b.innerHTML = icon;
    b.addEventListener('click', function (ev) { ev.stopPropagation(); onClick(); });
    return b;
  }

  // mantiene los botones (icono y texto de ayuda) en sincronia con el estado real del panel
  function syncControls() {
    const mini = chatPanel.classList.contains('minimized');
    const big = chatPanel.classList.contains('expanded');
    btnMin.setAttribute('aria-label', mini ? 'Restaurar chat' : 'Minimizar chat');
    btnMin.title = btnMin.getAttribute('aria-label');
    btnExpand.innerHTML = big ? ICON_RESTORE : ICON_EXPAND;
    btnExpand.setAttribute('aria-label', big ? 'Reducir chat' : 'Ampliar chat');
    btnExpand.title = btnExpand.getAttribute('aria-label');
  }
  const btnMin = makeBtn('Minimizar chat', ICON_MIN, function () {
    chatPanel.classList.toggle('minimized');
    syncControls();
  });
  const btnExpand = makeBtn('Ampliar chat', ICON_EXPAND, function () {
    chatPanel.classList.remove('minimized');
    chatPanel.classList.toggle('expanded');
    syncControls();
    chatBody.scrollTop = chatBody.scrollHeight;
  });
  const btnClose = makeBtn('Cerrar chat', ICON_CLOSE, closeChat);
  controls.append(btnMin, btnExpand, btnClose);
  chatHead.append(titleEl, controls);

  // minimizado: tocar la barra verde lo vuelve a abrir
  chatHead.addEventListener('click', function () {
    if (chatPanel.classList.contains('minimized')) { chatPanel.classList.remove('minimized'); syncControls(); }
  });

  const infoBar = document.createElement('div');
  infoBar.className = 'chat-info-bar';
  infoBar.innerHTML =
    '<input type="text" id="chatName" placeholder="Tu nombre">' +
    '<input type="email" id="chatEmail" placeholder="Tu email">';
  chatPanel.insertBefore(infoBar, chatFoot);

  const finishBar = document.createElement('div');
  finishBar.className = 'chat-finish-bar';
  finishBar.innerHTML = '<button type="button" id="chatFinish">' + FINISH_LABEL + '</button>';
  chatPanel.appendChild(finishBar);

  function addBubble(text, who) {
    const b = document.createElement('div');
    b.className = 'chat-bubble' + (who === 'user' ? ' chat-bubble-user' : '');
    b.textContent = text;
    chatBody.appendChild(b);
    chatBody.scrollTop = chatBody.scrollHeight;
    return b;
  }

  function addWhatsappFallback() {
    const wrap = document.createElement('div');
    wrap.className = 'chat-bubble';
    const link = document.createElement('a');
    link.href = 'https://wa.me/34722193780';
    link.target = '_blank';
    link.textContent = '💬 Prefiero escribir por WhatsApp';
    link.style.color = 'var(--verde-oscuro, #115C3C)';
    link.style.fontWeight = '600';
    wrap.appendChild(link);
    chatBody.appendChild(wrap);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function send() {
    if (sending) return;
    const msg = chatInput.value.trim();
    if (!msg) return;
    addBubble(msg, 'user');
    chatInput.value = '';
    sending = true;
    chatSend.disabled = true;
    const typing = addBubble('Escribiendo...', 'bot');

    fetch('/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: msg, history: history }),
    })
      .then((res) => res.json())
      .then((data) => {
        typing.remove();
        if (data && data.ok && data.reply) {
          addBubble(data.reply, 'bot');
          history.push({ role: 'user', content: msg });
          history.push({ role: 'assistant', content: data.reply });
        } else {
          addBubble('No pude responder en este momento. ¿Querés escribirnos por WhatsApp?', 'bot');
          addWhatsappFallback();
        }
      })
      .catch(() => {
        typing.remove();
        addBubble('No pude responder en este momento. ¿Querés escribirnos por WhatsApp?', 'bot');
        addWhatsappFallback();
      })
      .finally(() => {
        sending = false;
        chatSend.disabled = false;
      });
  }

  chatSend.addEventListener('click', send);
  chatInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });

  const chatFinish = document.getElementById('chatFinish');
  chatFinish.addEventListener('click', function () {
    const name = document.getElementById('chatName').value.trim();
    const email = document.getElementById('chatEmail').value.trim();
    if (!name || !email) {
      alert('Completá tu nombre y email para que te contactemos.');
      return;
    }
    if (history.length === 0) {
      alert('Escribinos algo en el chat antes de finalizar.');
      return;
    }
    const transcript = history
      .map((m) => (m.role === 'user' ? 'Visitante: ' : 'Asistente: ') + m.content)
      .join('\n\n');
    chatFinish.disabled = true;
    chatFinish.textContent = 'Enviando...';
    fetch('/api/contacto', {
      method: 'POST',
      body: new URLSearchParams({
        nombre: name,
        email: email,
        mensaje: 'Conversación del chat del sitio web:\n\n' + transcript,
      }),
    })
      .then((res) => res.json().then((data) => ({ ok: res.ok && data.ok })))
      .then((result) => {
        if (result.ok) {
          chatFinish.textContent = '✓ Conversación enviada';
          sent = true;
          addBubble('¡Listo! Te enviamos la conversación a nuestro equipo, en breve un técnico se contactará contigo.', 'bot');
        } else {
          chatFinish.disabled = false;
          chatFinish.textContent = '✓ Finalizar y enviar conversación por correo';
          alert('No se pudo enviar. Probá de nuevo o escribinos por WhatsApp.');
        }
      })
      .catch(() => {
        chatFinish.disabled = false;
        chatFinish.textContent = '✓ Finalizar y enviar conversación por correo';
        alert('No se pudo enviar. Probá de nuevo o escribinos por WhatsApp.');
      });
  });
})();
