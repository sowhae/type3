// Hand-Tracked Composition Tool
// MediaPipe-based gesture interaction for letter composition

class HandTrackedComposer {
    constructor() {
        // Canvas and contexts
        this.canvas = document.getElementById('composition-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.thumbnailCanvas = document.getElementById('thumbnail-canvas');
        this.thumbnailCtx = this.thumbnailCanvas.getContext('2d');

        // Video element
        this.video = document.getElementById('camera');

        // UI elements
        this.letterCloud = document.getElementById('letter-cloud');
        this.selectionMarker = document.getElementById('selection-marker');
        this.rotationIndicator = document.getElementById('rotation-indicator');
        this.gestureStatus = document.getElementById('gesture-status');

        // Resize canvas
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        // State
        this.hands = [];
        this.letters = [];
        this.placedLetters = [];
        this.selectedLetter = null;
        this.isDragging = false;
        this.isRotating = false;
        this.previousHandPositions = [];
        this.gestureVelocity = 0;
        this.swipeStartX = null;
        this.swipeStartTime = null;

        // Letter pool
        this.letterPool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

        // Initialize
        this.initLetterCloud();
        this.initMediaPipe();
        this.animate();
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    initLetterCloud() {
        // Create floating letter cloud
        const cloudCount = 26;
        const margin = 100;

        this.letterPool.forEach((letter, index) => {
            const letterEl = document.createElement('div');
            letterEl.className = 'letter';
            letterEl.textContent = letter;
            letterEl.dataset.letter = letter;

            // Random position in upper portion of screen
            const x = margin + Math.random() * (window.innerWidth - margin * 2);
            const y = margin + Math.random() * (window.innerHeight * 0.4);

            letterEl.style.left = x + 'px';
            letterEl.style.top = y + 'px';

            this.letterCloud.appendChild(letterEl);

            this.letters.push({
                element: letterEl,
                char: letter,
                x: x,
                y: y,
                available: true
            });
        });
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
            [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
            [0, 5], [5, 6], [6, 7], [7, 8], // Index
            [0, 9], [9, 10], [10, 11], [11, 12], // Middle
            [0, 13], [13, 14], [14, 15], [15, 16], // Ring
            [0, 17], [17, 18], [18, 19], [19, 20], // Pinky
            [5, 9], [9, 13], [13, 17] // Palm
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
            // Try to pick a letter
            const letter = this.getLetterAtPosition(indexTip.x, indexTip.y);
            if (letter && letter.available) {
                this.pickLetter(letter);
                this.isDragging = true;
                this.showStatus('Letter picked');
            }
        } else if (isPinching && this.isDragging && this.selectedLetter) {
            // Drag the letter
            this.dragLetter(indexTip.x, indexTip.y);
        } else if (!isPinching && this.isDragging && this.selectedLetter) {
            // Release the letter
            this.placeLetter(indexTip.x, indexTip.y);
            this.isDragging = false;
            this.showStatus('Letter placed');
        }

        // Detect swipe
        this.detectSwipe(hand);
    }

    processTwoHandGestures(hand1, hand2) {
        // Two-hand rotation
        const center1 = this.getHandCenter(hand1);
        const center2 = this.getHandCenter(hand2);

        const screenCenter1 = this.landmarkToScreen(center1);
        const screenCenter2 = this.landmarkToScreen(center2);

        // Show rotation indicators
        this.rotationIndicator.classList.add('active');
        this.rotationIndicator.style.left = screenCenter1.x + 'px';
        this.rotationIndicator.style.top = screenCenter1.y + 'px';

        if (!this.isRotating) {
            this.isRotating = true;
            this.rotationStartAngle = Math.atan2(
                screenCenter2.y - screenCenter1.y,
                screenCenter2.x - screenCenter1.x
            );
            this.showStatus('Rotation mode');
        } else {
            const currentAngle = Math.atan2(
                screenCenter2.y - screenCenter1.y,
                screenCenter2.x - screenCenter1.x
            );

            const rotationDelta = currentAngle - this.rotationStartAngle;
            this.rotateComposition(rotationDelta);
            this.rotationStartAngle = currentAngle;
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

        // Threshold for pinch (adjusted for hand landmark scale)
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
                // Reset if too slow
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

    getLetterAtPosition(x, y) {
        for (let letter of this.letters) {
            if (!letter.available) continue;

            const rect = letter.element.getBoundingClientRect();
            if (x >= rect.left && x <= rect.right &&
                y >= rect.top && y <= rect.bottom) {
                return letter;
            }
        }
        return null;
    }

    pickLetter(letter) {
        this.selectedLetter = letter;
        letter.element.classList.add('selected', 'picking-up');
        letter.available = false;

        setTimeout(() => {
            letter.element.classList.remove('picking-up');
        }, 300);
    }

    dragLetter(x, y) {
        if (!this.selectedLetter) return;

        this.selectedLetter.element.style.left = (x - 24) + 'px';
        this.selectedLetter.element.style.top = (y - 24) + 'px';
    }

    placeLetter(x, y) {
        if (!this.selectedLetter) return;

        // Determine style based on velocity
        const isBold = this.gestureVelocity > 15;

        // Create placed letter
        const placedLetter = {
            char: this.selectedLetter.char,
            x: x,
            y: y,
            rotation: 0,
            bold: isBold,
            scale: 1
        };

        this.placedLetters.push(placedLetter);

        // Hide cloud letter
        this.selectedLetter.element.style.opacity = '0.3';
        this.selectedLetter.element.classList.remove('selected');

        this.selectedLetter = null;
    }

    rotateComposition(angle) {
        // Rotate all placed letters around screen center
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        this.placedLetters.forEach(letter => {
            letter.rotation = (letter.rotation || 0) + angle;
        });
    }

    clearCanvas() {
        // Animate clear
        this.placedLetters.forEach((letter, index) => {
            setTimeout(() => {
                this.placedLetters.splice(index, 1);
            }, index * 20);
        });

        this.placedLetters = [];

        // Reset letter cloud
        this.letters.forEach(letter => {
            letter.available = true;
            letter.element.style.opacity = '1';
        });
    }

    resetGestures() {
        this.selectionMarker.classList.remove('active');
        this.rotationIndicator.classList.remove('active');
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
        // Get center of palm (average of wrist and middle finger base)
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

        // Draw placed letters
        this.placedLetters.forEach(letter => {
            this.ctx.save();

            this.ctx.translate(letter.x, letter.y);
            this.ctx.rotate(letter.rotation || 0);

            this.ctx.font = letter.bold ? 'bold 64px -apple-system, sans-serif' : '300 64px -apple-system, sans-serif';
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';

            // Subtle shadow for tactile feel
            this.ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
            this.ctx.shadowBlur = 4;
            this.ctx.shadowOffsetX = 2;
            this.ctx.shadowOffsetY = 2;

            this.ctx.fillText(letter.char, 0, 0);

            // Visual feedback for rotation mode
            if (this.isRotating) {
                this.ctx.strokeStyle = 'rgba(255, 100, 100, 0.4)';
                this.ctx.lineWidth = 2;
                this.ctx.strokeRect(-40, -40, 80, 80);
            }

            this.ctx.restore();
        });

        requestAnimationFrame(() => this.animate());
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new HandTrackedComposer();
    });
} else {
    new HandTrackedComposer();
}
