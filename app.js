// Hand-Tracked Ransom Letter Composition Tool
// MediaPipe-based gesture interaction for word creation

class RansomLetterComposer {
    constructor() {
        // Canvas and contexts
        this.canvas = document.getElementById('composition-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.thumbnailCanvas = document.getElementById('thumbnail-canvas');
        this.thumbnailCtx = this.thumbnailCanvas.getContext('2d');

        // Video element
        this.video = document.getElementById('camera');

        // UI elements
        this.wordInput = document.getElementById('word-input');
        this.wordInputPanel = document.getElementById('word-input-panel');
        this.wordBlocksContainer = document.getElementById('word-blocks');
        this.selectionMarker = document.getElementById('selection-marker');
        this.rotationIndicator = document.getElementById('rotation-indicator');
        this.gestureStatus = document.getElementById('gesture-status');

        // Resize canvas
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        // State
        this.hands = [];
        this.wordBlocks = [];
        this.selectedBlock = null;
        this.isDragging = false;
        this.isRotating = false;
        this.previousHandPositions = [];
        this.gestureVelocity = 0;
        this.swipeStartX = null;
        this.swipeStartTime = null;
        this.inputPanelVisible = true;

        // Ransom letter fonts
        this.fonts = [
            'Georgia',
            'Times New Roman',
            'Arial Black',
            'Impact',
            'Comic Sans MS',
            'Courier New',
            'Trebuchet MS',
            'Verdana',
            'Palatino',
            'Garamond',
            'Rockwell',
            'Franklin Gothic Medium'
        ];

        // Ransom letter colors
        this.colors = [
            '#000000', '#1a1a1a', '#333333',  // Blacks
            '#8B0000', '#DC143C', '#B22222',  // Reds
            '#00008B', '#0000CD', '#1E90FF',  // Blues
            '#006400', '#228B22', '#32CD32',  // Greens
            '#8B008B', '#9370DB', '#BA55D3',  // Purples
            '#FF8C00', '#FFA500', '#DAA520',  // Oranges
        ];

        // Background colors for paper cutout effect
        this.backgroundColors = [
            '#FFFFFF', '#FFFAF0', '#FFF5EE', '#F5F5DC',
            '#FFEFD5', '#FFE4B5', '#FFDAB9', '#FFE4E1',
            '#E6E6FA', '#F0F8FF', '#F0FFF0', '#FFF8DC'
        ];

        // Input handling
        this.wordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && this.wordInput.value.trim()) {
                this.createWordBlock(this.wordInput.value.trim());
                this.wordInput.value = '';
            }
        });

        // Initialize
        this.initMediaPipe();
        this.animate();
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createWordBlock(word) {
        // Create word block element
        const blockEl = document.createElement('div');
        blockEl.className = 'word-block';

        // Create individual letters with random styling
        const letters = word.toUpperCase().split('').map(char => {
            const letterSpan = document.createElement('span');
            letterSpan.className = 'ransom-letter';
            letterSpan.textContent = char;

            // Random font
            const font = this.fonts[Math.floor(Math.random() * this.fonts.length)];
            letterSpan.style.fontFamily = font;

            // Random size variation
            const size = 36 + Math.floor(Math.random() * 24);
            letterSpan.style.fontSize = size + 'px';

            // Random color
            const color = this.colors[Math.floor(Math.random() * this.colors.length)];
            letterSpan.style.color = color;

            // Random weight
            const weight = Math.random() > 0.5 ? 'bold' : 'normal';
            letterSpan.style.fontWeight = weight;

            // Random slight rotation
            const rotation = -3 + Math.random() * 6;
            letterSpan.style.transform = `rotate(${rotation}deg)`;

            // Random background (some letters get paper cutout backgrounds)
            if (Math.random() > 0.3) {
                const bgColor = this.backgroundColors[Math.floor(Math.random() * this.backgroundColors.length)];
                letterSpan.style.backgroundColor = bgColor;
                letterSpan.style.padding = '2px 4px';
            }

            return letterSpan;
        });

        letters.forEach(letter => blockEl.appendChild(letter));

        // Random block background
        const blockBg = this.backgroundColors[Math.floor(Math.random() * this.backgroundColors.length)];
        blockEl.style.backgroundColor = blockBg;

        // Random slight rotation for entire block
        const blockRotation = -5 + Math.random() * 10;

        // Position near input or at screen center
        const x = window.innerWidth / 2 - 100;
        const y = window.innerHeight / 2 + 100;

        blockEl.style.left = x + 'px';
        blockEl.style.top = y + 'px';
        blockEl.style.transform = `rotate(${blockRotation}deg)`;

        this.wordBlocksContainer.appendChild(blockEl);

        // Store block data
        const blockData = {
            element: blockEl,
            word: word,
            x: x,
            y: y,
            rotation: blockRotation,
            baseRotation: blockRotation
        };

        this.wordBlocks.push(blockData);

        // Hide input panel after first word
        if (this.inputPanelVisible) {
            this.wordInputPanel.style.opacity = '0';
            this.wordInputPanel.style.pointerEvents = 'none';
            this.inputPanelVisible = false;
        }

        this.showStatus(`"${word}" created!`);
    }

    async initMediaPipe() {
        try {
            // Initialize MediaPipe Hands
            this.handsDetector = new Hands({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
                }
            });

            this.handsDetector.setOptions({
                maxNumHands: 2,
                modelComplexity: 1,
                minDetectionConfidence: 0.7,
                minTrackingConfidence: 0.7
            });

            this.handsDetector.onResults((results) => this.onHandsResults(results));

            // Setup camera
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user', width: 1280, height: 720 }
            });

            this.video.srcObject = stream;
            await this.video.play();

            // Start detection
            this.camera = new Camera(this.video, {
                onFrame: async () => {
                    await this.handsDetector.send({ image: this.video });
                },
                width: 1280,
                height: 720
            });

            this.camera.start();

        } catch (error) {
            console.error('MediaPipe initialization error:', error);
            this.showStatus('Camera access required');
        }
    }

    onHandsResults(results) {
        // Update thumbnail
        this.updateThumbnail(results);

        // Store hand data
        this.hands = results.multiHandLandmarks || [];

        // Process gestures
        if (this.hands.length > 0) {
            this.processGestures(results);
        } else {
            this.resetGestures();
        }
    }

    updateThumbnail(results) {
        const ctx = this.thumbnailCtx;
        ctx.save();
        ctx.clearRect(0, 0, this.thumbnailCanvas.width, this.thumbnailCanvas.height);

        // Draw video frame
        ctx.drawImage(results.image, 0, 0, this.thumbnailCanvas.width, this.thumbnailCanvas.height);

        // Draw hand landmarks
        if (results.multiHandLandmarks) {
            for (const landmarks of results.multiHandLandmarks) {
                this.drawHandLandmarks(ctx, landmarks, this.thumbnailCanvas.width, this.thumbnailCanvas.height);
            }
        }

        ctx.restore();
    }

    drawHandLandmarks(ctx, landmarks, width, height) {
        // Draw connections
        const connections = [
            [0, 1], [1, 2], [2, 3], [3, 4],
            [0, 5], [5, 6], [6, 7], [7, 8],
            [0, 9], [9, 10], [10, 11], [11, 12],
            [0, 13], [13, 14], [14, 15], [15, 16],
            [0, 17], [17, 18], [18, 19], [19, 20],
            [5, 9], [9, 13], [13, 17]
        ];

        ctx.strokeStyle = 'rgba(100, 150, 255, 0.6)';
        ctx.lineWidth = 2;

        connections.forEach(([start, end]) => {
            const startPoint = landmarks[start];
            const endPoint = landmarks[end];

            ctx.beginPath();
            ctx.moveTo(startPoint.x * width, startPoint.y * height);
            ctx.lineTo(endPoint.x * width, endPoint.y * height);
            ctx.stroke();
        });

        // Draw points
        ctx.fillStyle = 'rgba(255, 100, 100, 0.8)';
        landmarks.forEach(landmark => {
            ctx.beginPath();
            ctx.arc(landmark.x * width, landmark.y * height, 3, 0, 2 * Math.PI);
            ctx.fill();
        });
    }

    processGestures(results) {
        const hands = results.multiHandLandmarks;
        const handedness = results.multiHandedness;

        if (hands.length === 1) {
            // Single hand gestures
            this.processSingleHandGestures(hands[0], handedness[0]);
        } else if (hands.length === 2) {
            // Two hand gestures (rotation)
            this.processTwoHandGestures(hands[0], hands[1]);
        }
    }

    processSingleHandGestures(hand, handInfo) {
        // Detect pinch
        const isPinching = this.detectPinch(hand);
        const indexTip = this.landmarkToScreen(hand[8]);

        // Update selection marker
        if (isPinching) {
            this.selectionMarker.classList.add('active');
            this.selectionMarker.style.left = indexTip.x + 'px';
            this.selectionMarker.style.top = indexTip.y + 'px';
        } else {
            this.selectionMarker.classList.remove('active');
        }

        // Calculate velocity
        this.calculateGestureVelocity(indexTip);

        // Handle pinch gestures
        if (isPinching && !this.isDragging) {
            // Try to pick a word block
            const block = this.getBlockAtPosition(indexTip.x, indexTip.y);
            if (block) {
                this.pickBlock(block);
                this.isDragging = true;
                this.showStatus('Dragging word');
            }
        } else if (isPinching && this.isDragging && this.selectedBlock) {
            // Drag the block
            this.dragBlock(indexTip.x, indexTip.y);
        } else if (!isPinching && this.isDragging && this.selectedBlock) {
            // Release the block
            this.releaseBlock();
            this.isDragging = false;
        }

        // Detect swipe
        this.detectSwipe(hand);
    }

    processTwoHandGestures(hand1, hand2) {
        // Two-hand rotation for selected block
        const center1 = this.getHandCenter(hand1);
        const center2 = this.getHandCenter(hand2);

        const screenCenter1 = this.landmarkToScreen(center1);
        const screenCenter2 = this.landmarkToScreen(center2);

        // Show rotation indicators
        this.rotationIndicator.classList.add('active');
        this.rotationIndicator.style.left = screenCenter1.x + 'px';
        this.rotationIndicator.style.top = screenCenter1.y + 'px';

        // Get block under first hand
        const block = this.getBlockAtPosition(screenCenter1.x, screenCenter1.y);

        if (block) {
            if (!this.isRotating) {
                this.isRotating = true;
                this.selectedBlock = block;
                block.element.classList.add('rotating');
                this.rotationStartAngle = Math.atan2(
                    screenCenter2.y - screenCenter1.y,
                    screenCenter2.x - screenCenter1.x
                );
                this.showStatus('Rotating word');
            } else {
                const currentAngle = Math.atan2(
                    screenCenter2.y - screenCenter1.y,
                    screenCenter2.x - screenCenter1.x
                );

                const rotationDelta = (currentAngle - this.rotationStartAngle) * (180 / Math.PI);
                this.rotateBlock(block, rotationDelta);
                this.rotationStartAngle = currentAngle;
            }
        }
    }

    detectPinch(hand) {
        // Calculate distance between thumb tip and index finger tip
        const thumbTip = hand[4];
        const indexTip = hand[8];

        const distance = Math.sqrt(
            Math.pow(thumbTip.x - indexTip.x, 2) +
            Math.pow(thumbTip.y - indexTip.y, 2) +
            Math.pow(thumbTip.z - indexTip.z, 2)
        );

        return distance < 0.05;
    }

    detectSwipe(hand) {
        const indexTip = this.landmarkToScreen(hand[8]);
        const currentTime = Date.now();

        if (this.swipeStartX === null) {
            this.swipeStartX = indexTip.x;
            this.swipeStartTime = currentTime;
        } else {
            const deltaX = indexTip.x - this.swipeStartX;
            const deltaTime = currentTime - this.swipeStartTime;

            // Rightward swipe detection
            if (deltaX > 200 && deltaTime < 500) {
                this.clearCanvas();
                this.swipeStartX = null;
                this.swipeStartTime = null;
                this.showStatus('Canvas cleared!');
            } else if (deltaTime > 1000) {
                this.swipeStartX = indexTip.x;
                this.swipeStartTime = currentTime;
            }
        }
    }

    calculateGestureVelocity(currentPos) {
        if (this.previousHandPositions.length > 0) {
            const prevPos = this.previousHandPositions[this.previousHandPositions.length - 1];
            const distance = Math.sqrt(
                Math.pow(currentPos.x - prevPos.x, 2) +
                Math.pow(currentPos.y - prevPos.y, 2)
            );

            this.gestureVelocity = distance;
        }

        this.previousHandPositions.push(currentPos);
        if (this.previousHandPositions.length > 5) {
            this.previousHandPositions.shift();
        }
    }

    getBlockAtPosition(x, y) {
        // Check in reverse order (top blocks first)
        for (let i = this.wordBlocks.length - 1; i >= 0; i--) {
            const block = this.wordBlocks[i];
            const rect = block.element.getBoundingClientRect();

            if (x >= rect.left && x <= rect.right &&
                y >= rect.top && y <= rect.bottom) {
                return block;
            }
        }
        return null;
    }

    pickBlock(block) {
        this.selectedBlock = block;
        block.element.classList.add('selected', 'dragging');

        // Store offset from cursor to block position
        this.dragOffsetX = block.x - this.previousHandPositions[this.previousHandPositions.length - 1].x;
        this.dragOffsetY = block.y - this.previousHandPositions[this.previousHandPositions.length - 1].y;
    }

    dragBlock(x, y) {
        if (!this.selectedBlock) return;

        // Update position with offset
        const newX = x + (this.dragOffsetX || 0);
        const newY = y + (this.dragOffsetY || 0);

        this.selectedBlock.x = newX;
        this.selectedBlock.y = newY;

        this.selectedBlock.element.style.left = newX + 'px';
        this.selectedBlock.element.style.top = newY + 'px';
    }

    releaseBlock() {
        if (!this.selectedBlock) return;

        this.selectedBlock.element.classList.remove('selected', 'dragging');
        this.selectedBlock = null;
    }

    rotateBlock(block, deltaDegrees) {
        block.rotation += deltaDegrees;
        block.element.style.transform = `rotate(${block.rotation}deg)`;
    }

    clearCanvas() {
        // Remove all word blocks
        this.wordBlocks.forEach(block => {
            block.element.classList.add('clearing');
            setTimeout(() => {
                block.element.remove();
            }, 400);
        });

        this.wordBlocks = [];
        this.selectedBlock = null;

        // Show input panel again
        this.wordInputPanel.style.opacity = '1';
        this.wordInputPanel.style.pointerEvents = 'all';
        this.inputPanelVisible = true;
        this.wordInput.focus();
    }

    resetGestures() {
        this.selectionMarker.classList.remove('active');
        this.rotationIndicator.classList.remove('active');

        if (this.isRotating && this.selectedBlock) {
            this.selectedBlock.element.classList.remove('rotating');
        }

        this.isRotating = false;
        this.swipeStartX = null;
    }

    landmarkToScreen(landmark) {
        // Convert normalized landmark coordinates to screen coordinates
        // Flip X for mirror effect
        return {
            x: (1 - landmark.x) * this.canvas.width,
            y: landmark.y * this.canvas.height
        };
    }

    getHandCenter(hand) {
        const wrist = hand[0];
        const middleBase = hand[9];

        return {
            x: (wrist.x + middleBase.x) / 2,
            y: (wrist.y + middleBase.y) / 2,
            z: (wrist.z + middleBase.z) / 2
        };
    }

    showStatus(message) {
        this.gestureStatus.textContent = message;
        this.gestureStatus.classList.add('active');

        clearTimeout(this.statusTimeout);
        this.statusTimeout = setTimeout(() => {
            this.gestureStatus.classList.remove('active');
        }, 2000);
    }

    animate() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        requestAnimationFrame(() => this.animate());
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new RansomLetterComposer();
    });
} else {
    new RansomLetterComposer();
}
