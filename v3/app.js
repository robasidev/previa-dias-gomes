(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var lista = function (a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " e " + a[a.length - 1]; };
  var minus = function (s) { return s.charAt(0).toLowerCase() + s.slice(1); };
  var calmo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ZAP = "https://wa.me/5511961488377?text=";
  var evento = function (n, p) { if (window.gtag) gtag("event", n, p || {}); };

  // menu do celular + sombra do topo ao rolar
  var burger = $(".burger"), menu = $("#menu-cel");
  burger.addEventListener("click", function () { var a = menu.classList.toggle("aberto"); burger.setAttribute("aria-expanded", a); });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("aberto"); burger.setAttribute("aria-expanded", "false"); }); });
  var topo = $("#topo");
  addEventListener("scroll", function () { topo.classList.toggle("rolou", scrollY > 10); }, { passive: true });

  // números que contam
  var fmt = function (v, d) { return d ? v.toFixed(d).replace(".", ",") : Math.round(v).toLocaleString("pt-BR"); };
  function contar(el) {
    var alvo = +el.getAttribute("data-conta"), d = +(el.getAttribute("data-dec") || 0), pre = el.getAttribute("data-pre") || "", suf = el.getAttribute("data-suf") || "", t0 = null;
    var f = function (t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1500), e = 1 - Math.pow(1 - k, 3); el.textContent = pre + fmt(alvo * e, d) + suf; if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  var itens = $$(".aparece, [data-conta]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("visivel");
        if (e.target.hasAttribute("data-conta") && !calmo) contar(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: .15 });
    itens.forEach(function (el) { io.observe(el); });
  } else itens.forEach(function (el) { el.classList.add("visivel"); });

  // dúvidas em conversa
  var FAQ = [
    ["Vocês atendem convênio?", "Não. O atendimento da Dias Gomes é particular, na clínica e em casa."],
    ["Como começa o tratamento?", "Pelo mapeamento funcional, a avaliação em que a gente entende a sua dor, as limitações e o histórico. É dele que sai o seu plano."],
    ["Dá pra agendar sem falar no WhatsApp?", 'Dá. Na <a href="https://agenda.fisioterapiadiasgomes.com.br/" target="_blank" rel="noopener">agenda online</a> você escolhe o dia e o horário do mapeamento, na clínica ou em casa.'],
    ["Preciso de pedido médico?", "Não é obrigatório pra começar a avaliação. Se você já tem diagnóstico ou exames, traga na primeira consulta."],
    ["Vocês atendem em casa?", "Sim: Limão, Casa Verde, Freguesia do Ó, Vila Nova Cachoeirinha e Santana. Pra quem acabou de operar, tem dificuldade de locomoção ou está acamado."],
    ["Quantas sessões vou precisar?", "Depende do seu caso. O plano sai do mapeamento funcional e é ajustado conforme a sua evolução."],
    ["Quanto custa?", "Depende do tratamento e da frequência. A gente passa o valor pelo WhatsApp depois de entender o seu caso."],
    ["Onde fica a clínica?", "R. Roque de Morais, 131, no Limão. Fisioterapia na Loja 01 e musculação na Loja 03."]
  ];
  var chat = $("#chat");
  chat.innerHTML = FAQ.map(function (f, i) { return '<button class="perg" type="button" aria-expanded="false" data-i="' + i + '">' + f[0] + "</button>"; }).join("") +
    '<a class="perg" style="text-decoration:none;background:var(--zap)" href="https://whatsapp.fisioterapiadiasgomes.com.br/ir?utm_source=previa&utm_medium=duvidas&utm_campaign=avaliacao" target="_blank" rel="nofollow noopener">Ficou outra dúvida? Manda pra gente</a>';
  $$(".perg[data-i]", chat).forEach(function (b) {
    b.addEventListener("click", function () {
      var aberta = b.getAttribute("aria-expanded") === "true", prox = b.nextElementSibling;
      if (aberta) { if (prox && prox.classList.contains("resp")) prox.remove(); b.setAttribute("aria-expanded", "false"); return; }
      b.setAttribute("aria-expanded", "true");
      b.insertAdjacentHTML("afterend", '<div class="resp"><b class="q">Dias Gomes</b>' + FAQ[+b.getAttribute("data-i")][1] + "</div>");
    });
  });
  $(".perg[data-i='0']", chat).click();

  // ---------- janela das ferramentas
  var jan = $("#janela"), cx = $("#janela-c"), ultimoFoco = null;
  function abrir(html) {
    ultimoFoco = document.activeElement; cx.innerHTML = html; jan.classList.add("aberta");
    document.documentElement.style.overflow = "hidden"; $(".caixa", jan).scrollTop = 0; $(".fechar", jan).focus();
  }
  function fechar() { jan.classList.remove("aberta"); document.documentElement.style.overflow = ""; if (ultimoFoco) ultimoFoco.focus(); }
  $(".fechar", jan).addEventListener("click", fechar);
  jan.addEventListener("click", function (e) { if (e.target === jan) fechar(); });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && jan.classList.contains("aberta")) fechar(); });
  var cab = function (t, instr) { return '<h3 id="janela-t">' + t + "</h3>" + (instr ? '<div class="instr">' + instr + "</div>" : ""); };
  var zapBtn = function (msg, ev) {
    return '<div class="balao"><small>Vai assim no WhatsApp</small>' + esc(msg) + "</div>" +
      '<a class="btn btn-zap" data-ev="' + ev + '" href="' + ZAP + encodeURIComponent(msg) + '" target="_blank" rel="nofollow noopener"><svg><use href="#i-zap"/></svg>Mandar no WhatsApp</a>' +
      '<p class="fonte">Atendimento particular, sem convênio. Dá pra mudar o texto antes de enviar.</p>';
  };
  var ligaZap = function () { $$("[data-ev]", cx).forEach(function (a) { a.addEventListener("click", function () { evento("whatsapp_teste", { teste: a.getAttribute("data-ev") }); }); }); };
  var chips = function (nome, ops, atual) { return '<div class="chips" data-nome="' + nome + '">' + ops.map(function (o) { return '<button type="button" aria-pressed="' + (o === atual) + '">' + o + "</button>"; }).join("") + "</div>"; };
  function ligaChips(est, depois) {
    $$(".chips", cx).forEach(function (g) { $$("button", g).forEach(function (b) { b.addEventListener("click", function () {
      est[g.getAttribute("data-nome")] = b.textContent; $$("button", g).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); if (depois) depois(b.textContent, g.getAttribute("data-nome"));
    }); }); });
  }
  var marcar = function (itens) { return '<div class="marcar">' + itens.map(function (it, i) { return '<button type="button" data-i="' + i + '" aria-pressed="false">' + esc(it[0]) + "</button>"; }).join("") + "</div>"; };
  function ligaMarcar(sel, depois) { $$(".marcar button", cx).forEach(function (b) { b.addEventListener("click", function () { var i = +b.getAttribute("data-i"); sel[i] = !sel[i]; b.setAttribute("aria-pressed", sel[i]); if (depois) depois(); }); }); }

  // 1) Onde dói: mapa do corpo + 3 perguntas
  var pt = function (o, x, y) { return '<g class="ponto" data-o="' + o + '"><circle class="h" cx="' + x + '" cy="' + y + '" r="6"/><circle class="p" cx="' + x + '" cy="' + y + '" r="6"/></g>'; };
  var CORPO = '<svg viewBox="0 0 120 250" aria-hidden="true"><path class="mem" d="M38 56 L26 100 L20 140M82 56 L94 100 L100 140M50 128 L48 182 L46 232M70 128 L72 182 L74 232"/>' +
    '<circle class="sil" cx="60" cy="20" r="14"/><rect class="sil" x="53" y="31" width="14" height="12" rx="4"/><path class="sil" d="M36 46 Q60 40 84 46 Q90 48 88 58 L80 104 Q80 112 82 128 Q60 136 38 128 Q40 112 40 104 L32 58 Q30 48 36 46z"/>' +
    pt("Pescoço", 60, 38) + pt("Ombro", 37, 52) + pt("Ombro", 83, 52) + pt("Coluna ou lombar", 60, 96) + pt("Punho ou mão", 20, 140) + pt("Punho ou mão", 100, 140) +
    pt("Quadril", 45, 122) + pt("Quadril", 75, 122) + pt("Joelho", 48, 182) + pt("Joelho", 72, 182) + pt("Tornozelo ou pé", 46, 230) + pt("Tornozelo ou pé", 74, 230) + "</svg>";
  var Q = [
    { k: "onde", t: "Toque onde é o incômodo", o: ["Coluna ou lombar", "Pescoço", "Ombro", "Joelho", "Quadril", "Tornozelo ou pé", "Punho ou mão", "Equilíbrio, sem dor", "Recuperação de cirurgia", "Outro lugar"] },
    { k: "tempo", t: "Faz quanto tempo?", o: ["Menos de 1 mês", "De 1 a 6 meses", "Mais de 6 meses", "Operei há pouco tempo"] },
    { k: "atrapalha", t: "O que mais atrapalha hoje?", o: ["Dormir", "Trabalhar", "Caminhar ou subir escada", "Treinar ou praticar esporte", "Cuidar da casa", "Pegar filhos ou netos no colo"] },
    { k: "local", t: "Onde prefere ser atendido?", o: ["Na clínica do Limão", "Em casa, na Zona Norte"] }
  ];
  function onde() {
    var R = {}, passo = 0;
    var texto = function () {
      var o = R.onde === "Equilíbrio, sem dor" ? "quero melhorar o equilíbrio" : R.onde === "Recuperação de cirurgia" ? "estou me recuperando de uma cirurgia" : R.onde === "Outro lugar" ? "tenho um incômodo" :
        "tenho dor " + { "Coluna ou lombar": "na coluna", "Pescoço": "no pescoço", "Ombro": "no ombro", "Joelho": "no joelho", "Quadril": "no quadril", "Tornozelo ou pé": "no tornozelo/pé", "Punho ou mão": "no punho/mão" }[R.onde];
      var t = R.tempo === "Operei há pouco tempo" ? "operei há pouco tempo" : "faz " + minus(R.tempo).replace("de 1 a", "1 a");
      return "Oi! Vim pelo site. " + o.charAt(0).toUpperCase() + o.slice(1) + ", " + t + ", e o que mais atrapalha é " + minus(R.atrapalha) + ". Queria agendar o mapeamento funcional " + (R.local === "Em casa, na Zona Norte" ? "em casa" : "na clínica") + ".";
    };
    var desenhar = function () {
      var corpo;
      if (passo < Q.length) {
        var q = Q[passo], bt = chips(q.k, q.o, R[q.k]);
        corpo = '<div class="passo-t"><small class="cont">Pergunta ' + (passo + 1) + " de " + Q.length + "</small><h4>" + q.t + "</h4>" + (passo ? bt : '<div class="corpo-mapa">' + CORPO + bt + "</div>") + "</div>" +
          (passo ? '<button class="voltar" type="button" style="margin-top:18px">&larr; Voltar</button>' : "");
      } else {
        corpo = '<div class="passo-t"><h4>Sua mensagem está pronta</h4>' + zapBtn(texto(), "onde") + '<button class="voltar" type="button">&larr; Refazer</button></div>';
      }
      cx.innerHTML = cab("Conta pra gente onde dói", passo < Q.length ? "<p>Responda rapidinho e a mensagem sai pronta. A gente responde e marca o seu mapeamento funcional.</p>" : "") + corpo;
      $$(".ponto", cx).forEach(function (p) { p.addEventListener("click", function () { R.onde = p.getAttribute("data-o"); passo++; desenhar(); }); });
      $$(".chips button", cx).forEach(function (b) {
        b.addEventListener("click", function () { R[Q[passo].k] = b.textContent; passo++; desenhar(); });
        var liga = function (on) { $$('.ponto[data-o="' + b.textContent + '"]', cx).forEach(function (p) { p.classList.toggle("acesa", on); }); };
        b.addEventListener("mouseenter", function () { liga(true); }); b.addEventListener("mouseleave", function () { liga(false); });
      });
      var v = $(".voltar", cx); if (v) v.addEventListener("click", function () { if (passo >= Q.length) { R = {}; passo = 0; } else passo--; desenhar(); });
      ligaZap();
    };
    abrir(""); desenhar();
  }

  // 2) Risco de queda: questionário Stay Independent (CDC/STEADI); 4 pontos ou mais = sinal de risco
  var QUEDA = [["Caiu pelo menos uma vez no último ano", 2], ["Usa, ou já indicaram usar, bengala ou andador", 2], ["Às vezes se sente instável ao caminhar", 1], ["Se apoia nos móveis pra andar dentro de casa", 1],
    ["Tem medo de cair", 1], ["Precisa empurrar com as mãos pra levantar da cadeira", 1], ["Tem dificuldade pra subir na calçada", 1], ["Muitas vezes precisa correr pro banheiro", 1],
    ["Perdeu um pouco da sensibilidade nos pés", 1], ["Toma remédio que às vezes dá tontura ou cansaço", 1], ["Toma remédio pra dormir ou pro humor", 1], ["Se sente triste ou desanimado com frequência", 1]];
  function queda() {
    var sel = {}, est = { pra: "Pra mim" };
    abrir(cab("Risco de queda", "<p>Marque o que acontece hoje. Pode responder por você ou por alguém da família.</p>") +
      '<div class="passo-t"><small class="cont">O teste é</small>' + chips("pra", ["Pra mim", "Pra alguém da família"], est.pra) + marcar(QUEDA) +
      '<button class="btn btn-rosa" type="button" id="q-ver" style="justify-self:start">Ver resultado</button><div id="q-res" class="passo-t" style="margin:0"></div></div>');
    ligaChips(est); ligaMarcar(sel);
    $("#q-ver").addEventListener("click", function () {
      var pts = 0, m = [];
      QUEDA.forEach(function (q, i) { if (sel[i]) { pts += q[1]; m.push(minus(q[0])); } });
      var risco = pts >= 4, quem = est.pra === "Pra mim" ? "" : " pra alguém da minha família";
      var msg = "Oi! Vim pelo site. Fiz o teste de risco de queda" + quem + " e deu " + pts + " de 14 pontos" + (m.length ? " (" + lista(m.slice(0, 3)) + (m.length > 3 ? ", entre outros" : "") + ")" : "") + ". Queria saber como funciona a avaliação de equilíbrio, na clínica ou em casa.";
      $("#q-res").innerHTML = '<div class="resultado' + (risco ? " alerta" : "") + '"><span class="n">' + pts + " <small>de 14 pontos</small></span>" +
        (risco ? "<p><b>Sinal de atenção.</b> No questionário, 4 pontos ou mais indicam risco de queda. Vale uma avaliação de equilíbrio e força com fisioterapeuta, antes que a queda aconteça.</p>"
               : "<p><b>Abaixo do sinal de alerta.</b> Se algo mudou ou bate insegurança pra andar, uma avaliação ajuda a prevenir. Força e equilíbrio se treinam em qualquer idade.</p>") +
        "</div>" + zapBtn(msg, "queda") + '<p class="fonte">Baseado no questionário <i>Stay Independent</i>, do CDC (Centros de Controle de Doenças dos EUA). É uma triagem, não um diagnóstico.</p>';
      ligaZap(); $("#q-res").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // 3) Teste da cadeira de 30 s; abaixo destes números = abaixo da média pra idade (CDC/STEADI) [mulher, homem]
  var CAD = { "60 a 64": [12, 14], "65 a 69": [11, 12], "70 a 74": [10, 12], "75 a 79": [10, 11], "80 a 84": [9, 10], "85 a 89": [8, 8], "90 a 94": [4, 7] };
  function cadeira() {
    var est = { idade: "", sexo: "" }, n = 0, tm = null;
    abrir(cab("Teste da cadeira", "<p><b>Como fazer:</b> cadeira firme, sem braço, encostada na parede. Sente no meio do assento, pés no chão, braços cruzados no peito. Levante até ficar em pé e sente de novo, o máximo de vezes em 30 segundos.</p><p><b>Com segurança:</b> tenha alguém por perto. Sentiu dor, tontura ou falta de ar? Pare.</p>") +
      '<div class="passo-t"><div class="relogio" id="rel"><b id="seg">30</b></div><button class="btn btn-rosa" type="button" id="c-ir" style="justify-self:center">Começar 30 segundos</button>' +
      '<small class="cont">Quantas vezes levantou?</small><div class="contador"><button type="button" id="c-m" aria-label="Menos">−</button><output id="c-n">0</output><button type="button" id="c-p" aria-label="Mais">+</button></div>' +
      '<small class="cont">Idade</small>' + chips("idade", ["Menos de 60", "60 a 64", "65 a 69", "70 a 74", "75 a 79", "80 a 84", "85 a 89", "90 a 94"], "") +
      '<small class="cont">Sexo</small>' + chips("sexo", ["Mulher", "Homem"], "") +
      '<button class="btn btn-rosa" type="button" id="c-ver" disabled style="justify-self:start">Ver resultado</button><div id="c-res" class="passo-t" style="margin:0"></div></div>');
    var ver = $("#c-ver"), out = $("#c-n"), pronto = function () { ver.disabled = !(est.idade && est.sexo && n > 0); };
    ligaChips(est, pronto);
    $("#c-p").addEventListener("click", function () { n = Math.min(60, n + 1); out.textContent = n; pronto(); });
    $("#c-m").addEventListener("click", function () { n = Math.max(0, n - 1); out.textContent = n; pronto(); });
    $("#c-ir").addEventListener("click", function (e) {
      var b = e.currentTarget, rel = $("#rel"), seg = $("#seg"), ini = Date.now();
      if (tm) { clearInterval(tm); tm = null; seg.textContent = 30; rel.style.setProperty("--f", 0); b.textContent = "Começar 30 segundos"; return; }
      b.textContent = "Parar";
      tm = setInterval(function () {
        var p = Math.min(30, (Date.now() - ini) / 1000); seg.textContent = Math.ceil(30 - p); rel.style.setProperty("--f", p / 30 * 100);
        if (p >= 30) { clearInterval(tm); tm = null; seg.textContent = "0"; b.textContent = "Fazer de novo"; if (navigator.vibrate) navigator.vibrate([300, 100, 300]); }
      }, 200);
    });
    ver.addEventListener("click", function () {
      var ref = CAD[est.idade], lim = ref ? ref[est.sexo === "Homem" ? 1 : 0] : 0, abaixo = ref && n < lim;
      var msg = "Oi! Vim pelo site. Fiz o teste da cadeira: levantei " + n + " vezes em 30 segundos (" + minus(est.sexo) + ", " + (ref ? est.idade + " anos" : "menos de 60 anos") + "). Queria uma avaliação de força e equilíbrio.";
      $("#c-res").innerHTML = '<div class="resultado' + (abaixo ? " alerta" : "") + '"><span class="n">' + n + " <small>vezes em 30 s</small></span>" +
        (!ref ? "<p>O teste foi criado pra quem tem 60 anos ou mais, então não tem referência pra sua idade. Guarde o número e refaça daqui a um tempo pra comparar.</p>"
          : abaixo ? "<p><b>Abaixo da média pra sua idade</b> (a referência é " + lim + " ou mais). Pernas fracas são um dos sinais de risco de queda, e força se recupera com treino orientado.</p>"
          : "<p><b>Dentro ou acima da média pra sua idade</b> (a referência é " + lim + " ou mais). Ótimo sinal. Continue se movimentando!</p>") +
        "</div>" + zapBtn(msg, "cadeira") + '<p class="fonte">Referência: teste de sentar e levantar de 30 segundos, do programa STEADI do CDC (EUA). É uma triagem, não um diagnóstico.</p>';
      ligaZap(); $("#c-res").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // 4) O que a dor está te tirando (gancho do Instagram da Juliana)
  var DOR = [["Noites bem dormidas", "o sono"], ["Disposição pro trabalho", "o trabalho"], ["Treino ou esporte", "o treino"], ["Passeios e viagens", "os passeios"], ["Brincar com filhos ou netos", "brincar com a família"],
    ["Cuidar da casa sem sofrer", "as tarefas de casa"], ["Dirigir com conforto", "dirigir"], ["O bom humor", "o humor"], ["Viver sem remédio pra dor", "ficar sem remédio"]];
  function dor() {
    var sel = {};
    abrir(cab("O que a dor está te tirando?", "<p>Quanto está custando continuar com dor? Marque o que ficou mais difícil desde que ela apareceu.</p>") +
      '<div class="passo-t">' + marcar(DOR) + '<div id="d-res" class="passo-t" style="margin:0"></div></div>');
    ligaMarcar(sel, function () {
      var m = DOR.filter(function (d, i) { return sel[i]; }), r = $("#d-res");
      if (!m.length) { r.innerHTML = ""; return; }
      var msg = "Oi! Vim pelo site. A dor está atrapalhando " + lista(m.map(function (d) { return d[1]; })) + ". Queria agendar o mapeamento funcional pra entender o que está acontecendo.";
      r.innerHTML = '<div class="resultado alerta"><span class="n">' + m.length + " <small>" + (m.length > 1 ? "coisas que importam" : "coisa que importa") + "</small></span>" +
        "<p>Dor que muda a rotina merece ser investigada, não só aguentada. O mapeamento funcional mostra o que está por trás dela e qual é o caminho pra você.</p></div>" + zapBtn(msg, "dor");
      ligaZap();
    });
  }

  var F = { onde: onde, queda: queda, cadeira: cadeira, dor: dor };
  $$("[data-abrir]").forEach(function (b) { b.addEventListener("click", function () { var k = b.getAttribute("data-abrir"); F[k](); evento("abriu_teste", { teste: k }); }); });
})();
