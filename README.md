# Hand-Tracked Ransom Letter Composition Tool

A camera-based interactive typography tool that uses MediaPipe hand tracking to create magazine cutout-style ransom letter compositions. Type words and use gestures to drag, place, and rotate them with randomly generated fonts, colors, and styles for an authentic collaged aesthetic.

## Features

### Ransom Letter Aesthetic

- **Random Fonts**: Each letter gets a random typeface from a curated collection (Georgia, Impact, Comic Sans, Courier, and more)
- **Random Colors**: Letters are styled with varying colors including blacks, reds, blues, greens, purples, and oranges
- **Random Sizes**: Letter sizes vary between 36-60px for organic magazine cutout feel
- **Random Weights**: Mix of bold and normal weights
- **Random Backgrounds**: Some letters have colored paper cutout backgrounds
- **Slight Rotations**: Each letter and word block has subtle random rotation for hand-cut appearance
- **Drop Shadows**: Bold shadows create depth and layered collage effect
- **Textured Background**: Subtle newspaper-style texture overlay

### Gesture Controls

- **Type Words**: Use keyboard to type words (press Enter to create)
- **Pinch to Drag**: Pinch thumb and index finger over a word block to pick it up and drag it
- **Two-Hand Rotation**: Place both hands over a word block and rotate them to spin the word
- **Rightward Swipe**: Quick rightward swipe gesture to clear the canvas and start over
- **Release to Place**: Open your pinch to drop the word at the current position

### Visual Feedback

- **Selection Markers**: Blue circular markers appear when pinching
- **Rotation Indicators**: Red markers show when rotation mode is active
- **Dashed Outlines**: Selected and rotating words have colored outline feedback
- **Camera Thumbnail**: Small camera preview in top-right corner shows hand tracking
- **Status Messages**: Brief status messages show current gesture action

### Interface

- **Word Input Panel**: Center panel for typing words (hides after first word created)
- **Collaged Aesthetic**: Paper texture, varied backgrounds, and layered shadows
- **Minimal UI**: Clean interface focuses on the composition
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
5. Type a word and press Enter to create your first ransom letter block
6. Start composing!

## How to Use

### Basic Workflow

1. **Type a word**: Click in the input field and type any word, then press Enter
2. **Position yourself**: Sit comfortably with the camera able to see your hands
3. **Pinch to grab**: Make a pinch gesture (thumb + index finger) over any word block
4. **Drag it around**: While pinching, move your hand to drag the word
5. **Release to place**: Open the pinch to drop the word

### Advanced Techniques

**Creating Multiple Words**:
- After creating your first word, the input panel hides
- Swipe right to clear canvas and show the input panel again
- Or reload the page to start fresh

**Rotating Words**:
- Raise both hands and position them over a word block
- Move your hands in a circular motion to rotate the word
- The rotation indicator (red marker) will appear

**Clearing the Canvas**:
- Make a quick, deliberate swipe gesture from left to right
- All words will clear with animation
- Input panel reappears for new words

**Fine Control**:
- For precise placement, move your hand slowly while dragging
- Release pinch gently to avoid accidental movements

## Visual Style

### Font Collection

The tool randomly selects from these fonts for each letter:
- Georgia
- Times New Roman
- Arial Black
- Impact
- Comic Sans MS
- Courier New
- Trebuchet MS
- Verdana
- Palatino
- Garamond
- Rockwell
- Franklin Gothic Medium

### Color Palette

Letters are randomly assigned from these color families:
- **Blacks**: Pure black to dark grays
- **Reds**: Dark red, crimson, firebrick
- **Blues**: Navy, medium blue, dodger blue
- **Greens**: Dark green, forest green, lime green
- **Purples**: Dark magenta, medium purple, orchid
- **Oranges**: Dark orange, orange, goldenrod

### Paper Backgrounds

Letters and word blocks use subtle cream and pastel backgrounds to simulate cut paper:
- White, ivory, seashell, beige
- Wheat, navajo white, peach
- Lavender, alice blue, honeydew

## Technical Details

### Architecture

- **MediaPipe Hands**: Google's ML-based hand tracking solution
- **DOM-based Rendering**: Word blocks are HTML elements for crisp text rendering
- **Real-time Processing**: 30fps hand tracking and gesture recognition
- **No Server Required**: Fully client-side application

### Gesture Detection

- **Pinch Detection**: Calculates 3D distance between thumb and index finger tips
- **Drag Tracking**: Maintains offset between hand position and word block position
- **Two-Hand Rotation**: Tracks angle between palm centers of both hands
- **Swipe Recognition**: Monitors horizontal movement with time constraints

### Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support (iOS Safari requires user interaction to start camera)

## Customization

### Adjusting Parameters

Edit `app.js` to customize:

- **Font list**: Line 40-53 - add or remove fonts from the `this.fonts` array
- **Color palette**: Line 56-63 - modify the `this.colors` array
- **Background colors**: Line 66-70 - adjust `this.backgroundColors` array
- **Letter size range**: Line 106 - adjust `36 + Math.floor(Math.random() * 24)`
- **Block rotation range**: Line 138 - modify `-5 + Math.random() * 10`
- **Pinch threshold**: Line 383 - adjust `distance < 0.05`
- **Swipe distance**: Line 398 - modify `deltaX > 200`

### Styling

Edit `style.css` to customize:

- **Word block appearance**: Lines 111-140 - borders, shadows, padding
- **Input panel styling**: Lines 58-97 - colors, fonts, borders
- **Background texture**: Lines 211-249 - overlay patterns
- **Selection feedback**: Lines 130-134, 150-159 - outline styles
- **Animation timing**: Lines 252-267 - animation durations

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
- Try adjusting pinch threshold in code

**Words not appearing with random styles**:
- Check browser console for JavaScript errors
- Ensure all fonts are available on your system
- Some fonts may fall back to system defaults

**Performance issues**:
- Close other browser tabs
- Ensure good lighting (reduces ML processing load)
- Try reducing browser window size

## Project Structure

```
├── index.html          # Main HTML structure with input panel
├── style.css          # Ransom letter aesthetic styling
├── app.js             # Core application logic and hand tracking
├── package.json       # Project metadata
└── README.md          # This file
```

## Future Enhancements

Potential features for future development:

- Save/export compositions as images
- Undo/redo functionality
- Delete individual word blocks with gesture
- Scale words with two-finger pinch/spread
- Layer ordering (bring to front/send to back)
- Pre-made ransom letter templates
- Custom color palette selector
- Font favorite/blacklist system
- Background image upload
- Multi-page compositions
- Share directly to social media

## Keyboard Shortcuts

- **Enter**: Create word from text input
- **Escape**: Show/hide input panel (when hidden)

## Tips for Best Results

1. **Good Lighting**: Ensure your face and hands are well-lit for best tracking
2. **Solid Background**: Plain backgrounds behind your hands improve detection
3. **Clear Gestures**: Make deliberate, pronounced pinch and swipe motions
4. **Keep Hands Visible**: Ensure entire hand is in frame, not just fingers
5. **Experiment**: Try different words, rotations, and placements for chaotic ransom feel
6. **Layer Words**: Overlap words at different angles for authentic magazine cutout look

## License

MIT License - Feel free to use and modify as needed.

## Credits

Built with:
- [MediaPipe](https://google.github.io/mediapipe/) - Hand tracking ML models
- HTML5 Canvas - Rendering support
- Modern browser APIs - Camera access and real-time processing

Inspired by classic ransom letter aesthetics from film and pop culture.
