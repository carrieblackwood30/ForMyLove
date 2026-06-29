// Элементы
const quizScreen = document.getElementById('quizScreen');
const wordScreen = document.getElementById('wordScreen');
const catchScreen = document.getElementById('catchScreen');
const finalScreen = document.getElementById('finalScreen');

const questionEl = document.getElementById('question');
const answersEl = document.getElementById('answers');
const startBtn = document.getElementById('startBtn');

const tilesEl = document.getElementById('tiles');
const phraseIndicator = document.getElementById('phraseIndicator');
const wordFeedback = document.getElementById('wordFeedback');
const skipWord = document.getElementById('skipWord');

const catchArea = document.getElementById('catchArea');
const scoreEl = document.getElementById('score');
const skipCatch = document.getElementById('skipCatch');

const restartBtn = document.getElementById('restartBtn');

const musicToggle = document.getElementById('musicToggle');
const finalAudio = document.getElementById('finalAudio');

const audioUnlock = document.getElementById('audioUnlock');
const unlockBtn = document.getElementById('unlockBtn');

// Данные опросника
const questions = [
  { q: "Когда я написал тебе в Instagram?", answers: ["18 мая","20 мая","15 мая"], correct: "18 мая" },
  { q: "Как зовут мою кошку?", answers: ["Ягода","Милка","Снежинка"], correct: "Ягода" },
  { q: "Какой первый комплимент я сделал?", answers: ["Очень красивые глаза","Ты милая","Улыбка как солнце"], correct: "Очень красивые глаза" },
  { q: "Что ты думаешь обо мне?", answers: ["Ты милый","Мне нравится с тобой общаться","С тобой я чувствую себя комфортно"], correct: null }
];

let qIndex = 0;
let correctCount = 0;

// WebAudio vars
let audioContext = null;
let analyser = null;
let sourceNode = null;
let animationInterval = null;

// Инициализация опросника
startBtn.addEventListener('click', () => {
  startBtn.style.display = 'none';
  showQuestion();
});

function showQuestion(){
  if(qIndex >= questions.length){
    if(correctCount >= questions.length - 1){
      goToWordGame();
    } else {
      triggerWrong();
    }
    return;
  }
  const cur = questions[qIndex];
  questionEl.textContent = cur.q;
  answersEl.innerHTML = '';
  cur.answers.forEach(a => {
    const div = document.createElement('div');
    div.className = 'answer';
    div.textContent = a;
    div.addEventListener('click', () => handleAnswer(a, cur));
    answersEl.appendChild(div);
  });
}

function handleAnswer(answer, cur){
  if(cur.correct === null){
    qIndex++;
    showQuestion();
    return;
  }
  if(answer === cur.correct){
    correctCount++;
    qIndex++;
    showQuestion();
  } else {
    triggerWrong();
  }
}

function triggerWrong(){
  questionEl.textContent = "Ой, не угадала — попробуем снова 😢";
  answersEl.innerHTML = '';
  qIndex = 0;
  correctCount = 0;
  startBtn.style.display = 'block';
  startBtn.textContent = 'Попробовать снова';

  for(let i=0;i<18;i++){
    const s = document.createElement('div');
    s.className = 'sad';
    s.textContent = '😢';
    s.style.left = Math.random() * (window.innerWidth - 40) + 'px';
    s.style.top = window.innerHeight + 'px';
    s.style.fontSize = 18 + Math.random()*26 + 'px';
    document.body.appendChild(s);
    animateFloat(s, 3500 + Math.random()*2000);
    setTimeout(()=> s.remove(), 6000);
  }
}

// Переход к "Собери слово"
function goToWordGame(){
  quizScreen.style.display = 'none';
  wordScreen.style.display = 'block';
  prepareWordGame();
}

// --- Собери слово ---
const targetPhrase = 'Ты мне очень нравишься';
const expected = targetPhrase.replace(/\s+/g,''); // без пробелов
let currentIndex = 0;

function prepareWordGame(){
  tilesEl.innerHTML = '';
  phraseIndicator.innerHTML = '';
  wordFeedback.textContent = '';
  currentIndex = 0;

  // Индикатор: показываем слоты с пробелами и подчёркиваниями
  for(let ch of targetPhrase){
    const slot = document.createElement('div');
    slot.className = 'phrase-slot';
    slot.textContent = (ch === ' ') ? ' ' : '_';
    phraseIndicator.appendChild(slot);
  }

  // Создаём плитки букв: ровно те буквы, которые нужны (с учётом повторов)
  const letters = expected.split(''); // все буквы без пробелов, с повторениями
  const shuffled = shuffleArray(letters.slice());

  shuffled.forEach((ch, i) => {
    const t = document.createElement('div');
    t.className = 'tile';
    t.textContent = ch;
    t.style.animationDelay = (i * 70) + 'ms';
    t.addEventListener('click', () => {
      if(t.classList.contains('used')) return;
      const expectedChar = expected[currentIndex];
      if(ch === expectedChar){
        t.classList.add('used');
        fillNextSlot(ch);
        currentIndex++;
        wordFeedback.textContent = 'Отлично!';
        if(currentIndex >= expected.length){
          wordFeedback.textContent = 'Фраза собрана! Переходим к сердечкам ❤️';
          setTimeout(()=> {
            wordScreen.style.display = 'none';
            goToCatchGame();
          }, 900);
        }
      } else {
        wordFeedback.textContent = 'Не та буква, попробуй ещё';
        t.animate([{transform:'translateY(0)'},{transform:'translateY(-8px)'},{transform:'translateY(0)'}],{duration:220});
      }
    });
    tilesEl.appendChild(t);
  });
}

// Заполняет следующий слот в индикаторе (пропуская пробелы)
function fillNextSlot(char){
  const slots = Array.from(phraseIndicator.children);
  for(let slot of slots){
    if(slot.textContent === '_' ){
      slot.textContent = char;
      slot.classList.add('filled');
      break;
    }
  }
}

skipWord.addEventListener('click', () => {
  wordScreen.style.display = 'none';
  goToCatchGame();
});

// --- Поймай сердечки ---
function goToCatchGame(){
  catchScreen.style.display = 'block';
  scoreEl.textContent = '0';
  let score = 0;
  catchArea.style.position = 'relative';

  const spawnInterval = 600;
  const intervalId = setInterval(()=> {
    spawnHeart(catchArea);
  }, spawnInterval);

  function onClick(e){
    if(e.target && e.target.classList.contains('heart')){
      score++;
      scoreEl.textContent = score;
      e.target.remove();
      if(score >= 20){
        clearInterval(intervalId);
        catchArea.removeEventListener('click', onClick);
        setTimeout(()=> {
          catchScreen.style.display = 'none';
          showFinal();
        }, 600);
      }
    }
  }
  catchArea.addEventListener('click', onClick);

  skipCatch.onclick = () => {
    clearInterval(intervalId);
    catchArea.removeEventListener('click', onClick);
    catchScreen.style.display = 'none';
    showFinal();
  };
}

function spawnHeart(container){
  const rect = container.getBoundingClientRect();
  const h = document.createElement('div');
  h.className = 'heart';
  h.textContent = '❤️';
  const size = 18 + Math.random()*28;
  h.style.fontSize = size + 'px';
  // позиция внутри контейнера
  const left = Math.random() * Math.max(20, rect.width - 40);
  const top = rect.height - 40; // старт снизу
  h.style.left = left + 'px';
  h.style.top = top + 'px';
  h.style.position = 'absolute';
  container.appendChild(h);
  // анимируем вверх внутри контейнера
  animateFloatRelative(h, container, 3500 + Math.random()*2000, - (rect.height + 120));
  setTimeout(()=> { if(h.parentElement) h.remove(); }, 6000);
}

// --- Финал с автоматическим запуском музыки ---
function showFinal(){
  finalScreen.style.display = 'block';

  // Скрываем кнопку управления по умолчанию; покажем только при необходимости
  musicToggle.style.display = 'none';

  // Попытка автозапуска
  attemptAutoPlay().then(started => {
    if(started){
      // автозапуск успешен — показываем паузу и запускаем анализ
      musicToggle.style.display = 'inline-block';
      musicToggle.textContent = 'Пауза';
      startAudioAnalysis(finalAudio);
    } else {
      // автозапуск заблокирован — показываем экран разблокировки
      audioUnlock.style.display = 'flex';
      // при нажатии — запускаем звук и анализ
      unlockBtn.onclick = async () => {
        audioUnlock.style.display = 'none';
        try {
          await finalAudio.play();
          musicToggle.style.display = 'inline-block';
          musicToggle.textContent = 'Пауза';
          startAudioAnalysis(finalAudio);
        } catch(e){
          // если всё ещё не удалось — оставляем подсказку
          alert('Не удалось воспроизвести музыку автоматически. Нажми кнопку "Включить музыку".');
        }
      };
    }
  });

  // Кнопка пауза/воспроизведение
  musicToggle.onclick = async () => {
    if(finalAudio.paused){
      try {
        await finalAudio.play();
        musicToggle.textContent = 'Пауза';
        startAudioAnalysis(finalAudio);
      } catch(e){
        // если автоплей блокирует — покажем подсказку
        audioUnlock.style.display = 'flex';
      }
    } else {
      finalAudio.pause();
      musicToggle.textContent = 'Включить музыку';
      stopAudioAnalysis();
    }
  };

  finalAudio.onended = () => {
    musicToggle.textContent = 'Включить музыку';
    stopAudioAnalysis();
  };

  restartBtn.onclick = () => {
    stopAudioAnalysis();
    location.reload();
  };
}

// Попытка автозапуска: возращает Promise<boolean>
async function attemptAutoPlay(){
  if(!finalAudio.src) return false;
  try {
    // Попытка play() — многие браузеры разрешают play() если звук отключён или короткий
    const playPromise = finalAudio.play();
    if(playPromise !== undefined){
      await playPromise;
    }
    // Если воспроизведение началось — создаём контекст и анализатор
    return true;
  } catch(e){
    // play() отклонён — автоплей заблокирован
    return false;
  }
}

// Запуск WebAudio анализатора для синхронизации всплесков
function startAudioAnalysis(audioEl){
  if(audioContext) return;
  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  analyser = audioContext.createAnalyser();
  analyser.fftSize = 256;
  sourceNode = audioContext.createMediaElementSource(audioEl);
  sourceNode.connect(analyser);
  analyser.connect(audioContext.destination);

  const data = new Uint8Array(analyser.frequencyBinCount);
  let lastBeat = 0;

  animationInterval = setInterval(() => {
    analyser.getByteFrequencyData(data);
    // простая оценка "энергии" — среднее значение
    let sum = 0;
    const len = data.length;
    for(let i=0;i<len;i++){
      sum += data[i];
    }
    const avg = sum / len;
    const now = performance.now();
    if(avg > 40 && (now - lastBeat) > 220){
      spawnFinalHearts(Math.min(6, Math.floor(avg / 20)));
      lastBeat = now;
    }
  }, 120);
}

function stopAudioAnalysis(){
  if(animationInterval) clearInterval(animationInterval);
  animationInterval = null;
  if(sourceNode){
    try { sourceNode.disconnect(); } catch(e){}
    sourceNode = null;
  }
  if(analyser){
    try { analyser.disconnect(); } catch(e){}
    analyser = null;
  }
  if(audioContext){
    try { audioContext.close(); } catch(e){}
    audioContext = null;
  }
}

// создаёт сердечки в финале (в документе), которые поднимаются
function spawnFinalHearts(count){
  for(let i=0;i<count;i++){
    const h = document.createElement('div');
    h.className = 'heart';
    h.textContent = '❤️';
    h.style.fontSize = 16 + Math.random()*28 + 'px';
    h.style.left = (20 + Math.random() * (window.innerWidth - 40)) + 'px';
    h.style.top = window.innerHeight + 'px';
    document.body.appendChild(h);
    animateFloat(h, 3000 + Math.random()*2000);
    setTimeout(()=> h.remove(), 7000);
  }
}

// --- Утилиты ---
function shuffleArray(arr){
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]] = [arr[j],arr[i]];
  }
  return arr;
}

// анимация для элементов внутри контейнера (позиционирование относительно контейнера)
function animateFloatRelative(el, container, duration = 3500, deltaY = -700){
  const start = performance.now();
  const amplitude = 20 + Math.random()*40;
  function frame(t){
    const p = Math.min(1, (t - start)/duration);
    const ease = 1 - Math.pow(1-p, 3);
    el.style.transform = `translateY(${ease * deltaY}px) translateX(${Math.sin(p*6.28)*amplitude}px)`;
    el.style.opacity = String(1 - p);
    if(p < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// анимация для элементов, добавленных в document.body (использует абсолютные координаты окна)
function animateFloat(el, duration = 3500, deltaY = -700){
  const start = performance.now();
  const amplitude = 40 + Math.random()*80;
  function frame(t){
    const p = Math.min(1, (t - start)/duration);
    const ease = 1 - Math.pow(1-p, 3);
    el.style.transform = `translateY(${ease * deltaY}px) translateX(${Math.sin(p*6.28)*amplitude}px)`;
    el.style.opacity = String(1 - p);
    if(p < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
