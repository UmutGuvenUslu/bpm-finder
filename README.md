# BPM Finder

A desktop app that finds the tempo (BPM) of an audio file on your own computer, without uploading it anywhere. Built with Electron and React.

<img src="images/app.png" width="640" alt="BPM Finder showing a result of 124 BPM" />

<sub>The interface is in Turkish.</sub>

## Features

- Drag and drop a file, or pick one
- Accepts `.mp3`, `.wav`, `.flac`, `.ogg` and `.m4a`
- Analysis runs entirely on the device with [essentia.js](https://mtg.github.io/essentia.js/) (WebAssembly)
- Processes one file at a time

## How it works

1. The file is decoded at 44.1 kHz and its first channel is used.
2. Three 15-second segments are taken from around 30%, 50% and 70% of the track.
3. Each segment is measured with two algorithms: `PercivalBpmEstimator` and `RhythmExtractor2013`.
4. The results are moved into the 60–175 BPM range to correct half and double tempo readings, and the median is shown.

> Files of 15 seconds or less are too short to take a segment from, so they give no result.

## Getting started

You need Node.js and npm.

```bash
git clone https://github.com/UmutGuvenUslu/bpm-finder.git
cd bpm-finder
npm install
npm run electron:dev
```

To build a portable Windows version, first change `build.directories.output` in `package.json` to a path on your computer, then run:

```bash
npm run electron:build
```

## Project structure

```text
main.js          Electron window
src/App.jsx      Interface and BPM analysis
src/index.css    Styles
vite.config.js   Vite settings
```

## License

The source code is available under the [MIT License](LICENSE).

The app uses [essentia.js](https://github.com/MTG/essentia.js), which is licensed under AGPL-3.0. If you distribute a build that includes it, you also need to comply with that license.
