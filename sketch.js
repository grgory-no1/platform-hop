//enables trict mode,this helps deal with common errors
'use strict';

let soundTrack; //variable to hold the background music
let volumeSlider = document.getElementById('volumeSlider');

/*
lets the javascript interact with elements in the DOM
*/
const game = document.getElementById('game');
const doodler = document.getElementById('doodler');

/*
declares all the game constants so they can be reusued in 
different blocks of the code and so they can be easily changed if needed
*/
const GAME_WIDTH = 400;
const GAME_HEIGHT = 600;
const DOODLER_WIDTH = 60;
const PLATFORM_HEIGHT = 15;
const PLATFORM_WIDTH = 85;
const MOVE_SPEED = 7;
const GRAVITY = 0.7;
const JUMP_START = 13;

/*
declares all the game variables so they can be reusued in 
different blocks of the code and so they can be easily changed if needed
*/


let score = 0; //creates avariable that keeps track of the player's score
let highScore = localStorage.getItem('highScore') || 0; //retrieves the high score from local storage or initializes it to 0 if not found
let doodlerLeft = 170;
let doodlerBottom = 100;
let isJumping = true;

let jumpSpeed = JUMP_START;
let fallSpeed = 0;
let animationFrame;
let leftTimer, rightTimer;
let isGoingLeft = false;
let isGoingRight = false;

let gameActive = false; //tracks whether the game is currently active or not

const platforms = [];

function preload() {
  soundTrack = loadSound('mainSong.mp3');
}

function setup() {
  createCanvas(400, 600);
  volumeSlider = document.getElementById('volumeSlider');
}
/*
checks for collisions between the ball(doodler) and the platforms
*/
function collision(platform){
 return (
  doodlerBottom >= platform.bottom &&
  doodlerBottom <= platform.bottom + PLATFORM_HEIGHT &&
  doodlerLeft + DOODLER_WIDTH >= platform.left &&
  doodlerLeft <= platform.left + PLATFORM_WIDTH &&
  !isJumping
 );

}

/*
/*defines the jumping(bouncing) action of the ball(doodler)
this function animates the ball jumping ypwards and then falling
 downwards due to gravity
*/
function jump() {
 cancelAnimationFrame(animationFrame); //ensures only one animation frame is running at a time
 isJumping = true;
 jumpSpeed = JUMP_START;

 function jumpLoop() {
  doodlerBottom += jumpSpeed;
  jumpSpeed -= GRAVITY;
  moveDoodlerHorizontal();

  if(jumpSpeed <= 0) {
    isJumping = false
    fall();
    return;
  }
 doodler.style.left = doodlerLeft + 'px';
 doodler.style.bottom = doodlerBottom + 'px';

  movePlatforms();
  animationFrame = requestAnimationFrame(jumpLoop);
 }
 animationFrame = requestAnimationFrame(jumpLoop);
}

/*animates the falling action of the ball due to gravity, also checks 
for collisions with platforms to bounce off of, and ends
 the game if the doodler falls of the screen*/
function fall() {
  cancelAnimationFrame(animationFrame);
  isJumping = false;
  fallSpeed = 0;

  function animateFall() {
    fallSpeed += GRAVITY;
    doodlerBottom -= fallSpeed;
    moveDoodlerHorizontal();
    doodler.style.left = doodlerLeft + 'px';
    doodler.style.bottom = doodlerBottom + 'px';
    movePlatforms();
    if (doodlerBottom <= 0) {
      gameOver();
      return;
    }
    for (const platform of platforms) {
      if (collision(platform)) {
        score +=5; // increases score by 5 for every succesful land on a platform
        document.getElementById('score').innerText = 'Score: ' + score;

        if (score > highScore) {
          highScore = score;
          localStorage.setItem('highScore', highScore);
          document.getElementById('highScore').innerText = 'High Score: ' + highScore;
        }
        jump(); // Start a new jump if a collision is detected
        return;
      }
    }
    animationFrame = requestAnimationFrame(animateFall);
  }
  animateFall();    
}


/*
stops all game activity and notifies the player that the game is 
over and clears the game display
*/
function gameOver() {
  if (!gameActive) return; // Prevent multiple game over calls
  gameActive = false;

  cancelAnimationFrame(animationFrame);

  alert('Game Over!');
  while (game.firstChild) {
    game.removeChild(game.firstChild);

    alert('Game Over! Your score is: ' + score);

    //claer the game display
    while (game.firstChild) {
      game.removeChild(game.firstChild);
    }

    score =0;
    document.getElementById('score').innerText = 'Score: ' + score;
  }
  startButton.innerText = 'Restart Game';
  startButton.style.display = 'block'; // Show the start button
  game.style.display = 'none'; // Hide the game area

  resetGame();
}



/*
thisi function listens for key presses and calls the appropriate movement functions and if the up 
arrow is pressed the movemnt stops
*/
function control(e) {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') isGoingLeft = true;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === "D") isGoingRight = true;
}

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') isGoingLeft = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key ==='D') isGoingRight = false;
  });

  function moveDoodlerHorizontal() {
  if (isGoingLeft && doodlerLeft > 0) {
    doodlerLeft -= MOVE_SPEED;
  }

  if (isGoingRight && doodlerLeft < GAME_WIDTH - DOODLER_WIDTH) {
    doodlerLeft += MOVE_SPEED;
  }
}
/*
starts the game by creating the platforms, adding the event listener for key presses 
and making the ball jump
*/
function start() {
  resetGame();
  createPlatforms();
  document.addEventListener('keydown', control);
  jump();
  document.getElementById('highScore').innerText = 'High Score: ' + highScore;
  gameActive = true;

  if (soundTrack && !soundTrack.isPlaying()) {
    soundTrack.loop();
    soundTrack.setVolume(volumeSlider.value); // Set initial volume
  }

 
}

const startButton = document.getElementById('startButton');
startButton.addEventListener('click', () => {
  startButton.style.display = 'none'; // Hide the start button after clicking
  game.style.display = 'block'; // Show the game area

  if (getAudioContext().state !== 'running') {
    getAudioContext().resume().then(() => {
      start();
    });
  } else {
    start();
  }

});

function resetGame() {
  while (game.firstChild) {
    game.removeChild(game.firstChild);
  }
  game.appendChild(doodler);
  doodlerLeft = 170;
  doodlerBottom = 100;
  doodler.style.left = doodlerLeft + 'px';
  doodler.style.bottom = doodlerBottom + 'px';
  
  score = 0;
  document.getElementById('score').innerText = 'Score: ' + score;
  isJumping = true;
  jumpSpeed = JUMP_START;
  fallSpeed = 0;
  isGoingLeft = false;
  isGoingRight = false;
  clearInterval(leftTimer);
  clearInterval(rightTimer);
  platforms.length = 0;
}

volumeSlider.addEventListener('input', () => {
  if (soundTrack) {
    soundTrack.setVolume(volumeSlider.value);
  }
});


