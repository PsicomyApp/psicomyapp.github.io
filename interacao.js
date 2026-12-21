'use strict';
const menu = document.querySelector('#menu');
const toggle = document.querySelector('.hamburger');
const links = Array.from(menu.querySelectorAll('a'));
const sections = links.map(link => document.querySelector(link.hash));
const header = document.querySelector('.cabeca');

function menuState(open) {
  menu.classList.toggle('aberto', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}

toggle.addEventListener('click', () => menuState(!menu.classList.contains('aberto')));
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) menuState(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('aberto')) {
    menuState(false);
    toggle.focus();
  }
});
header.addEventListener('focusout', e => {
  if (e.relatedTarget && !header.contains(e.relatedTarget)) menuState(false);
});
window.matchMedia('(max-width:56.99rem)').addEventListener('change',()=>menuState(false));

let active;
function setSection() {
  const position = header.offsetHeight + Math.min(120,innerHeight * .24);
  let index = sections.findLastIndex(section => section.getBoundingClientRect().top <= position);
  index = Math.max(0,index);
  if (sections.at(-1).getBoundingClientRect().top <= innerHeight * .62 ||
      scrollY + innerHeight >= document.documentElement.scrollHeight - 4) index = sections.length - 1;
  if (index === active) return;
  active = index;
  links.forEach((link,i) => {
    if (index === i) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',setSection,{passive:true});
window.addEventListener('resize',setSection);
window.addEventListener('load',setSection);
setSection();

function configurarGaleria(galeria) {
  const faixa = galeria.querySelector('.fotos');
  const fotos = [...faixa.children];
  const marcadores = galeria.querySelector('.marcadores');
  const aviso = galeria.querySelector('.aviso-foto');
  const contador = galeria.querySelector('.contagem b');
  const ampliacao = galeria.querySelector('dialog');
  const imagem = new Image();
  imagem.draggable = false;
  ampliacao.querySelector('.controles-fotos').before(imagem);
  const legenda = ampliacao.querySelector('#foto-legenda');
  const nome = i => fotos[i].querySelector('span').textContent;
  const titulo = i => (i + 1) + ' de ' + fotos.length + ' · ' + nome(i);
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)');
  let atual = 0;
  let ampliada = 0;
  const pontos = fotos.map((foto,i) => {
    const ponto = document.createElement('button');
    ponto.type = 'button';
    ponto.setAttribute('aria-label','Mostrar foto ' + titulo(i));
    if (i === 0) ponto.setAttribute('aria-current','true');
    ponto.addEventListener('click',() => mostrar(i));
    marcadores.append(ponto);
    foto.addEventListener('click',() => {
      ampliar(i);
      ampliacao.showModal();
    });
    return ponto;
  });

  function ampliar(i) {
    ampliada = i;
    const original = fotos[i].querySelector('img');
    imagem.src = original.src;
    imagem.alt = original.alt;
    legenda.textContent = titulo(i);
  }
  function mostrar(i) {
    if (i === atual) return;
    const moverFoco = faixa.contains(document.activeElement);
    const direcao = (i - atual + fotos.length) % fotos.length <= fotos.length / 2 ? 1 : -1;
    pontos[atual].removeAttribute('aria-current');
    atual = i;
    pontos[i].setAttribute('aria-current','true');
    contador.textContent = String(i + 1).padStart(2,'0');
    aviso.textContent = titulo(i);
    // A ordem de leitura e de tabulação acompanha a ordem visível.
    while (faixa.firstElementChild !== fotos[i]) {
      if (direcao === 1) faixa.append(faixa.firstElementChild);
      else faixa.prepend(faixa.lastElementChild);
    }
    if (moverFoco) fotos[i].focus({preventScroll:true});
    if (!reduzir.matches) faixa.animate([
      {opacity:.62,transform:'translateX(' + (direcao * 12) + 'px)'},
      {opacity:1,transform:'translateX(0)'}
    ],{duration:260,easing:'ease-out'});
  }
  function avancar(passo) {
    const indice = ((ampliacao.open ? ampliada : atual) + passo + fotos.length) % fotos.length;
    if (ampliacao.open) ampliar(indice);
    else mostrar(indice);
  }
  galeria.querySelectorAll('[data-passo]').forEach(botao => {
    botao.addEventListener('click',() => avancar(Number(botao.dataset.passo)));
  });
  galeria.addEventListener('keydown',e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      avancar(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  ampliacao.addEventListener('click',e => {
    if (e.target === ampliacao) ampliacao.close();
  });
  for (const area of [faixa,imagem]) {
    let inicio;
    let deslizou = false;
    area.addEventListener('pointerdown',e => {
      if (!e.isPrimary || e.button !== 0) return;
      deslizou = false;
      inicio = e;
      (e.target.closest('button') || area).setPointerCapture(e.pointerId);
    });
    area.addEventListener('pointercancel',() => { inicio = null; });
    area.addEventListener('pointerup',e => {
      if (e.pointerId !== inicio?.pointerId) return;
      const dx = e.clientX - inicio.clientX;
      const dy = e.clientY - inicio.clientY;
      inicio = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
      deslizou = true;
      avancar(dx < 0 ? 1 : -1);
    });
    area.addEventListener('click',e => {
      if (deslizou && e.detail !== 0) e.stopPropagation();
    },true);
  }
}
configurarGaleria(document.querySelector('#nosso-espaco'));

const info = [
  [
    'A avaliação reúne entrevistas, observações e testes para investigar habilidades como memória, atenção, linguagem e raciocínio. O profissional considera a história da pessoa e o que acontece em casa, na escola ou no trabalho.',
    'Na devolutiva, o psicólogo explica os resultados, responde às dúvidas e conversa sobre os próximos passos.'
  ],
  [
    'Na psicoterapia, você conversa com um psicólogo sobre experiências, sentimentos e escolhas. O ponto de partida pode ser uma mudança na rotina, um conflito ou uma dificuldade que se repete.',
    'O Espaço Neurofoco oferece psicoterapia individual e em grupo. Converse com a equipe sobre as possibilidades para a sua faixa etária.'
  ],
  [
    'A reabilitação parte de situações concretas que se tornaram difíceis, como lembrar compromissos, organizar materiais ou seguir as etapas de uma tarefa.',
    'Com o profissional, a pessoa define objetivos e experimenta recursos como lembretes, exercícios e mudanças na rotina. As estratégias são revistas conforme as necessidades do dia a dia.'
  ]
];
const dialog = document.querySelector('#janela');
const details = document.querySelector('#informacao');
const appointment = document.querySelector('#agendamento');
const select = document.querySelector('#opcoes');
const cta = document.querySelector('#whatsapp');
const next = document.querySelector('#escolher');
const topic = document.querySelector('#nome-servico');
function prepareLink() {
  const request = select.value === 'triagem'
    ? 'gostaria de agendar uma primeira conversa com a equipe.'
    : 'gostaria de saber sobre horários para ' + select.selectedOptions[0].textContent.toLowerCase() + '.';
  cta.href = 'https://wa.me/5531996711491?text=' + encodeURIComponent('Olá, Espaço Neurofoco! ' + request[0].toUpperCase() + request.slice(1));
}
function showDialog(isAppointment) {
  dialog.setAttribute('aria-labelledby',isAppointment ? 'motivo' : 'nome-servico');
  appointment.hidden = !isAppointment;
  details.hidden = isAppointment;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  if(isAppointment) select.focus({preventScroll:true});
  else dialog.querySelector('.fechar').focus({preventScroll:true});
}
function schedule(value) {
  select.value = value || 'triagem';
  prepareLink();
  showDialog(true);
}
document.querySelectorAll('[data-agenda]').forEach(btn => {
  btn.addEventListener('click', () => schedule(btn.dataset.agenda));
});
document.querySelectorAll('[data-servico]').forEach(btn => {
  btn.addEventListener('click', () => {
    const index = btn.dataset.servico;
    const card = btn.closest('article');
    topic.textContent = card.querySelector('h3').textContent;
    details.querySelector('use').setAttribute('href',card.querySelector('use').getAttribute('href'));
    document.querySelector('#paragrafo').textContent = info[index][0];
    document.querySelector('#exemplo').textContent = info[index][1];
    next.dataset.index = index;
    showDialog(false);
  });
});
next.addEventListener('click', () => schedule(next.dataset.index));
select.addEventListener('change',prepareLink);
dialog.addEventListener('click', e => {
  if (e.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if(e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
});
