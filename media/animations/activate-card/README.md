# Activate animation for the Cash card

One short clip with sound and no background. A light leaves the chip, crosses the metal, and the card turns from grey to Hala green. Play it when the activation **succeeds**. It plays once and stops on its last frame.

| Platform | Files | Sound |
|---|---|---|
| iPhone / iPad (iOS 13+) | `ios/activate.mov` (HEVC with alpha) | inside the video |
| Android (9 / API 28+) | `android/activate.webp` | `android/activate.ogg`, start it together with the picture |
| Web | `web/activate.webm` (Chrome, Edge, Firefox) and `ios/activate.mov` (Safari) | inside the video |
| Flutter / React Native | `android/activate.webp` on both systems | `sound/activate.wav` |
| Still pictures | `still/card-inactive.png`, `still/card-active.png` | |

- Size: 480 x 480 px, to be shown at **160 x 160** (3x). Do not show it larger than 160.
- Length: 1.5 s, 60 frames per second.
- It starts exactly on `card-inactive.png` and ends on `card-active.png`. Show `card-inactive.png` while the card waits, and play the clip only after the user's tap and the server's yes.
- `card-active.png` is the same picture as in the freeze package, so the freeze can start from it later without a jump.
- Moments, if you want a vibration: the light leaves the chip at **0.30 s** and lands on the far edge at **0.90 s**.

## iPhone
Use `AVPlayerLayer`. SwiftUI's `VideoPlayer` draws a black background.

```swift
try? AVAudioSession.sharedInstance().setCategory(.ambient)   // follows the silent switch, does not stop the user's music
let player = AVPlayer(url: Bundle.main.url(forResource: "activate", withExtension: "mov")!)
player.actionAtItemEnd = .pause                              // stays on the last frame
let layer = AVPlayerLayer(player: player)
layer.backgroundColor = UIColor.clear.cgColor
player.play()
```

## Android
Do not use a video player here: ExoPlayer / Media3 drops the transparency. The animated WebP keeps it.

```kotlin
val art = ImageDecoder.decodeDrawable(ImageDecoder.createSource(resources, R.raw.activate)) as AnimatedImageDrawable
art.repeatCount = 0                                          // play once, stay on the last frame
imageView.setImageDrawable(art)
soundPool.play(activateSound, 1f, 1f, 1, 0, 1f)              // load activate.ogg before the tap
art.start()
```

If a slow phone cannot keep 60 frames per second, use `android/activate-30fps.webp`: same clip, same length, half the frames. Below Android 9, show the still picture.

## Web
```html
<video id="activate" playsinline preload="auto" width="160" height="160" poster="card-inactive.png">
  <source src="activate.mov" type='video/quicktime; codecs="hvc1"'>
  <source src="activate.webm" type="video/webm">
</video>
```
Call `play()` from the tap, so the browser allows the sound.

**Look at the web file in a browser, not in a video player.** Gallery apps, chat previews and Android's own player ignore the transparency of WebM. There you see the card on plain white. That is the player, not the file.

If a browser ignores it too, use the animated `.webp` with the `.wav`. This tells you which one you are in, once the first frame is on screen:

```js
const c = document.createElement('canvas'); c.width = c.height = 48;
const x = c.getContext('2d'); x.drawImage(video, 0, 0, 48, 48);
const transparent = x.getImageData(1, 1, 1, 1).data[3] < 8;
```

## Reduce motion
When the system setting "Reduce motion" is on, change the still picture without the clip.

## What was checked
- Every file was decoded again and compared with the approved frames: transparent around the card, right length, clean edges on dark and on white.
- Web and Android pictures: played in Chromium on light, dark, coloured and striped backgrounds, transparent. The `.webm` was also opened without its transparency: a clean card on white.
- Sound: in the same place in every file (measured, no shift).
- **Not tested yet on a real iPhone, a real Android phone or in Safari.** The iPhone file is packed the same way as the freeze file, which Apple's own decoder opened correctly. Please try one of each before release.
