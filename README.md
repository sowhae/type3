# Hand-Tracked Composition Tool

A camera-based interactive composition tool that uses MediaPipe hand tracking to enable gestural control for picking, placing, and arranging letters in space.

## Features

### Gesture Controls

- **Pinch to Pick**: Pinch your thumb and index finger together over a letter in the floating cloud to pick it up
- **Drag to Place**: While pinching, move your hand to drag the letter across the canvas
- **Release to Place**: Open your pinch to drop the letter at the current position
- **Two-Hand Rotation**: Use both hands simultaneously to rotate the entire composition
- **Rightward Swipe**: Make a quick rightward swipe gesture to clear the canvas

### Visual Feedback

- **Selection Markers**: Blue circular markers appear when pinching
- **Rotation Indicators**: Red outlines show when rotation mode is active
- **Light Outlines**: Selected and rotating letters have subtle outline feedback
- **Camera Thumbnail**: Small camera preview in the top-right corner shows hand tracking

### Velocity-Based Styling

The tool automatically detects gesture velocity when placing letters:
- **Slow, gentle placement**: Creates minimal weight (light) type
- **Fast, energetic placement**: Creates bold weight type

### Interface

- **Floating Letter Cloud**: All 26 letters hover in the upper portion of the screen
- **Collaged Aesthetic**: Subtle texture and layering for a tactile, handmade feel
- **Minimal UI**: Clean interface with only essential feedback elements
- **Camera Thumbnail**: Tiny preview shows your hands and tracking status

## Getting Started

### Prerequisites

- Modern web browser with WebRTC support (Chrome, Firefox, Edge, Safari)
- Webcam access
- HTTPS connection (required for camera access) or localhost

### Running the Application

1. Clone or download this repository
2. Start a local web server:

```bash
# Using Python 3
python3 -m http.server 8000

# Or using Node.js
npx http-server -p 8000
```

3. Open your browser and navigate to:
```
http://localhost:8000
```

4. Allow camera access when prompted
5. Position yourself so your hands are visible to the camera
6. Start creating!

## How to Use

### Basic Workflow

1. **Position yourself**: Sit comfortably with the camera able to see your hands
2. **Pick a letter**: Make a pinch gesture (thumb + index finger) over any letter in the cloud
3. **Move it around**: While pinching, drag the letter to your desired position
4. **Place it**: Release the pinch to drop the letter on the canvas
5. **Adjust velocity**: Place letters quickly for bold type, slowly for light type

### Advanced Techniques

**Rotating the Composition**:
- Raise both hands into view
- The system will enter rotation mode (red indicators appear)
- Move your hands in a circular motion to rotate all placed letters

**Clearing the Canvas**:
- Make a quick, deliberate swipe gesture from left to right
- The canvas will clear and letters return to the cloud

**Fine Control**:
- For precise placement, move your hand slowly
- For bold emphasis, use quick, confident movements

## Technical Details

### Architecture

- **MediaPipe Hands**: Google's ML-based hand tracking solution
- **Canvas Rendering**: HTML5 Canvas for composition display
- **Real-time Processing**: 30fps hand tracking and gesture recognition
- **No Server Required**: Fully client-side application

### Gesture Detection

- **Pinch Detection**: Calculates 3D distance between thumb and index finger tips
- **Velocity Tracking**: Monitors hand movement speed over 5-frame window
- **Swipe Recognition**: Tracks horizontal movement with time constraints
- **Two-Hand Mode**: Detects multiple hands for rotation gestures

### Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support (iOS Safari requires user interaction to start camera)

## Customization

### Adjusting Parameters

Edit `app.js` to customize:

- **Pinch threshold**: Line 159 - `distance < 0.05`
- **Velocity threshold**: Line 349 - `gestureVelocity > 15`
- **Swipe distance**: Line 221 - `deltaX > 200`
- **Letter count**: Line 62 - modify `letterPool`
- **Font sizes**: Lines 348, 507 - adjust canvas rendering

### Styling

Edit `style.css` to customize:

- Letter appearance
- Selection marker colors
- Background texture
- Camera thumbnail size
- Animation timing

## Troubleshooting

**Camera not starting**:
- Ensure you're using HTTPS or localhost
- Check browser permissions for camera access
- Verify no other application is using the camera

**Hand tracking not working**:
- Ensure adequate lighting
- Keep hands visible and unobstructed
- Try moving closer to or further from the camera
- Check the camera thumbnail to see what's being detected

**Gestures not detected**:
- Make pinch gestures more pronounced
- Ensure full hand is visible, not just fingers
- Check that fingers aren't obscured by each other

**Performance issues**:
- Close other browser tabs
- Ensure good lighting (reduces ML processing load)
- Try reducing browser window size

## Project Structure

```
├── index.html          # Main HTML structure
├── style.css          # Visual styling and aesthetics
├── app.js             # Core application logic and hand tracking
├── package.json       # Project metadata
└── README.md          # This file
```

## Future Enhancements

Potential features for future development:

- Save/load compositions
- Color selection gestures
- Scale/size control with two-finger pinch
- Undo/redo functionality
- Export to image/SVG
- Multiple composition "pages"
- Custom letter sets or symbols
- Background selection

## License

MIT License - Feel free to use and modify as needed.

## Credits

Built with:
- [MediaPipe](https://google.github.io/mediapipe/) - Hand tracking ML models
- HTML5 Canvas - Rendering engine
- Modern browser APIs - Camera access and real-time processing
