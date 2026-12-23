// Planner de Olimpíadas de Matemática (Ensino Médio) | dados no navegador (localStorage) + gravação automática numa pasta do computador
const CHAVE = "planner-olimpiadas-em-v1";
const TIPOS = ["Teoria", "Exercícios", "Prova antiga", "Vídeo-aula", "Revisão"];
const MOTIVOS = ["Conta / falta de atenção", "Não sabia o conteúdo", "Não entendi o enunciado", "Faltou tempo", "Chutei"];
const padrao = () => ({ serie: 1, registros: [], concluidos: {}, datas: {}, simulados: [], erros: [] });

// ---------- Índice dos tópicos ----------
const OLIMP = {};          // "obmep" -> olimpíada
const TOPICOS = {};        // "obmep.3.5" -> { id, nome, assunto, olimp }
OLIMPIADAS.forEach(o => {
  OLIMP[o.id] = o; o.total = 0;
  o.assuntos.forEach((a, ai) => {
    a.ids = a.topicos.map((t, ti) => {
      const [nome, serie] = Array.isArray(t) ? t : [t, 1];
      const id = `${o.id}.${ai + 1}.${ti + 1}`;
      TOPICOS[id] = { id, nome, serie, assunto: a, olimp: o }; o.total++;
      return id;
    });
  });
});
const TOTAL_TOPICOS = Object.keys(TOPICOS).length;

// ---------- Persistência ----------
function normalizar(s) {
  const p = padrao();
  return { ...p, ...s, serie: [1, 2, 3].includes(+s.serie) ? +s.serie : 1, concluidos: s.concluidos || {}, datas: s.datas || {} };
}
function carregar() {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE));
    if (s && Array.isArray(s.registros)) return normalizar(s);
  } catch (e) { /* ignora */ }
  return padrao();
}
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); }
  catch (e) { alert("Não foi possível salvar no navegador. Exporte um backup para não perder os dados."); }
  autoGravar();
}
let estado = carregar();

// ---------- Utilidades ----------
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");
const isoData = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hoje = () => isoData(new Date());
const paraData = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const DIA_MS = 864e5;
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function fmtH(min) {
  min = Math.round(min || 0);
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)}h ${pad(min % 60)}`;
}
const nivelDe = o => o.niveis ? o.niveis[estado.serie - 1] : o.nivel;
const SERIE_TXT = n => `${n}ª série`;
const fmtData = s => paraData(s).toLocaleDateString("pt-BR");
const fmtDiaLongo = s => paraData(s).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
function diasAte(s) {   // dias de calendário entre hoje e a data "AAAA-MM-DD"
  const a = new Date(), d0 = new Date(a.getFullYear(), a.getMonth(), a.getDate());
  return Math.round((paraData(s) - d0) / DIA_MS);
}
function inicioSemana(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
let toastT;
function toast(txt) {
  const t = $("toast"); t.textContent = txt; t.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 3200);
}

// ---------- Cálculos ----------
function minutosPorOlimp(desde) {   // desde = "AAAA-MM-DD" ou ""
  const m = {}; OLIMPIADAS.forEach(o => m[o.id] = 0);
  estado.registros.forEach(r => { if (!desde || r.data >= desde) m[r.olimp] = (m[r.olimp] || 0) + r.min; });
  estado.simulados.forEach(s => { if (!desde || s.data >= desde) m[s.olimp] = (m[s.olimp] || 0) + (s.min || 0); });
  return m;
}
function minutosPorTopico() {
  const m = {}; estado.registros.forEach(r => { if (r.topico) m[r.topico] = (m[r.topico] || 0) + r.min; }); return m;
}
function minutosNoPeriodo(ini, fim) {
  let t = 0;
  estado.registros.forEach(r => { if (r.data >= ini && r.data <= fim) t += r.min; });
  estado.simulados.forEach(s => { if (s.data >= ini && s.data <= fim) t += s.min || 0; });
  return t;
}
function diasAtivos() {
  return new Set([...estado.registros.map(r => r.data), ...estado.simulados.map(s => s.data)]);
}
function sequencias() {
  const dias = diasAtivos();
  const d = new Date();
  if (!dias.has(isoData(d))) d.setDate(d.getDate() - 1);
  let atual = 0;
  while (dias.has(isoData(d))) { atual++; d.setDate(d.getDate() - 1); }
  let maior = 0, corrente = 0, ant = null;
  [...dias].sort().forEach(s => {
    const t = paraData(s);
    corrente = ant && Math.round((t - ant) / DIA_MS) === 1 ? corrente + 1 : 1;
    maior = Math.max(maior, corrente); ant = t;
  });
  return { atual, maior };
}
function stats() {
  const s = { min: 0, q: 0, a: 0 };
  estado.registros.forEach(r => { s.min += r.min; s.q += r.q || 0; s.a += r.a || 0; });
  estado.simulados.forEach(p => { s.min += p.min || 0; s.q += p.total || 0; s.a += p.acertos || 0; });
  s.dominados = Object.keys(estado.concluidos).filter(id => TOPICOS[id]).length;
  s.domPorOlimp = {}; OLIMPIADAS.forEach(o => s.domPorOlimp[o.id] = 0);
  Object.keys(estado.concluidos).forEach(id => { if (TOPICOS[id]) s.domPorOlimp[TOPICOS[id].olimp.id]++; });
  s.olimpsEstudadas = new Set(estado.registros.map(r => r.olimp)).size;
  s.serieCompleta = Object.values(TOPICOS).every(t => t.serie > estado.serie || estado.concluidos[t.id]);
  s.revisados = estado.erros.filter(e => e.revisado).length;
  s.melhorProva = Math.max(0, ...estado.simulados.map(p => p.total ? p.acertos / p.total : 0));
  Object.assign(s, sequencias());
  return s;
}
function calcXP() {
  let xp = 0;
  estado.registros.forEach(r => { xp += r.min + 2 * (r.a || 0); });
  xp += 20 * Object.keys(estado.concluidos).length;
  estado.simulados.forEach(p => { xp += 15 + 2 * (p.acertos || 0); });
  estado.erros.forEach(e => { xp += 5 + (e.revisado ? 5 : 0); });
  return xp;
}
function nivel(xp) {
  const L = Math.floor((1 + Math.sqrt(1 + 4 * xp / 75)) / 2);
  const i = Math.min(L - 1, TITULOS.length - 1);
  return { L, titulo: TITULOS[i], icone: ICONES_NIVEL[i], ini: 75 * L * (L - 1), fim: 75 * L * (L + 1) };
}
// Medalhas: [ícone, nome, como ganhar, condição]
const MEDALHAS = [
  ["🚀", "Primeiro passo", "Registrar o primeiro estudo", s => estado.registros.length >= 1],
  ["⏰", "10 horas", "Estudar 10 horas no total", s => s.min >= 600],
  ["⌛", "50 horas", "Estudar 50 horas no total", s => s.min >= 3000],
  ["💯", "100 horas", "Estudar 100 horas no total", s => s.min >= 6000],
  ["🔥", "Semana de fogo", "Estudar 7 dias seguidos", s => s.maior >= 7],
  ["☄", "Mês imparável", "Estudar 30 dias seguidos", s => s.maior >= 30],
  ["🎯", "100 questões", "Resolver 100 questões", s => s.q >= 100],
  ["🏹", "500 questões", "Resolver 500 questões", s => s.q >= 500],
  ["🧩", "10 tópicos", "Dominar 10 tópicos", s => s.dominados >= 10],
  ["🧠", "50 tópicos", "Dominar 50 tópicos", s => s.dominados >= 50],
  ["➗", "Matemático", "Dominar 15 tópicos da OBMEP", s => s.domPorOlimp.obmep >= 15],
  ["🏛", "Rumo à OBM", "Dominar 10 tópicos da OBM", s => s.domPorOlimp.obm >= 10],
  ["🦘", "Saltador", "Dominar 10 tópicos do Canguru", s => s.domPorOlimp.canguru >= 10],
  ["🔺", "Triatleta", "Estudar para as 3 olimpíadas", s => s.olimpsEstudadas >= 3],
  ["🎓", "Em dia com a série", "Dominar todos os tópicos até a sua série", s => s.serieCompleta],
  ["👑", "Matriz completa", "Dominar todos os tópicos do planner", s => s.dominados >= TOTAL_TOPICOS],
  ["📝", "Treino de prova", "Fazer a primeira prova antiga", s => estado.simulados.length >= 1],
  ["🏁", "Maratonista", "Fazer 10 provas antigas", s => estado.simulados.length >= 10],
  ["🌟", "Nota alta", "Acertar 80% ou mais numa prova antiga", s => s.melhorProva >= 0.8],
  ["📒", "Aprendendo com erros", "Revisar 10 erros do caderno", s => s.revisados >= 10],
];

// ---------- Abas ----------
document.querySelectorAll("nav.abas button").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll("nav.abas button").forEach(x => x.classList.toggle("ativa", x === b));
  document.querySelectorAll(".aba").forEach(s => s.classList.toggle("ativa", s.id === "aba-" + b.dataset.aba));
  ({ matriz: renderMatriz, historico: renderHistorico, provas: renderProvas, erros: renderErros, conquistas: renderConquistas }[b.dataset.aba] || (() => {}))();
}));

// ---------- Selects ----------
const opcoesOlimp = (todas) => (todas ? `<option value="">Todas as olimpíadas</option>` : "")
  + OLIMPIADAS.map(o => `<option value="${o.id}">${o.icone} ${esc(o.sigla)} — ${esc(o.area)}</option>`).join("");
["r-olimp", "p-olimp", "e-olimp"].forEach(id => $(id).innerHTML = opcoesOlimp(false));
["m-filtro", "h-filtro"].forEach(id => $(id).innerHTML = opcoesOlimp(true));
function preencherAssuntos(selOlimp, selAss) {
  const o = OLIMP[$(selOlimp).value];
  $(selAss).innerHTML = o.assuntos.map((a, i) => `<option value="${i}">${esc(a.nome)}</option>`).join("");
}
function preencherTopicos() {
  const o = OLIMP[$("r-olimp").value], a = o.assuntos[$("r-assunto").value];
  $("r-topico").innerHTML = a.ids.map(id => `<option value="${id}">${estado.concluidos[id] ? "✓ " : ""}${esc(TOPICOS[id].nome)}${TOPICOS[id].serie > estado.serie ? ` (${SERIE_TXT(TOPICOS[id].serie)})` : ""}</option>`).join("");
  infoTopico();
}
function infoTopico() {
  const id = $("r-topico").value, m = minutosPorTopico()[id] || 0;
  $("r-domino").checked = !!estado.concluidos[id];
  $("r-info").textContent = m ? `Você já estudou este tópico por ${fmtH(m)}.` : "Tópico novo!";
}
$("r-olimp").addEventListener("change", () => { preencherAssuntos("r-olimp", "r-assunto"); preencherTopicos(); });
$("r-assunto").addEventListener("change", preencherTopicos);
$("r-topico").addEventListener("change", infoTopico);
$("e-olimp").addEventListener("change", () => preencherAssuntos("e-olimp", "e-assunto"));

function chips(cont, lista, inicial) {
  $(cont).innerHTML = lista.map((t, i) => `<button type="button" data-v="${esc(t)}" class="${i === inicial ? "ativa" : ""}">${esc(t)}</button>`).join("");
  $(cont).addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    $(cont).querySelectorAll("button").forEach(x => x.classList.toggle("ativa", x === b));
  });
}
const chipAtivo = cont => ($(cont).querySelector(".ativa") || {}).dataset?.v || "";
chips("r-tipo", TIPOS, 1);
chips("e-motivo", MOTIVOS, 0);

// ---------- Cronômetro (continua contando mesmo se fechar a página) ----------
const CR_CHAVE = CHAVE + "-crono";
let cr = (() => { try { return JSON.parse(localStorage.getItem(CR_CHAVE)) || { acum: 0, ini: null }; } catch (e) { return { acum: 0, ini: null }; } })();
const crSalvar = () => localStorage.setItem(CR_CHAVE, JSON.stringify(cr));
const crMs = () => cr.acum + (cr.ini ? Date.now() - cr.ini : 0);
function renderCrono() {
  const s = Math.floor(crMs() / 1000);
  $("cr-tempo").textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  $("cr-play").textContent = cr.ini ? "⏸ Pausar" : crMs() ? "▶ Continuar" : "▶ Iniciar";
}
$("cr-play").addEventListener("click", () => {
  if (cr.ini) { cr.acum += Date.now() - cr.ini; cr.ini = null; $("r-min").value = Math.max(1, Math.round(cr.acum / 6e4)); }
  else cr.ini = Date.now();
  crSalvar(); renderCrono();
});
$("cr-zerar").addEventListener("click", () => { cr = { acum: 0, ini: null }; crSalvar(); renderCrono(); });

// ---------- Registrar estudo ----------
function ganhoXP(antes) {
  const depois = calcXP(), n0 = nivel(antes), n1 = nivel(depois);
  if (n1.L > n0.L) toast(`🎉 Subiu para o nível ${n1.L} — ${n1.titulo}!`);
  else if (depois > antes) toast(`+${depois - antes} XP`);
}
$("r-salvar").addEventListener("click", () => {
  if (cr.ini) $("cr-play").click();   // pausa o cronômetro e preenche os minutos
  const min = Math.round(+$("r-min").value), q = Math.max(0, Math.round(+$("r-q").value || 0)), a = Math.max(0, Math.round(+$("r-a").value || 0));
  if (!$("r-data").value) return alert("Escolha a data.");
  if (!(min > 0)) return alert("Coloque quantos minutos você estudou (ou use o cronômetro).");
  if (a > q) return alert("O número de acertos não pode ser maior que o de questões.");
  const antes = calcXP(), topico = $("r-topico").value;
  estado.registros.push({ id: novoId(), data: $("r-data").value, olimp: $("r-olimp").value, topico, min, tipo: chipAtivo("r-tipo"),
    q, a, obs: $("r-obs").value.trim() });
  if ($("r-domino").checked) estado.concluidos[topico] = estado.concluidos[topico] || $("r-data").value;
  else delete estado.concluidos[topico];
  salvar(); ganhoXP(antes);
  ["r-min", "r-q", "r-a", "r-obs"].forEach(id => $(id).value = "");
  $("cr-zerar").click();
  preencherTopicos(); renderTudo();
});

// ---------- Contagem regressiva ----------
const FASES = [["f1", "1ª fase"], ["f2", "2ª fase"]];
function eventosOlimp(o) {   // próximas provas desta olimpíada (hoje em diante)
  const d = estado.datas[o.id] || {};
  const so1 = d.f1 && !d.f2;
  return FASES.filter(([k]) => d[k] && diasAte(d[k]) >= 0)
    .map(([k, nome]) => ({ o, data: d[k], nome: so1 ? "prova" : nome, dias: diasAte(d[k]) }));
}
const da = o => o.de || "da";
const proximos = () => OLIMPIADAS.flatMap(eventosOlimp).sort((a, b) => a.data.localeCompare(b.data));
function textoFalta(o) {
  const e = eventosOlimp(o)[0], d = estado.datas[o.id] || {};
  if (e) return { ok: true, txt: e.dias === 0 ? `🏁 Hoje é a ${e.nome}!` : `⏳ ${e.dias} dia${e.dias > 1 ? "s" : ""} (${e.nome})` };
  if (d.f1 || d.f2) return { ok: false, txt: "✓ provas realizadas" };
  return { ok: false, txt: "📅 aguardando data" };
}
function renderContagem() {
  const ev = proximos(), cd = $("cd");
  if (!ev.length) {
    cd.classList.add("espera"); $("cd-t").hidden = true;
    $("cd-n").textContent = "📅";
    $("cd-r").innerHTML = "Datas das provas ainda não cadastradas";
    $("cd-prox").innerHTML = "Quando sair o calendário, cadastre as datas na aba <b>Olimpíadas & datas</b> e a contagem regressiva aparece aqui.";
    return;
  }
  const e = ev[0], resto = Math.max(0, paraData(e.data) - new Date());
  cd.classList.remove("espera"); $("cd-t").hidden = false;
  $("cd-n").textContent = e.dias > 0 ? e.dias : "Hoje!";
  $("cd-r").innerHTML = e.dias > 1 ? `dias para a <b style="color:var(--texto)">${esc(e.nome)} ${da(e.o)} ${esc(e.o.sigla)}</b>`
    : e.dias === 1 ? `dia — ${da(e.o) === "do" ? "o" : "a"} <b style="color:var(--texto)">${esc(e.o.sigla)}</b> é amanhã!` : `é dia de <b style="color:var(--texto)">${esc(e.o.sigla)}</b>. Boa prova! 🍀`;
  $("cd-d").textContent = Math.floor(resto / DIA_MS);
  $("cd-h").textContent = pad(Math.floor(resto / 36e5) % 24);
  $("cd-m").textContent = pad(Math.floor(resto / 6e4) % 60);
  $("cd-s").textContent = pad(Math.floor(resto / 1e3) % 60);
  const linhas = ev.slice(1, 4).map(x => `${esc(x.o.sigla)} (${esc(x.nome)}) em ${x.dias} dias — ${fmtData(x.data)}`);
  OLIMPIADAS.forEach(o => {
    const i = (estado.datas[o.id] || {}).insc;
    if (i) { const di = diasAte(i); if (di >= 0 && di <= 14) linhas.unshift(`<span class="alerta">📝 Inscrições ${da(o)} ${esc(o.sigla)} terminam ${di === 0 ? "hoje" : `em ${di} dia${di > 1 ? "s" : ""}`}!</span>`); }
  });
  const sem = OLIMPIADAS.filter(o => !eventosOlimp(o).length && !Object.values(estado.datas[o.id] || {}).some(v => v && v.match?.(/^\d{4}-/))).map(o => o.sigla);
  if (sem.length) linhas.push(`📅 ${sem.join(", ")}: aguardando data`);
  $("cd-prox").innerHTML = linhas.join("<br>");
}

// ---------- Olimpíadas (resumo e edição) ----------
function renderOlisResumo() {
  const s = stats();
  $("olis-resumo").innerHTML = OLIMPIADAS.map(o => {
    const f = textoFalta(o);
    return `<div class="oli" style="--c:${o.cor}"><b>${o.icone} ${esc(o.sigla)}</b><small>${esc(nivelDe(o))} • ${esc(o.area)}</small>
      <small style="margin-top:6px">${s.domPorOlimp[o.id]} de ${o.total} tópicos dominados</small>
      <div class="d ${f.ok ? "ok" : ""}">${f.txt}</div></div>`;
  }).join("");
}
function renderOlisEditar() {
  const s = stats(), m = minutosPorOlimp("");
  $("olis-editar").innerHTML = OLIMPIADAS.map(o => {
    const d = estado.datas[o.id] || {}, f = textoFalta(o), site = d.site ?? o.site;
    return `<div class="oli-ed" style="--c:${o.cor}">
      <h3>${o.icone} ${esc(o.sigla)} <span class="falta">${f.txt}</span></h3>
      <div class="sub">${esc(o.nome)} • ${esc(nivelDe(o))}${site ? ` • <a href="${esc(site)}" target="_blank" rel="noopener">site oficial</a>` : ""}${(o.links || []).map(([t, u]) => ` • <a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join("")}
        <br>${fmtH(m[o.id])} estudadas • ${s.domPorOlimp[o.id]} de ${o.total} tópicos dominados${o.quando ? `<br><i>${esc(o.quando)}</i>` : ""}</div>
      <div class="g4">
        <label class="campo"><span>Inscrições até</span><input type="date" data-o="${o.id}" data-k="insc" value="${esc(d.insc || "")}"></label>
        <label class="campo"><span>1ª fase (ou prova única)</span><input type="date" data-o="${o.id}" data-k="f1" value="${esc(d.f1 || "")}"></label>
        <label class="campo"><span>2ª fase</span><input type="date" data-o="${o.id}" data-k="f2" value="${esc(d.f2 || "")}"></label>
        <label class="campo"><span>Site</span><input type="url" data-o="${o.id}" data-k="site" value="${esc(site)}" placeholder="https://…"></label>
      </div></div>`;
  }).join("");
}
$("olis-editar").addEventListener("change", e => {
  const inp = e.target.closest("input[data-o]"); if (!inp) return;
  const d = estado.datas[inp.dataset.o] = estado.datas[inp.dataset.o] || {};
  d[inp.dataset.k] = inp.value.trim();
  salvar(); renderOlisEditar(); renderOlisResumo(); renderContagem();
});

// ---------- Gráfico de tempo ----------
let gDias = 7;
$("g-periodo").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  gDias = +b.dataset.d;
  $("g-periodo").querySelectorAll("button").forEach(x => x.classList.toggle("ativa", x === b));
  renderGrafico();
});
function renderGrafico() {
  let desde = "";
  if (gDias) { const d = new Date(); d.setDate(d.getDate() - gDias + 1); desde = isoData(d); }
  const m = minutosPorOlimp(desde), max = Math.max(1, ...Object.values(m));
  const lista = OLIMPIADAS.slice().sort((a, b) => m[b.id] - m[a.id]);
  $("g-barras").innerHTML = Object.values(m).some(v => v) ? lista.map(o =>
    `<div class="barra-l"><span>${esc(o.sigla)}</span><div class="trilho"><i style="width:${m[o.id] / max * 100}%;background:${o.cor}"></i></div><span>${fmtH(m[o.id])}</span></div>`).join("")
    : `<div class="vazio">Nenhum estudo neste período ainda.</div>`;
}

// ---------- Lateral ----------
function renderLateral() {
  const s = stats(), xp = calcXP(), n = nivel(xp);
  $("l-ic").textContent = n.icone;
  $("l-nivel").textContent = `Nível ${n.L} — ${n.titulo}`;
  $("l-xp").textContent = `${xp.toLocaleString("pt-BR")} / ${n.fim.toLocaleString("pt-BR")} XP`;
  $("l-bar").style.width = `${(xp - n.ini) / (n.fim - n.ini) * 100}%`;
  const h = hoje(), ini = isoData(inicioSemana(new Date()));
  $("k-seq").textContent = `${s.atual} dia${s.atual === 1 ? "" : "s"}`;
  $("k-hoje").textContent = fmtH(minutosNoPeriodo(h, h));
  $("k-semana").textContent = fmtH(minutosNoPeriodo(ini, h));
  $("k-total").textContent = fmtH(s.min);
  $("k-q").textContent = s.q.toLocaleString("pt-BR");
  $("k-a").textContent = s.q ? `${Math.round(s.a / s.q * 100)}%` : "–";
  $("l-meds").innerHTML = MEDALHAS.map(([ic, nome, como, f]) => `<span class="${f(s) ? "" : "off"}" title="${esc(nome)}: ${esc(como)}">${ic}</span>`).join("");
  $("l-prog").innerHTML = OLIMPIADAS.map(o => `<div class="p-oli"><div><span>${o.icone} ${esc(o.sigla)}</span><span>${s.domPorOlimp[o.id]} / ${o.total}</span></div>
    <div class="trilho fino"><i style="width:${s.domPorOlimp[o.id] / o.total * 100}%;background:${o.cor}"></i></div></div>`).join("")
    + `<div class="dica" style="margin-top:10px">Total: ${s.dominados} de ${TOTAL_TOPICOS} tópicos</div>`;
}

// ---------- Matriz ----------
$("m-filtro").addEventListener("change", renderMatriz);
$("m-serie").addEventListener("change", renderMatriz);
function renderMatriz() {
  const f = $("m-filtro").value, so = $("m-serie").checked, mt = minutosPorTopico();
  const vis = id => !so || TOPICOS[id].serie <= estado.serie;
  $("matriz").innerHTML = OLIMPIADAS.filter(o => !f || o.id === f).map(o => {
    const ids = o.assuntos.flatMap(a => a.ids).filter(vis), dom = ids.filter(id => estado.concluidos[id]).length;
    return `<div class="m-oli"><h3 style="color:${o.cor}">${o.icone} ${esc(o.sigla)} <span class="dica">${dom} de ${ids.length}</span></h3>
      <div class="trilho fino"><i style="width:${ids.length ? dom / ids.length * 100 : 0}%;background:${o.cor}"></i></div>
      ${o.assuntos.map(a => { const v = a.ids.filter(vis); if (!v.length) return "";
        return `<div class="m-ass"><span>${esc(a.nome)}</span><span>${v.filter(id => estado.concluidos[id]).length}/${v.length}</span></div>
        ${v.map(id => { const t = TOPICOS[id];
          return `<label class="m-top ${estado.concluidos[id] ? "ok" : ""}"><input type="checkbox" data-t="${id}" ${estado.concluidos[id] ? "checked" : ""}>
          <span>${esc(t.nome)} <em class="serie s${t.serie} ${t.serie > estado.serie ? "adiante" : ""}">${t.serie}ª</em></span><small>${mt[id] ? fmtH(mt[id]) : ""}</small></label>`; }).join("")}`; }).join("")}</div>`;
  }).join("");
}
$("matriz").addEventListener("change", e => {
  const id = e.target.dataset.t; if (!id) return;
  const antes = calcXP();
  if (e.target.checked) estado.concluidos[id] = hoje(); else delete estado.concluidos[id];
  salvar(); ganhoXP(antes); renderMatriz(); renderTudo(); preencherTopicos();
});

// ---------- Histórico ----------
$("h-filtro").addEventListener("change", renderHistorico);
function renderHistorico() {
  const f = $("h-filtro").value;
  const regs = estado.registros.filter(r => !f || r.olimp === f).slice().sort((a, b) => b.data.localeCompare(a.data) || b.id.localeCompare(a.id));
  if (!regs.length) { $("historico").innerHTML = `<div class="vazio">Nenhum estudo registrado ainda.</div>`; return; }
  const porDia = {}; regs.forEach(r => (porDia[r.data] = porDia[r.data] || []).push(r));
  $("historico").innerHTML = Object.entries(porDia).map(([dia, lista]) => `<div class="dia">
    <div class="dia-topo"><span style="text-transform:capitalize">${fmtDiaLongo(dia)}</span><span>${fmtH(lista.reduce((t, r) => t + r.min, 0))}</span></div>
    ${lista.map(r => { const t = TOPICOS[r.topico], o = OLIMP[r.olimp] || { cor: "#888", sigla: r.olimp };
      return `<div class="reg"><i style="background:${o.cor}"></i><div>${esc(t ? t.nome : "—")}
        <small>${esc(o.sigla)}${t ? " • " + esc(t.assunto.nome) : ""} • ${esc(r.tipo)}${r.q ? ` • ${r.a}/${r.q} acertos` : ""}</small>
        ${r.obs ? `<div class="obs">${esc(r.obs)}</div>` : ""}</div>
        <span>${fmtH(r.min)}</span><button class="x" data-id="${r.id}" title="Apagar">×</button></div>`; }).join("")}</div>`).join("");
}
$("historico").addEventListener("click", e => {
  const id = e.target.dataset.id; if (!id || !confirm("Apagar este registro?")) return;
  estado.registros = estado.registros.filter(r => r.id !== id);
  salvar(); renderHistorico(); renderTudo();
});

// ---------- Provas antigas ----------
$("p-salvar").addEventListener("click", () => {
  const acertos = Math.round(+$("p-acertos").value), total = Math.round(+$("p-total").value), min = Math.max(0, Math.round(+$("p-min").value || 0));
  if (!$("p-nome").value.trim()) return alert("Escreva qual prova foi (ex.: 2024 — 1ª fase).");
  if (!(total > 0) || !(acertos >= 0) || acertos > total) return alert("Confira acertos e total de questões.");
  if (!$("p-data").value) return alert("Escolha a data.");
  const antes = calcXP();
  estado.simulados.push({ id: novoId(), data: $("p-data").value, olimp: $("p-olimp").value, nome: $("p-nome").value.trim(), acertos, total, min });
  salvar(); ganhoXP(antes);
  ["p-nome", "p-acertos", "p-total", "p-min"].forEach(id => $(id).value = "");
  renderProvas(); renderTudo();
});
function renderProvas() {
  const l = estado.simulados.slice().sort((a, b) => b.data.localeCompare(a.data));
  if (!l.length) { $("provas").innerHTML = `<div class="vazio">Nenhuma prova antiga registrada ainda.</div>`; return; }
  const medias = OLIMPIADAS.map(o => {
    const ps = l.filter(p => p.olimp === o.id); if (!ps.length) return "";
    const med = ps.reduce((t, p) => t + p.acertos / p.total, 0) / ps.length, melhor = Math.max(...ps.map(p => p.acertos / p.total));
    return `<div class="barra-l"><span>${esc(o.sigla)}</span><div class="trilho"><i style="width:${med * 100}%;background:${o.cor}"></i></div>
      <span>${Math.round(med * 100)}% <small class="dica">(melhor ${Math.round(melhor * 100)}%)</small></span></div>`;
  }).join("");
  $("provas").innerHTML = `<p class="dica" style="margin-top:0">Média de acertos por olimpíada</p>${medias}<hr>
    <table><tr><th>Data</th><th>Olimpíada</th><th>Prova</th><th>Acertos</th><th>%</th><th>Tempo</th><th></th></tr>
    ${l.map(p => { const o = OLIMP[p.olimp] || { cor: "#888", sigla: p.olimp }, pc = Math.round(p.acertos / p.total * 100);
      return `<tr><td>${fmtData(p.data)}</td><td><span class="tag" style="background:${o.cor}">${esc(o.sigla)}</span></td><td>${esc(p.nome)}</td>
        <td>${p.acertos}/${p.total}</td><td><b style="color:${pc >= 80 ? "var(--lima)" : pc >= 50 ? "var(--amarelo)" : "var(--laranja)"}">${pc}%</b></td>
        <td>${p.min ? fmtH(p.min) : "–"}</td><td><button class="x" data-id="${p.id}" title="Apagar">×</button></td></tr>`; }).join("")}</table>`;
}
$("provas").addEventListener("click", e => {
  const id = e.target.dataset.id; if (!id || !confirm("Apagar esta prova?")) return;
  estado.simulados = estado.simulados.filter(p => p.id !== id);
  salvar(); renderProvas(); renderTudo();
});

// ---------- Caderno de erros ----------
let eFiltro = "revisar";
$("e-filtro").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  eFiltro = b.dataset.f; $("e-filtro").querySelectorAll("button").forEach(x => x.classList.toggle("ativa", x === b));
  renderErros();
});
$("e-salvar").addEventListener("click", () => {
  if (!$("e-fonte").value.trim() && !$("e-aprendi").value.trim()) return alert("Escreva de onde é a questão ou o que você aprendeu.");
  const antes = calcXP();
  estado.erros.push({ id: novoId(), data: hoje(), olimp: $("e-olimp").value, assunto: +$("e-assunto").value,
    fonte: $("e-fonte").value.trim(), motivo: chipAtivo("e-motivo"), aprendi: $("e-aprendi").value.trim(), revisado: null });
  salvar(); ganhoXP(antes);
  $("e-fonte").value = $("e-aprendi").value = "";
  renderErros(); renderTudo();
});
function renderErros() {
  const l = estado.erros.filter(e => eFiltro === "todos" || (eFiltro === "revisados" ? e.revisado : !e.revisado))
    .slice().sort((a, b) => b.data.localeCompare(a.data) || b.id.localeCompare(a.id));
  if (!l.length) { $("erros").innerHTML = `<div class="vazio">${eFiltro === "revisar" ? "Nada para revisar. 👏" : "Nenhum erro aqui."}</div>`; return; }
  $("erros").innerHTML = l.map(e => { const o = OLIMP[e.olimp] || { cor: "#888", sigla: e.olimp, assuntos: [] }, a = o.assuntos[e.assunto];
    return `<div class="erro ${e.revisado ? "revisado" : ""}" style="--c:${o.cor}">
      <div class="topo"><span class="tag" style="background:${o.cor}">${esc(o.sigla)}</span><b>${esc(e.fonte || "Questão")}${a ? ` <span class="dica">• ${esc(a.nome)}</span>` : ""}</b>
        <span class="dica">${fmtData(e.data)} • ${esc(e.motivo)}</span>
        ${e.revisado ? `<span class="dica">✓ revisado em ${fmtData(e.revisado)}</span>` : `<button class="btn sec" data-rev="${e.id}">✓ Revisei</button>`}
        <button class="x" data-id="${e.id}" title="Apagar">×</button></div>
      ${e.aprendi ? `<p>${esc(e.aprendi)}</p>` : ""}</div>`; }).join("");
}
$("erros").addEventListener("click", e => {
  const rev = e.target.dataset.rev, del = e.target.dataset.id;
  if (rev) { const antes = calcXP(); estado.erros.find(x => x.id === rev).revisado = hoje(); salvar(); ganhoXP(antes); }
  else if (del && confirm("Apagar este erro do caderno?")) { estado.erros = estado.erros.filter(x => x.id !== del); salvar(); }
  else return;
  renderErros(); renderTudo();
});

// ---------- Conquistas ----------
function renderConquistas() {
  const s = stats(), xp = calcXP(), n = nivel(xp);
  $("c-ic").textContent = n.icone;
  $("c-nivel").textContent = `Nível ${n.L} — ${n.titulo}`;
  $("c-xp").textContent = `${xp.toLocaleString("pt-BR")} XP • faltam ${(n.fim - xp).toLocaleString("pt-BR")} para o nível ${n.L + 1}`;
  $("c-bar").style.width = `${(xp - n.ini) / (n.fim - n.ini) * 100}%`;
  $("badges").innerHTML = MEDALHAS.map(([ic, nome, como, f]) => `<div class="badge ${f(s) ? "" : "off"}"><span class="ic">${ic}</span>
    <div><b>${esc(nome)}</b><small>${esc(como)}</small></div></div>`).join("");
}

// ---------- Backup manual ----------
$("b-exportar").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(estado, null, 1)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = `olimpiadas-backup-${hoje()}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
$("b-importar").addEventListener("change", e => {
  const arq = e.target.files[0]; if (!arq) return;
  const leitor = new FileReader();
  leitor.onload = () => {
    try {
      const d = JSON.parse(leitor.result);
      if (!Array.isArray(d.registros)) throw new Error();
      if (!confirm(`Importar ${resumoDados(normalizar(d))}? Os dados atuais serão substituídos.`)) return;
      aplicarDados(d); salvar(); alert("Backup importado.");
    } catch (err) { alert("Arquivo inválido."); }
    finally { e.target.value = ""; }
  };
  leitor.readAsText(arq);
});
$("b-limpar").addEventListener("click", () => {
  if (!confirm("Apagar TODOS os dados? Exporte um backup antes, se quiser guardar.")) return;
  if (!confirm("Tem certeza? Não dá para desfazer.")) return;
  estado = padrao(); salvar(); renderTudo(); preencherTopicos();
});

// ---------- Salvamento automático numa pasta do computador ----------
// O navegador guarda só a "ligação" com a pasta (no IndexedDB). Na pasta ficam:
//   olimpiadas-dados.json            -> sempre atualizado
//   backups/olimpiadas-AAAA-MM-DD.json -> uma cópia por dia (as 30 mais recentes)
const ARQ_DADOS = "olimpiadas-dados.json", MAX_BACKUPS = 30;
const temFS = "showDirectoryPicker" in window;
let pasta = null, pastaOk = false, autoTimer = null, autoUltimo = null, autoErro = "", backupFeito = "";

function idb(op, valor) {
  return new Promise((res, rej) => {
    const r = indexedDB.open("planner-olimpiadas-em-auto", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("h");
    r.onerror = () => rej(r.error);
    r.onsuccess = () => {
      const st = r.result.transaction("h", op === "get" ? "readonly" : "readwrite").objectStore("h");
      const q = op === "get" ? st.get("pasta") : op === "del" ? st.delete("pasta") : st.put(valor, "pasta");
      q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
    };
  });
}
const estadoVazio = e => !e.registros.length && !e.simulados.length && !e.erros.length
  && !Object.keys(e.concluidos).length && !Object.keys(e.datas).length;
const resumoDados = e => `${e.registros.length} estudos, ${e.simulados.length} provas antigas, ${e.erros.length} erros anotados`;
function aplicarDados(d) {
  estado = normalizar(d);
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) { /* ignora */ }
  renderTudo(); preencherTopicos(); renderOlisEditar();
  const aba = document.querySelector("nav.abas .ativa"); if (aba) aba.click();
}
async function lerPasta(p) {
  try {
    const h = await p.getFileHandle(ARQ_DADOS);
    const d = JSON.parse(await (await h.getFile()).text());
    return d && Array.isArray(d.registros) ? normalizar(d) : null;
  } catch (e) { return null; }
}
async function escrever(dir, nome, texto) {
  const h = await dir.getFileHandle(nome, { create: true });
  const w = await h.createWritable(); await w.write(texto); await w.close();
}
async function backupDiario(texto) {
  const dia = hoje(); if (backupFeito === dia) return;
  const bk = await pasta.getDirectoryHandle("backups", { create: true }), nome = `olimpiadas-${dia}.json`;
  let existe = true; try { await bk.getFileHandle(nome); } catch (e) { existe = false; }
  if (!existe) await escrever(bk, nome, texto);
  const nomes = [];
  for await (const [n] of bk.entries()) if (/^olimpiadas-\d{4}-\d\d-\d\d\.json$/.test(n)) nomes.push(n);
  nomes.sort().reverse().slice(MAX_BACKUPS).forEach(n => bk.removeEntry(n).catch(() => {}));
  backupFeito = dia;
}
async function gravarAgora() {
  if (!pasta || !pastaOk) return;
  try {
    const texto = JSON.stringify(estado, null, 1);
    await escrever(pasta, ARQ_DADOS, texto);
    await backupDiario(texto);
    autoUltimo = new Date(); autoErro = "";
  } catch (e) { pastaOk = false; autoErro = "não consegui gravar na pasta (" + e.name + ")"; }
  renderAuto();
}
function autoGravar() {
  if (!pasta || !pastaOk) return;
  clearTimeout(autoTimer); autoTimer = setTimeout(gravarAgora, 300);
}
async function conectar(p) {
  pasta = p; pastaOk = true;
  await idb("put", p).catch(() => {});
  const d = await lerPasta(p);
  if (d && !estadoVazio(d)) {
    if (estadoVazio(estado)) { aplicarDados(d); alert(`Dados carregados da pasta: ${resumoDados(estado)}.`); }
    else if (confirm(`A pasta "${p.name}" já tem dados: ${resumoDados(d)}.\nEste navegador tem: ${resumoDados(estado)}.\n\nOK = carregar os dados da PASTA\nCancelar = ver outras opções`)) aplicarDados(d);
    else if (!confirm(`Substituir os dados da pasta pelos deste navegador (${resumoDados(estado)})?\n\nCancelar = não usar esta pasta.`)) {
      pasta = null; pastaOk = false; await idb("del").catch(() => {}); renderAuto(); return;
    }
  }
  await gravarAgora();
}
async function reconectar() {
  if (!pasta) return;
  try {
    if (await pasta.requestPermission({ mode: "readwrite" }) !== "granted") return;
    pastaOk = true;
    const d = await lerPasta(pasta);
    if (d && !estadoVazio(d) && estadoVazio(estado)) aplicarDados(d);
    await gravarAgora();
  } catch (e) { autoErro = "não consegui reconectar (" + e.name + ")"; renderAuto(); }
}
function renderAuto() {
  const pill = $("auto-pill"), hora = autoUltimo ? autoUltimo.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "";
  let txt, cls, st;
  if (!temFS) {
    txt = "⚠ Sem salvamento no PC"; cls = "aviso";
    st = "Este navegador não permite gravar numa pasta. Abra no <b>Chrome</b> ou no <b>Edge</b>, ou use o backup manual.";
  } else if (pasta && pastaOk && !autoErro) {
    txt = `✓ Salvo no PC${hora ? " • " + hora : ""}`; cls = "ok";
    st = `Gravando na pasta <b>${esc(pasta.name)}</b>${hora ? " — última gravação às " + hora : ""}. Backup do dia em <b>backups/</b>.`;
  } else if (pasta) {
    txt = "⚠ Clique para reconectar a pasta"; cls = "aviso";
    st = autoErro ? `Atenção: ${esc(autoErro)}.` : `A pasta <b>${esc(pasta.name)}</b> precisa de permissão de novo. Clique em <b>Reconectar pasta</b>.`;
  } else {
    txt = "⚠ Não está salvando no PC"; cls = "";
    st = "Nenhuma pasta escolhida: os dados estão só no navegador.";
  }
  pill.textContent = txt; pill.className = "auto-pill " + cls;
  $("auto-status").innerHTML = st;
  $("auto-reconectar").hidden = !(temFS && pasta && !pastaOk);
  $("auto-desligar").hidden = !pasta;
  $("auto-pasta").disabled = !temFS;
}
$("auto-pasta").addEventListener("click", async () => {
  try { await conectar(await showDirectoryPicker({ id: "planner-olimpiadas-em", mode: "readwrite" })); }
  catch (e) { if (e.name !== "AbortError") alert("Não foi possível usar a pasta: " + e.message); }
});
$("auto-reconectar").addEventListener("click", reconectar);
$("auto-desligar").addEventListener("click", async () => {
  if (!confirm("Parar de gravar na pasta? Os arquivos continuam no computador.")) return;
  pasta = null; pastaOk = false; autoErro = ""; await idb("del").catch(() => {}); renderAuto();
});
$("auto-pill").addEventListener("click", () => {
  if (temFS && pasta && !pastaOk) reconectar();
  else document.querySelector('[data-aba="backup"]').click();
});

// ---------- Série do aluno ----------
function renderSerie() {
  $("serie").querySelectorAll("button").forEach(b => b.classList.toggle("ativa", +b.dataset.s === estado.serie));
}
$("serie").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || +b.dataset.s === estado.serie) return;
  estado.serie = +b.dataset.s; salvar();
  renderSerie(); renderTudo(); renderOlisEditar(); preencherTopicos();
  const aba = document.querySelector("nav.abas .ativa"); if (aba) aba.click();
  toast(`Série: ${SERIE_TXT(estado.serie)}`);
});

// ---------- Início ----------
function renderTudo() { renderSerie(); renderLateral(); renderOlisResumo(); renderGrafico(); renderContagem(); }
$("r-data").value = $("p-data").value = hoje();
preencherAssuntos("r-olimp", "r-assunto"); preencherTopicos();
preencherAssuntos("e-olimp", "e-assunto");
renderOlisEditar(); renderTudo(); renderCrono(); renderAuto();
setInterval(() => { renderContagem(); renderCrono(); }, 1000);
(async () => {
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if (!temFS) return;
  try {
    const p = await idb("get");
    if (p) {
      pasta = p;
      pastaOk = (await p.queryPermission({ mode: "readwrite" })) === "granted";
      if (pastaOk) {
        const d = await lerPasta(p);
        if (d && !estadoVazio(d) && estadoVazio(estado)) aplicarDados(d);
        await gravarAgora();
      }
    }
  } catch (e) { /* ignora */ }
  renderAuto();
})();
