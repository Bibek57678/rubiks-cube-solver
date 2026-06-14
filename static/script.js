const faceColors = {
    'U': '#e0e0e0',
    'R': '#ff0000',
    'F': '#00aa00',
    'D': '#ffff00',
    'L': '#ff8800',
    'B': '#0000ff'
};

let selectedColor = 'U';
let currentMoves = [];
let currentMoveIndex = 0;

let cubeState = {
    'U': Array(9).fill('U'),
    'R': Array(9).fill('R'),
    'F': Array(9).fill('F'),
    'D': Array(9).fill('D'),
    'L': Array(9).fill('L'),
    'B': Array(9).fill('B')
};

function buildGrids() {
    const faces = ['U', 'R', 'F', 'D', 'L', 'B'];
    faces.forEach(face => {
        const grid = document.querySelector(`.grid[data-face="${face}"]`);
        for (let i = 0; i < 9; i++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.face = face;
            cell.dataset.index = i;
            cell.style.background = faceColors[cubeState[face][i]];
            cell.addEventListener('click', () => paintCell(face, i, cell));
            grid.appendChild(cell);
        }
    });
}

function paintCell(face, index, cell) {
    cubeState[face][index] = selectedColor;
    cell.style.background = faceColors[selectedColor];
}

document.querySelectorAll('.color-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedColor = btn.dataset.color;
    });
});

function resetCube() {
    cubeState = {
        'U': Array(9).fill('U'),
        'R': Array(9).fill('R'),
        'F': Array(9).fill('F'),
        'D': Array(9).fill('D'),
        'L': Array(9).fill('L'),
        'B': Array(9).fill('B')
    };
    document.querySelectorAll('.cell').forEach(cell => {
        const face = cell.dataset.face;
        cell.style.background = faceColors[cubeState[face][0]];
    });
    document.getElementById('solution').innerHTML = '';
    document.getElementById('solution').className = 'solution';
    document.getElementById('move-navigator').style.display = 'none';
    currentMoves = [];
    currentMoveIndex = 0;
}

function buildCubeString() {
    return ['U','R','F','D','L','B']
        .map(face => cubeState[face].join(''))
        .join('');
}

async function solveCube() {
    const cubeString = buildCubeString();
    const solutionDiv = document.getElementById('solution');
    const navigator = document.getElementById('move-navigator');

    solutionDiv.className = 'solution';
    solutionDiv.innerHTML = '⏳ Solving...';
    navigator.style.display = 'none';

    try {
        const response = await fetch('/solve', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cube: cubeString })
        });

        const data = await response.json();

        if (data.error) {
            solutionDiv.className = 'solution error';
            solutionDiv.innerHTML = '❌ ' + data.error;
            navigator.style.display = 'none';
        } else if (data.moves === 'ALREADY_SOLVED') {
            solutionDiv.className = 'solution success';
            solutionDiv.innerHTML = '✅ Cube is already solved! No moves needed.';
            navigator.style.display = 'none';
        } else {
            currentMoves = data.moves.trim().split(' ');
            currentMoveIndex = 0;
            solutionDiv.className = 'solution success';
            renderMoves();
            navigator.style.display = 'block';
            updateNavigator();
        }
    } catch (err) {
        solutionDiv.className = 'solution error';
        solutionDiv.innerHTML = '❌ Could not connect to server.';
    }
}

function renderMoves() {
    const solutionDiv = document.getElementById('solution');
    solutionDiv.innerHTML = '✅ Solution (' + currentMoves.length + ' moves):<br>' +
        currentMoves.map((m, i) =>
            `<span class="move ${i === currentMoveIndex ? 'active-move' : ''}"
             id="move-${i}">${m}</span>`
        ).join(' ');
}

function updateNavigator() {
    document.getElementById('move-counter').textContent =
        `Move ${currentMoveIndex + 1} of ${currentMoves.length}`;
    document.getElementById('current-move-display').textContent =
        currentMoves[currentMoveIndex];
    document.getElementById('prev-btn').disabled = currentMoveIndex === 0;
    document.getElementById('next-btn').disabled = currentMoveIndex === currentMoves.length - 1;
}

function nextMove() {
    if (currentMoveIndex < currentMoves.length - 1) {
        currentMoveIndex++;
        renderMoves();
        updateNavigator();
        document.getElementById(`move-${currentMoveIndex}`).scrollIntoView({behavior: 'smooth', block: 'nearest'});
    }
}

function prevMove() {
    if (currentMoveIndex > 0) {
        currentMoveIndex--;
        renderMoves();
        updateNavigator();
        document.getElementById(`move-${currentMoveIndex}`).scrollIntoView({behavior: 'smooth', block: 'nearest'});
    }
}

buildGrids();