const DIRS = {
  up:     {name: '위',     img: 'images/dog-up.webp'},
  down:   {name: '아래',   img: 'images/dog-down.webp'},
  left:   {name: '왼쪽',   img: 'images/dog-left.webp'},
  right:  {name: '오른쪽', img: 'images/dog-right.webp'},
  center: {name: '가만히', img: 'images/dog-center.webp'}
};
const KEYS = Object.keys(DIRS);

// 강아지가 피할 때마다 머리 위에 뜨는 말풍선
const TAUNTS = [
  '피했다!', '얏호~', '나 잡아 봐라~~', '메롱~', '여기야 여기~',
  '헤헤, 못 잡지?', '한 번 더 해 봐~', '느리다 느려~', '쉿! 안 걸려~', '에헤헤~ 땡!'
];

// 졌다고 시무룩해진 강아지가 승리 화면에서 하는 말
const SAD = [
  '또 하자ㅜ', '잘하네ㅠㅠ', '다시 한 번 더ㅠ!', '잡혔다ㅠㅠ', '한 판만 더 하자ㅜㅜ',
  '너무 잘하잖아ㅠㅠ', '다시 도망갈래ㅠ!', '졌다ㅠㅠ 또 해줘~'
];

let tries = 0, over = false, busy = false, lastTaunt = -1;

const $ = id => document.getElementById(id);
const buttons = document.querySelectorAll('#pad button');

KEYS.forEach(k => { new Image().src = DIRS[k].img; new Image().src = `images/hand-${k}.webp`; }); // 미리 불러오기

function render() { $('tries').textContent = tries; }

function setHand(dir) { $('hand').src = `images/hand-${dir}.webp`; }
function setDog(dir)  { $('dog').src = DIRS[dir].img; }

function taunt() {
  let i;
  do { i = Math.floor(Math.random() * TAUNTS.length); } while (i === lastTaunt && TAUNTS.length > 1);
  lastTaunt = i;
  const b = $('bubble');
  b.textContent = TAUNTS[i];
  b.classList.remove('hidden');
  b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; // 말풍선 애니메이션 다시 재생
}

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

  tries++;
  render();

  if (dir === face) {                       // 방향 일치 → 사용자 승리, 바로 종료
    $('stage').className = 'stage win';
    $('message').textContent = '🎉 잡았다! (방향 일치)';
    $('bubble').classList.add('hidden');
    setTimeout(finish, 1100);
  } else {                                  // 불일치 → 강아지가 피함
    $('stage').className = 'stage lose';
    $('message').textContent = '😢 피했다... (방향 불일치)';
    taunt();
    setTimeout(next, 1400);
  }
}

function next() {
  busy = false;
  buttons.forEach(b => { b.disabled = false; b.classList.remove('selected'); });
  $('stage').className = 'stage';
  $('bubble').classList.add('hidden');
  setDog('center');
  setHand('center');
  $('faceText').textContent = '강아지: ?';
  $('handText').textContent = '나: 방향을 골라요';
  $('message').textContent = `${tries + 1}번째 도전: 방향을 골라요!`;
}

function finish() {
  over = true;
  $('resultCard').className = 'result-card win';
  $('resultTitle').textContent = '🏆 승리!';
  $('resultDetail').textContent = `강아지를 잡았어요! ${tries}번 만에 성공`;
  const cb = $('cryBubble');
  cb.textContent = SAD[Math.floor(Math.random() * SAD.length)];
  cb.style.animation = 'none'; void cb.offsetWidth; cb.style.animation = '';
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
  tries = 0; over = false; lastTaunt = -1;
  $('result').classList.add('hidden');
  $('start').classList.add('hidden');
  lock();
  render();
  $('stage').className = 'stage';
  $('bubble').classList.add('hidden');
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
