const revealItems = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.12 });
revealItems.forEach(item => observer.observe(item));

const progressBar = document.getElementById('progressBar');
const toTop = document.getElementById('toTop');
window.addEventListener('scroll', () => {
  const height = document.documentElement.scrollHeight - window.innerHeight;
  const scrolled = height > 0 ? (window.scrollY / height) * 100 : 0;
  progressBar.style.width = `${scrolled}%`;
  toTop.classList.toggle('show', window.scrollY > 600);
  setActiveLink();
});

if (toTop) {
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

const menuBtn = document.getElementById('menuBtn');
const navLinks = document.getElementById('navLinks');
if (menuBtn && navLinks) {
  menuBtn.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => navLinks.classList.remove('open')));
}

const accordionButtons = document.querySelectorAll('.accordion-btn');
accordionButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const panel = btn.nextElementSibling;
    panel.classList.toggle('open');
  });
});

const indexLinks = document.querySelectorAll('.side-index a');
const sections = [...document.querySelectorAll('section[id], .subsection[id]')];
function setActiveLink() {
  let currentId = '';
  sections.forEach(section => {
    const rect = section.getBoundingClientRect();
    if (rect.top <= 150 && rect.bottom > 150) currentId = section.id;
  });
  indexLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`));
}
setActiveLink();

const searchInput = document.getElementById('searchInput');
const clearSearch = document.getElementById('clearSearch');
const searchableArea = document.querySelector('main');

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function removeHighlights() {
  document.querySelectorAll('mark').forEach(mark => {
    const parent = mark.parentNode;
    parent.replaceChild(document.createTextNode(mark.textContent), mark);
    parent.normalize();
  });
}

function highlightTerm(term) {
  removeHighlights();
  const value = term.trim();
  if (!value) return;
  const regex = new RegExp(escapeRegExp(value), 'gi');
  const walker = document.createTreeWalker(searchableArea, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      const blocked = ['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT'];
      if (blocked.includes(parent.tagName)) return NodeFilter.FILTER_REJECT;
      if (!node.nodeValue || !regex.test(node.nodeValue)) return NodeFilter.FILTER_REJECT;
      regex.lastIndex = 0;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    const fragment = document.createDocumentFragment();
    const parts = node.nodeValue.split(regex);
    parts.forEach(part => {
      if (part.toLowerCase() === value.toLowerCase()) {
        const mark = document.createElement('mark');
        mark.textContent = part;
        fragment.appendChild(mark);
      } else {
        fragment.appendChild(document.createTextNode(part));
      }
    });
    node.parentNode.replaceChild(fragment, node);
  });
  const firstMark = document.querySelector('mark');
  if (firstMark) firstMark.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

if (searchInput && clearSearch) {
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') highlightTerm(searchInput.value);
  });
  clearSearch.addEventListener('click', () => {
    searchInput.value = '';
    removeHighlights();
  });
}

const quiz = [
  {
    question: '¿Qué reemplaza el pronombre?',
    answers: ['Al verbo conjugado', 'Al nombre o sustantivo', 'Al modo indicativo'],
    correct: 1,
    explain: 'El pronombre reemplaza al nombre o sustantivo.'
  },
  {
    question: '¿Qué pronombres expresan pertenencia?',
    answers: ['Posesivos', 'Demostrativos', 'Indefinidos'],
    correct: 0,
    explain: 'Los posesivos expresan pertenencia: mío, tuyo, suyo.'
  },
  {
    question: '¿Qué indica el tiempo verbal?',
    answers: ['La distancia del hablante', 'El momento en que se realiza la acción', 'La pertenencia de un sustantivo'],
    correct: 1,
    explain: 'El tiempo señala el momento en el que se realiza la acción del verbo.'
  },
  {
    question: '¿Qué forma no personal termina en -ando o -iendo?',
    answers: ['Infinitivo', 'Gerundio', 'Participio'],
    correct: 1,
    explain: 'El gerundio expresa acción en desarrollo y termina en -ando o -iendo.'
  },
  {
    question: '¿Qué modo expresa orden, mandato y ruego?',
    answers: ['Indicativo', 'Subjuntivo', 'Imperativo'],
    correct: 2,
    explain: 'El modo imperativo expresa orden, mandato y ruego.'
  },
  {
    question: '¿Qué verbos sirven de enlace entre el sujeto y el predicado?',
    answers: ['Copulativos', 'Transitivos', 'Defectivos'],
    correct: 0,
    explain: 'Los verbos copulativos sirven de enlace entre el sujeto y el predicado.'
  }
];

let currentQuestion = 0;
let score = 0;
const questionText = document.getElementById('questionText');
const answers = document.getElementById('answers');
const feedback = document.getElementById('feedback');
const questionCounter = document.getElementById('questionCounter');
const restartQuiz = document.getElementById('restartQuiz');

function renderQuiz() {
  const item = quiz[currentQuestion];
  questionCounter.textContent = `Pregunta ${currentQuestion + 1} de ${quiz.length}`;
  questionText.textContent = item.question;
  feedback.textContent = '';
  feedback.className = 'feedback';
  answers.innerHTML = '';
  item.answers.forEach((answer, index) => {
    const btn = document.createElement('button');
    btn.className = 'answer-btn';
    btn.textContent = answer;
    btn.addEventListener('click', () => checkAnswer(btn, index));
    answers.appendChild(btn);
  });
}

function checkAnswer(button, index) {
  const item = quiz[currentQuestion];
  const buttons = answers.querySelectorAll('button');
  buttons.forEach(btn => btn.disabled = true);
  if (index === item.correct) {
    button.classList.add('correct');
    score++;
    feedback.textContent = `Correcto. ${item.explain}`;
    feedback.classList.add('good');
  } else {
    button.classList.add('incorrect');
    buttons[item.correct].classList.add('correct');
    feedback.textContent = `Revisa: ${item.explain}`;
    feedback.classList.add('bad');
  }
  setTimeout(() => {
    currentQuestion++;
    if (currentQuestion < quiz.length) {
      renderQuiz();
    } else {
      showScore();
    }
  }, 1500);
}

function showScore() {
  questionCounter.textContent = 'Resultado final';
  questionText.textContent = `Obtuviste ${score} de ${quiz.length} respuestas correctas.`;
  answers.innerHTML = '<p class="note">Puedes reiniciar la actividad para practicar de nuevo.</p>';
  feedback.textContent = score >= 5 ? 'Excelente repaso.' : 'Sigue repasando las tarjetas y tablas.';
  feedback.className = score >= 5 ? 'feedback good' : 'feedback bad';
}

if (restartQuiz) {
  restartQuiz.addEventListener('click', () => {
    currentQuestion = 0;
    score = 0;
    renderQuiz();
  });
}

if (questionText && answers && feedback && questionCounter) {
  renderQuiz();
}
