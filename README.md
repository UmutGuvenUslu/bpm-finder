# 🎵 BPM Finder

Bir ses dosyasının temposunu (BPM) bilgisayarınızda, dosyayı hiçbir sunucuya göndermeden hesaplayan Electron + React masaüstü uygulaması.

![Electron](https://img.shields.io/badge/Electron-42-47848F?logo=electron&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)

## Özellikler

- Sürükle-bırak veya dosya seçerek analiz
- `.mp3`, `.wav`, `.flac`, `.ogg` ve `.m4a` dosyalarını kabul eder
- Analiz tamamen yerelde, [essentia.js](https://mtg.github.io/essentia.js/) (WebAssembly) ile yapılır
- Aynı anda tek dosya işlenir

## Nasıl çalışır?

1. Dosya 44,1 kHz'e çözülür ve ilk kanalı alınır.
2. Parçanın %30, %50 ve %70 noktaları etrafından 15'er saniyelik kesitler seçilir.
3. Her kesit iki algoritmayla ölçülür: `PercivalBpmEstimator` ve `RhythmExtractor2013`.
4. Sonuçlar 60–175 BPM aralığına taşınır (yarım/çift tempo düzeltmesi) ve medyanı gösterilir.

> 15 saniye ve altındaki dosyalardan kesit alınamadığı için sonuç üretilemez.

## Kurulum

Node.js ve npm gerekir.

```bash
git clone https://github.com/UmutGuvenUslu/bpm-finder.git
cd bpm-finder
npm install
npm run electron:dev
```

Windows için taşınabilir sürüm oluşturmak isterseniz önce `package.json` içindeki `build.directories.output` yolunu kendi bilgisayarınıza göre değiştirin, ardından:

```bash
npm run electron:build
```

## Proje yapısı

```text
main.js          Electron penceresi
src/App.jsx      Arayüz ve BPM analizi
src/index.css    Stiller
vite.config.js   Vite ayarları
```
