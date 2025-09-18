const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const start = document.getElementById('start');
const over = document.getElementById('gameover');
const btnPlay = document.getElementById('play');
const btnRetry = document.getElementById('retry');
const btnShare = document.getElementById('share');
const uiScore = document.getElementById('score');
const uiBest = document.getElementById('best');
const uiFinal = document.getElementById('finalScore');

let running = false, score = 0, best = parseInt(localStorage.getItem('runner_best')||'0');
uiBest.textContent = best;

const groundY = 280;
const player = {x:50, y:groundY-20, w:20, h:20, vy:0, jump:-6.8, onGround:true, anim:0};
const gravity = 0.32;
const obstacles = [];
let speed = 3;
let spawn = 0;

// parallax background (pixel city)
const stars = new Array(60).fill(0).map(()=>({x:Math.random()*480,y:Math.random()*200}));
let cityOffset = 0;

function reset(){
  score=0; uiScore.textContent=0;
  player.y = groundY-20; player.vy = 0; player.onGround=true; player.anim=0;
  obstacles.length=0; speed=3; spawn=0;
}

function spawnObstacle(){
  // random size blocks for variety
  const size = 18 + Math.floor(Math.random()*12);
  obstacles.push({x:480, y:groundY-size, w:size, h:size});
}

function update(ts){
  if(!running) return;

  // Player physics
  player.vy += gravity;
  player.y += player.vy;
  if(player.y>=groundY-player.h){ player.y=groundY-player.h; player.vy=0; player.onGround=true; }
  player.anim += 0.15;

  // Obstacles
  spawn -= speed*0.02;
  if(spawn<=0){
    spawn = 40 + Math.random()*50; // distance between spawns
    spawnObstacle();
  }
  for(let i=obstacles.length-1;i>=0;i--){
    const o = obstacles[i];
    o.x -= speed;
    if(o.x+o.w<0) obstacles.splice(i,1);
    // collision
    if(player.x < o.x+o.w && player.x+player.w > o.x && player.y < o.y+o.h && player.y+player.h > o.y){
      gameOver();
      return;
    }
  }

  // Score + difficulty
  score += Math.floor(speed);
  uiScore.textContent = score;
  speed += 0.0025; // gradual increase

  draw();
  requestAnimationFrame(update);
}

function draw(){
  // sky
  ctx.fillStyle = '#0b1530';
  ctx.fillRect(0,0,480,320);

  // stars
  ctx.fillStyle = '#8ab7ff';
  for(const s of stars){
    ctx.fillRect(s.x, s.y, 1, 1);
  }

  // distant city (parallax)
  cityOffset += speed*0.3;
  ctx.fillStyle = '#10284d';
  for(let i=0;i<16;i++){
    const x = ((i*40 - cityOffset)%520+520)%520 - 20;
    const h = 40 + (i%5)*10;
    ctx.fillRect(x, 200-h, 20, h);
  }

  // near buildings
  ctx.fillStyle = '#163a73';
  for(let i=0;i<12;i++){
    const x = ((i*60 - cityOffset*0.6)%560+560)%560 - 30;
    const h = 60 + (i%4)*18;
    ctx.fillRect(x, 220-h, 30, h);
  }

  // ground
  ctx.fillStyle = '#083b2a';
  ctx.fillRect(0, groundY, 480, 40);
  // road stripes
  ctx.fillStyle = '#0d513b';
  for(let i=0;i<12;i++){
    const x = ((i*60 - cityOffset*1.0)%540+540)%540 - 20;
    ctx.fillRect(x, groundY+20, 30, 3);
  }

  // player (simple 2-frame run)
  ctx.fillStyle = '#f9b24a';
  ctx.fillRect(player.x, player.y, player.w, player.h);
  ctx.fillStyle = '#f7d18a';
  if(Math.floor(player.anim)%2===0){
    ctx.fillRect(player.x+2, player.y+player.h-3, 8, 3);
  }else{
    ctx.fillRect(player.x+10, player.y+player.h-3, 8, 3);
  }

  // obstacles
  ctx.fillStyle = '#e74c3c';
  for(const o of obstacles) ctx.fillRect(o.x,o.y,o.w,o.h);
}

function jump(){
  if(player.onGround){
    player.vy = player.jump;
    player.onGround=false;
  }
}

function startGame(){
  reset();
  running=true;
  start.hidden=true; over.hidden=true;
  requestAnimationFrame(update);
}

function gameOver(){
  running=false;
  uiFinal.textContent = score;
  if(score>best){ best=score; localStorage.setItem('runner_best',best); uiBest.textContent=best; }
  over.hidden=false;
}

canvas.addEventListener('pointerdown', jump);
window.addEventListener('keydown', e=>{ if(e.code==='Space') jump(); });

btnPlay.addEventListener('click', startGame);
btnRetry.addEventListener('click', startGame);
btnShare.addEventListener('click', ()=>{
  const url = location.href;
  const text = `J'ai fait ${score} pts sur PIXEL RUNNER 🏃‍♂️ Essayez ici :`;
  window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`);
});

// initial draw
(function init(){ 
  // primer frame
  // draw once so you see the city while waiting
  ctx.fillStyle = '#0b1530';
  ctx.fillRect(0,0,480,320);
})();