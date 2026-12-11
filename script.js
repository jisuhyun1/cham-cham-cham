const DIRS = {
  up:     {name: '위',     img: 'images/dog-up.webp'},
  down:   {name: '아래',   img: 'images/dog-down.webp'},
  left:   {name: '왼쪽',   img: 'images/dog-left.webp'},
  right:  {name: '오른쪽', img: 'images/dog-right.webp'},
  center: {name: '가만히', img: 'images/dog-center.webp'}
};
const KEYS = Object.keys(DIRS);
const TOTAL_ROUNDS = 5;
const WIN_SCORE = 3; // 5판 3선

let me = 0, cpu = 0, round = 1, over = false, busy = false, record = [];

const $ = id => document.getElementById(id);
const buttons = document.querySelectorAll('#pad button');

KEYS.forEach(k => { new Image().src = DIRS[k].img; new Image().src = `images/hand-${k}.webp`; }); // 미리 불러오기

function render() {
  $('scoreMe').textContent = me;
  $('scoreCpu').textContent = cpu;
  $('roundInfo').textContent = `${Math.min(round, TOTAL_ROUNDS)} / ${TOTAL_ROUNDS}판`;
  $('record').innerHTML = Array.from({length: TOTAL_ROUNDS}, (_, i) =>
    `<span class="${record[i] || ''}"></span>`).join('');
}

function setHand(dir) { $('hand').src = `images/hand-${dir}.webp`; }
function setDog(dir)  { $('dog').src = DIRS[dir].img; }

function play(dir) {
  if (over || busy) return;
  busy = true;
  const face = KEYS[Math.floor(Math.random() * KEYS.length)]; // 5방향 균등
  buttons.forEach(b => { b.classList.toggle('selected', b.dataset.dir === dir); b.disabled = true; });

  // 손과 얼굴이 동시에 방향을 바꿈
  setHand(dir);
  setDog(face);
  $('handText').textContent = '나: ' + DIRS[dir].name;
  $('faceText').textContent = '강아지: ' + DIRS[face].name;

  const won = dir === face;
  won ? me++ : cpu++;
  record.push(won ? 'o' : 'x');
  $('stage').className = 'stage ' + (won ? 'win' : 'lose');
  $('message').textContent = won ? '🎉 이겼다! (방향 일치)' : '😢 졌다... (방향 불일치)';
  render();

  setTimeout(() => {
    if (me >= WIN_SCORE || cpu >= WIN_SCORE) finish();
    else { round++; render(); next(); }
  }, 1300);
}

function next() {
  busy = false;
  buttons.forEach(b => { b.disabled = false; b.classList.remove('selected'); });
  $('stage').className = 'stage';
  setDog('center');
  setHand('center');
  $('faceText').textContent = '강아지: ?';
  $('handText').textContent = '나: 방향을 골라요';
  $('message').textContent = `${round}판: 방향을 골라요!`;
}

function finish() {
  over = true;
  const won = me > cpu;
  $('resultCard').className = 'result-card ' + (won ? 'win' : 'lose');
  $('resultTitle').textContent = won ? '🏆 최종 승리!' : '💔 최종 패배';
  $('resultDetail').textContent = `결과: 나 ${me} : ${cpu} 강아지`;
  $('result').classList.remove('hidden');
}

function lock() {
  busy = true;
  buttons.forEach(b => { b.disabled = true; b.classList.remove('selected'); });
}

// READY → GO! 를 보여준 뒤 게임 시작
function countdown() {
  const box = $('countdown'), txt = $('countText');
  const show = (t, go) => {
    txt.textContent = t;
    box.classList.toggle('go', go);
    txt.style.animation = 'none'; void txt.offsetWidth; txt.style.animation = ''; // 애니메이션 다시 재생
  };
  box.classList.remove('hidden');
  show('READY', false);
  setTimeout(() => show('GO!', true), 1000);
  setTimeout(() => { box.classList.add('hidden'); next(); }, 1700);
}

function reset() {
  me = 0; cpu = 0; round = 1; over = false; record = [];
  $('result').classList.add('hidden');
  $('start').classList.add('hidden');
  lock();
  render();
  $('stage').className = 'stage';
  setDog('center'); setHand('center');
  $('faceText').textContent = '강아지: ?';
  $('handText').textContent = '나: 방향을 골라요';
  countdown();
}

buttons.forEach(b => b.addEventListener('click', () => play(b.dataset.dir)));
$('restart').addEventListener('click', reset);
$('startBtn').addEventListener('click', reset);
setHand('center');
lock();
$('message').textContent = '시작 버튼을 눌러요';
render();
