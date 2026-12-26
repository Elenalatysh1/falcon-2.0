# Freeze / unfreeze animation for the Cash card

Two short clips with sound and no background. Play **freeze** when the user freezes the card, **unfreeze** when they unfreeze it. Each one plays once and stops on its last frame.

| Platform | Files | Sound |
|---|---|---|
| iPhone / iPad (iOS 13+) | `ios/freeze.mov`, `ios/unfreeze.mov` (HEVC with alpha) | inside the video |
| Android (9 / API 28+) | `android/freeze.webp`, `android/unfreeze.webp` | `android/*.ogg`, start it together with the picture |
| Web | `web/*.webm` (Chrome, Edge, Firefox) and the two `.mov` files from `ios/` (Safari) | inside the video |
| Flutter / React Native | the two `.webp` files on both systems | `sound/*.wav` |
| Still pictures | `still/card-active.png`, `still/card-frozen.png` | |

- Size: 480 x 480 px, to be shown at **160 x 160** (3x). Do not show it larger than 160.
- Length: freeze 2.6 s, unfreeze 1.9 s, 30 frames per second.
- Freeze ends exactly on `card-frozen.png`, unfreeze ends exactly on `card-active.png`. Show the still picture when the screen opens, and play the clip only after the user's tap.
- Moments, if you want a vibration: the freeze locks at **2.00 s**, the ice breaks at **0.52 s** in the unfreeze.

## iPhone
Use `AVPlayerLayer`. SwiftUI's `VideoPlayer` draws a black background.

```swift
try? AVAudioSession.sharedInstance().setCategory(.ambient)   // follows the silent switch, does not stop the user's music
let player = AVPlayer(url: Bundle.main.url(forResource: "freeze", withExtension: "mov")!)
player.actionAtItemEnd = .pause                              // stays on the last frame
let layer = AVPlayerLayer(player: player)
layer.backgroundColor = UIColor.clear.cgColor
player.play()
```

## Android
Do not use a video player here: ExoPlayer / Media3 drops the transparency. The animated WebP keeps it.

```kotlin
val art = ImageDecoder.decodeDrawable(ImageDecoder.createSource(resources, R.raw.freeze)) as AnimatedImageDrawable
art.repeatCount = 0                                          // play once, stay on the last frame
imageView.setImageDrawable(art)
soundPool.play(freezeSound, 1f, 1f, 1, 0, 1f)                // load freeze.ogg before the tap
art.start()
```

Below Android 9, show the still picture.

## Web
```html
<video id="freeze" playsinline preload="auto" width="160" height="160" poster="card-active.png">
  <source src="freeze.mov" type='video/quicktime; codecs="hvc1"'>
  <source src="freeze.webm" type="video/webm">
</video>
```
Call `play()` from the tap, so the browser allows the sound. For `unfreeze` use `card-frozen.png` as the poster.

**Look at the web files in a browser, not in a video player.** Gallery apps, chat previews and Android's own player ignore the transparency of WebM. There you see the card on plain white. That is the player, not the file.

If a browser ignores it too, use the animated `.webp` with the `.wav`. This tells you which one you are in, once the first frame is on screen:

```js
const c = document.createElement('canvas'); c.width = c.height = 48;
const x = c.getContext('2d'); x.drawImage(video, 0, 0, 48, 48);
const transparent = x.getImageData(1, 1, 1, 1).data[3] < 8;
```

## Reduce motion
When the system setting "Reduce motion" is on, change the still picture without the clip.

## What was checked
- iPhone files: opened with Apple's own video decoder on a Mac (macOS 26). Transparent corners, clean edges on a dark background, right length, one sound track.
- Web and Android pictures: the `.webm` and `.webp` files played in Chromium on light, dark, coloured and striped backgrounds, transparent, with no blink at the start. The `.webm` files were also opened without their transparency: a clean card on white.
- Sound: the lock and the ice break land on the right moment in every file (measured, within 1 ms).
- **Not tested yet on a real iPhone, a real Android phone or in Safari.** Please try one of each before release.
