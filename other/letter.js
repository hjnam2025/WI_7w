// letter.js (모든 문제를 해결한 최종 버전)

// ===============================================================
// 1. 초기 설정 (이전과 동일)
// ===============================================================
const gifLayer = document.getElementById('gif-mosaic-layer');
const boxLayer = document.getElementById('box-layer');
const sizeUpBtn = document.getElementById('size-up-btn');
const sizeDownBtn = document.getElementById('size-down-btn');
const resetSizeBtn = document.getElementById('reset-size-btn');
const addressee = document.getElementById('addressee');
const sender = document.getElementById('sender');
const bodyInput = document.getElementById('body');
const monitor1 = document.getElementById('monitor1');
const monitor2 = document.getElementById('monitor2');
const monitor3 = document.getElementById('monitor3');
const selectedDateEl = document.getElementById('selected-date'); // 날짜 요소 추가
const selectedNameEl = document.getElementById('selected-name'); // 이름 요소 추가
const gameMessage = document.getElementById('game-message');
const moonImg = document.getElementById('moon-img');
const sunImg = document.getElementById('sun-img');
const earthImg = document.getElementById('earth-img');
const captureButton = document.getElementById('capture-button');
const starSymbols = ['&&*', '╲', '☾', '★', '☆', '✦', '⛤', '⟡', '⋆.˚', '⋆｡', '⊹', ''];
let userTextChunks = [], sizeStep = 0, selectedEclipseType = '', gameAnswer = [], playerSequence = [];
const MAX_SEQUENCE_LENGTH = 3;

// ===============================================================
// 2. 핵심 기능 함수들 (이전과 동일)
// ===============================================================
function applyAllSizes() {
    const BASE_GIF_SIZE = 100, BASE_BOX_SIZE = 100, BASE_FONT_SIZE = 1.2;
    const STEP = 20, FONT_STEP = 0.2;
    const newGifSize = Math.max(20, BASE_GIF_SIZE + (sizeStep * STEP));
    const newBoxSize = Math.max(20, BASE_BOX_SIZE + (sizeStep * STEP));
    const newFontSize = Math.max(0.5, BASE_FONT_SIZE + (sizeStep * FONT_STEP));
    boxLayer.innerHTML = '';
    const screenWidth = window.innerWidth, screenHeight = window.innerHeight;
    const cols = Math.ceil(screenWidth / newBoxSize), rows = Math.ceil(screenHeight / newBoxSize);
    for (let i = 0; i < cols * rows; i++) {
        const box = document.createElement('div');
        box.classList.add('opacity-box', Math.random() < 0.5 ? 'style-a' : 'style-b');
        boxLayer.appendChild(box);
    }
    gifLayer.style.backgroundSize = `${newGifSize}px`;
    boxLayer.style.gridTemplateColumns = `repeat(auto-fill, ${newBoxSize}px)`;
    boxLayer.style.gridAutoRows = `${newBoxSize}px`;
    document.querySelectorAll('.opacity-box').forEach(box => {
        box.style.fontSize = `${newFontSize}rem`;
    });
}
function updateTileContent() {
    document.querySelectorAll('.opacity-box').forEach(box => {
        if (Math.random() < 0.1) {
            box.textContent = (Math.random() < 0.7 && userTextChunks.length > 0)
                ? userTextChunks[Math.floor(Math.random() * userTextChunks.length)]
                : starSymbols[Math.floor(Math.random() * starSymbols.length)];
        }
    });
}
function updateAllTextChunks() {
    const combinedText = addressee.value + bodyInput.value + sender.value;
    userTextChunks = [];
    if (combinedText.length > 0) {
        for (let i = 0; i < combinedText.length; i += 2) {
            userTextChunks.push(combinedText.substring(i, i + 2));
        }
    }
}
function initializeGame() {
    const eclipseType = localStorage.getItem('eclipseName');
    if (eclipseType && eclipseType.includes('일식')) {
        gameAnswer = [1, 2, 3];
        document.querySelector('#mini-game-section p:nth-child(2)').innerHTML = '순서: [달] - [태양] - [지구]';
    } else if (eclipseType && eclipseType.includes('월식')) {
        gameAnswer = [2, 3, 1];
        document.querySelector('#mini-game-section p:nth-child(2)').innerHTML = '순서: [태양] - [지구] - [달]';
    } else {
        gameAnswer = [1, 2, 3];
    }
    playerSequence = [];
    gameMessage.textContent = '순서대로 키를 눌러보세요!';
    document.querySelectorAll('.game-planet').forEach(p => p.classList.remove('selected', 'correct', 'wrong'));
    captureButton.disabled = true;
    captureButton.style.cursor = 'not-allowed';
    document.removeEventListener('keydown', handleKeyPress);
    document.addEventListener('keydown', handleKeyPress);
}
function handleKeyPress(event) {
    if (!captureButton.disabled) return;
    const key = parseInt(event.key);
    let selectedPlanet = null, planetIndex = 0;
    if (key === 1) { selectedPlanet = moonImg; planetIndex = 1; }
    else if (key === 2) { selectedPlanet = sunImg; planetIndex = 2; }
    else if (key === 3) { selectedPlanet = earthImg; planetIndex = 3; }
    if (selectedPlanet && playerSequence.length < MAX_SEQUENCE_LENGTH && !playerSequence.includes(planetIndex)) {
        selectedPlanet.classList.add('selected');
        setTimeout(() => selectedPlanet.classList.remove('selected'), 300);
        playerSequence.push(planetIndex);
        if (playerSequence.length === MAX_SEQUENCE_LENGTH) checkGameResult();
    }
}
function checkGameResult() {
    const isCorrect = playerSequence.every((val, index) => val === gameAnswer[index]);
    if (isCorrect) {
        gameMessage.textContent = '정답입니다! 편지 이미지를 저장할 수 있습니다.';
        document.querySelectorAll('.game-planet').forEach(p => p.classList.add('correct'));
        captureButton.disabled = false;
        captureButton.style.cursor = 'pointer';
        document.removeEventListener('keydown', handleKeyPress);
    } else {
        gameMessage.textContent = '틀렸습니다. 다시 시도해 보세요.';
        document.querySelectorAll('.game-planet').forEach(p => p.classList.add('wrong'));
        setTimeout(() => initializeGame(), 1500);
    }
}

// ===============================================================
// ▼▼▼ 화면 캡처 함수 (모든 것을 해결하는 최종 버전) ▼▼▼
// ===============================================================
async function captureFinalLetter() {
    captureButton.disabled = true;
    gameMessage.textContent = '이미지 생성 중...';

    const captureTarget = document.querySelector('.wrap-letter');
    const elementsToInclude = [monitor1, monitor2, monitor3, selectedDateEl, selectedNameEl];
    const bgGifUrl = gifLayer.style.backgroundImage.slice(5, -2);
    let blobUrl = null;

    try {
        const response = await fetch(bgGifUrl);
        const blob = await response.blob();
        blobUrl = URL.createObjectURL(blob);

        const canvas = await html2canvas(captureTarget, {
            backgroundColor: null,
            useCORS: true,
            onclone: (clonedDoc) => {
                const clonedTarget = clonedDoc.querySelector('.wrap-letter');
                if (!clonedTarget) return;

                // 1. 배경 GIF와 '가짜 블러' 효과를 동시에 적용
                if (blobUrl) {
                    clonedTarget.style.backgroundImage = `
                        linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)),
                        url(${blobUrl})
                    `;
                    clonedTarget.style.backgroundSize = 'cover';
                    clonedTarget.style.backgroundPosition = 'center';
                }
                // backdrop-filter는 캡처되지 않으므로 제거
                clonedTarget.style.backdropFilter = 'none';
                clonedTarget.style.webkitBackdropFilter = 'none';

                // 2. 화면에 흩어져 있는 모든 글자 요소를 캡처 대상 안으로 복제
                elementsToInclude.forEach(element => {
                    if (element) {
                        const style = window.getComputedStyle(element);
                        const pos = element.getBoundingClientRect();
                        const targetPos = captureTarget.getBoundingClientRect();
                        
                        const clone = element.cloneNode(true);
                        clone.style.position = 'absolute';
                        clone.style.left = `${pos.left - targetPos.left}px`;
                        clone.style.top = `${pos.top - targetPos.top}px`;
                        clone.style.margin = '0';
                        clone.style.padding = '0';
                        // z-index는 복제본에서 제거하거나 낮게 설정
                        clone.style.zIndex = '10';

                        clonedTarget.appendChild(clone);
                    }
                });
            }
        });

        // 3. 이미지 다운로드
        const image = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = image;
        link.download = 'my-eclipse-letter.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        gameMessage.textContent = '편지 이미지가 성공적으로 저장되었습니다!';

    } catch (error) {
        console.error('화면 캡처 실패:', error);
        gameMessage.textContent = '이미지 저장에 실패했습니다. 콘솔을 확인해주세요.';
    } finally {
        captureButton.disabled = false;
        if (blobUrl) {
            URL.revokeObjectURL(blobUrl);
        }
    }
}

// ===============================================================
// 3. 이벤트 리스너 및 초기 실행 코드
// ===============================================================
document.addEventListener('DOMContentLoaded', () => {
    const storedGifUrl = localStorage.getItem('eclipseBackgroundGif');
    const selectedName = localStorage.getItem('eclipseName');
    const selectedDate = localStorage.getItem('eclipseDate');
    document.getElementById('selected-name').textContent = selectedName || '';
    if (selectedDate) {
        document.getElementById('selected-date').textContent = `${selectedDate.split('<br>')[0]}에`;
    }
    if (storedGifUrl) {
        gifLayer.style.backgroundImage = `url(${storedGifUrl})`;
    }
    applyAllSizes();
    setInterval(() => {
        document.querySelectorAll('.opacity-box').forEach(box => {
            box.style.opacity = Math.random() < 0.5 ? '0' : '1';
        });
    }, 800);
    setInterval(updateTileContent, 100);
    initializeGame();
});
addressee.oninput = () => { monitor1.innerHTML = addressee.value; updateAllTextChunks(); };
sender.oninput = () => { monitor2.innerHTML = sender.value; updateAllTextChunks(); };
bodyInput.oninput = () => { monitor3.innerHTML = bodyInput.value; updateAllTextChunks(); };
sizeUpBtn.addEventListener('click', () => { sizeStep++; applyAllSizes(); });
sizeDownBtn.addEventListener('click', () => { sizeStep--; applyAllSizes(); });
resetSizeBtn.addEventListener('click', () => { sizeStep = 0; applyAllSizes(); });
captureButton.addEventListener('click', captureFinalLetter);