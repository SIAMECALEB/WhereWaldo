let gameId = null;
let characters = [];
let foundCharacters = new Set();
let startTime = null;
let timerInterval = null;
let characterPositions = {};

// Character emoji representations
const characterEmojis = {
  'Waldo': '🧔',
  'Wizard': '🧙',
  'Red Panda': '🐼',
  'Odlaw': '👹',
  'Wilma': '👩',
  'Whitebeard': '👴',
  'Charlie': '🧒',
  'Wendy': '👧'
};

async function startGame() {
  try {
    const response = await fetch('/api/game/start', { method: 'POST' });
    const data = await response.json();
    
    gameId = data.gameId;
    characters = data.characters || [];
    foundCharacters.clear();
    startTime = new Date();

    document.getElementById('startScreen').style.display = 'none';
    document.getElementById('gameDisplay').classList.add('active');
    document.getElementById('stats').style.display = 'block';
    document.getElementById('controls').classList.add('active');

    updateCharacterList();
    updateStats();
    startTimer();
    
    // Draw the game board
    drawGameBoard();

    showMessage(`Game started! Find ${characters.length} characters!`, 'success');
  } catch (err) {
    showMessage('Failed to start game: ' + err.message, 'error');
  }
}

function drawGameBoard() {
  const svg = document.getElementById('gameBoard');
  svg.innerHTML = '';

  const width = 1200;
  const height = 800;

  // Background
  const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bg.setAttribute('width', width);
  bg.setAttribute('height', height);
  bg.setAttribute('fill', 'url(#bgGradient)');
  svg.appendChild(bg);

  // Define gradients
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
  gradient.setAttribute('id', 'bgGradient');
  gradient.setAttribute('x1', '0%');
  gradient.setAttribute('y1', '0%');
  gradient.setAttribute('x2', '100%');
  gradient.setAttribute('y2', '100%');
  
  const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
  stop1.setAttribute('offset', '0%');
  stop1.setAttribute('stop-color', '#ffecd2');
  gradient.appendChild(stop1);

  const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
  stop2.setAttribute('offset', '100%');
  stop2.setAttribute('stop-color', '#fcb69f');
  gradient.appendChild(stop2);

  defs.appendChild(gradient);
  svg.appendChild(defs);

  // Draw decorative elements
  drawDecorations(svg, width, height);

  // Draw character position markers (hidden)
  characters.forEach(char => {
    const xPos = char.xMin + (char.xMax - char.xMin) / 2;
    const yPos = char.yMin + (char.yMax - char.yMin) / 2;
    
    characterPositions[char.id] = {
      x: xPos * width,
      y: yPos * height,
      xMin: char.xMin * width,
      xMax: char.xMax * width,
      yMin: char.yMin * height,
      yMax: char.yMax * height
    };

    // Draw visible character emoji
    if (!foundCharacters.has(char.id)) {
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', characterPositions[char.id].x);
      text.setAttribute('y', characterPositions[char.id].y);
      text.setAttribute('font-size', '60');
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('dominant-baseline', 'middle');
      text.setAttribute('opacity', '0.7');
      text.setAttribute('data-char-id', char.id);
      text.setAttribute('class', `character-marker char-${char.id}`);
      text.textContent = characterEmojis[char.name] || '🔍';
      svg.appendChild(text);
    }
  });

  // Add visual noise to hide characters
  addVisualNoise(svg, width, height);

  // Make SVG clickable
  svg.addEventListener('click', handleBoardClick);
}

function drawDecorations(svg, width, height) {
  // Add colorful rectangles and circles as decorative elements
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];
  
  for (let i = 0; i < 80; i++) {
    const shape = Math.random() > 0.5 ? 'rect' : 'circle';
    const x = Math.random() * width;
    const y = Math.random() * height;
    const size = Math.random() * 100 + 20;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const opacity = Math.random() * 0.3 + 0.1;

    if (shape === 'rect') {
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('x', x);
      rect.setAttribute('y', y);
      rect.setAttribute('width', size);
      rect.setAttribute('height', size);
      rect.setAttribute('fill', color);
      rect.setAttribute('opacity', opacity);
      rect.setAttribute('rx', Math.random() * 20);
      svg.appendChild(rect);
    } else {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', x);
      circle.setAttribute('cy', y);
      circle.setAttribute('r', size / 2);
      circle.setAttribute('fill', color);
      circle.setAttribute('opacity', opacity);
      svg.appendChild(circle);
    }
  }
}

function addVisualNoise(svg, width, height) {
  // Add visual noise to make it harder to find characters
  for (let i = 0; i < 200; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const size = Math.random() * 20 + 5;
    const shapes = ['●', '○', '■', '□', '▲', '△', '◆', '◇'];
    const shape = shapes[Math.floor(Math.random() * shapes.length)];
    
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', x);
    text.setAttribute('y', y);
    text.setAttribute('font-size', size);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('dominant-baseline', 'middle');
    text.setAttribute('opacity', Math.random() * 0.5 + 0.2);
    text.setAttribute('fill', `hsl(${Math.random() * 360}, 70%, 50%)`);
    text.textContent = shape;
    svg.appendChild(text);
  }
}

async function handleBoardClick(event) {
  if (!gameId) return;

  const svg = document.getElementById('gameBoard');
  const rect = svg.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;

  // Show crosshair at click position
  showCrosshair(event.clientX - rect.left, event.clientY - rect.top);

  // Find the closest unfound character
  let closestChar = null;
  let minDistance = Infinity;

  characters.forEach(char => {
    if (!foundCharacters.has(char.id)) {
      const charX = char.xMin + (char.xMax - char.xMin) / 2;
      const charY = char.yMin + (char.yMax - char.yMin) / 2;
      const distance = Math.sqrt((x - charX) ** 2 + (y - charY) ** 2);
      
      if (distance < minDistance) {
        minDistance = distance;
        closestChar = { ...char, distance };
      }
    }
  });

  if (!closestChar) {
    showMessage('All characters found! Great job! 🎉', 'success');
    return;
  }

  try {
    const response = await fetch('/api/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        gameId,
        character: closestChar.name,
        x, y
      })
    });

    const data = await response.json();

    if (data.correct) {
      foundCharacters.add(closestChar.id);
      
      // Remove character from board
      const charMarker = document.querySelector(`[data-char-id="${closestChar.id}"]`);
      if (charMarker) charMarker.remove();
      
      updateCharacterList();
      updateStats();
      showMessage(`✓ Found ${closestChar.name}!`, 'success');

      if (foundCharacters.size === characters.length) {
        setTimeout(() => {
          showMessage('🎉 All characters found! Game completed!', 'success');
        }, 500);
      }
    } else {
      showMessage(data.message || 'Not quite right, try again!', 'error');
    }
  } catch (err) {
    showMessage('Error: ' + err.message, 'error');
  }
}

function showCrosshair(x, y) {
  const crosshair = document.getElementById('crosshair');
  crosshair.style.left = x + 'px';
  crosshair.style.top = y + 'px';
  crosshair.style.display = 'block';
  setTimeout(() => crosshair.style.display = 'none', 600);
}

function updateCharacterList() {
  const list = document.getElementById('characterList');
  list.innerHTML = '';
  characters.forEach(char => {
    const li = document.createElement('li');
    li.className = 'character-item' + (foundCharacters.has(char.id) ? ' found' : '');
    li.textContent = char.name;
    list.appendChild(li);
  });
}

function updateStats() {
  const totalCount = characters.length;
  document.getElementById('totalCount').textContent = totalCount;
  document.getElementById('foundCount').textContent = foundCharacters.size;
  document.getElementById('remainingCount').textContent = totalCount - foundCharacters.size;
}

function startTimer() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    const elapsed = Math.floor((new Date() - startTime) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;
    document.getElementById('timer').textContent = 
      `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }, 1000);
}

function showMessage(msg, type) {
  const box = document.getElementById('messageBox');
  box.textContent = msg;
  box.className = 'message show ' + type;
  setTimeout(() => box.classList.remove('show'), 3000);
}

function newGame() {
  gameId = null;
  foundCharacters.clear();
  if (timerInterval) clearInterval(timerInterval);
  
  document.getElementById('startScreen').style.display = 'flex';
  document.getElementById('gameDisplay').classList.remove('active');
  document.getElementById('stats').style.display = 'none';
  document.getElementById('controls').classList.remove('active');
  document.getElementById('messageBox').classList.remove('show');
}

function endGame() {
  showMessage(`Game ended! Found ${foundCharacters.size}/${characters.length} characters.`, 'success');
  setTimeout(() => newGame(), 2000);
}
