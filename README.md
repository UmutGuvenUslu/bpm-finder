<div align="center">

# 🎵 BPM Finder

### *Yüksek Hassasiyetli Ses Analizi, Ritim ve Tempo (BPM) Tespit Motoru*

[![GitHub Stars](https://img.shields.io/github/stars/UmutGuvenUslu/bpm-finder?style=for-the-badge&color=blue)](https://github.com/UmutGuvenUslu/bpm-finder/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/UmutGuvenUslu/bpm-finder?style=for-the-badge&color=teal)](https://github.com/UmutGuvenUslu/bpm-finder/network/members)
[![GitHub Issues](https://img.shields.io/github/issues/UmutGuvenUslu/bpm-finder?style=for-the-badge&color=orange)](https://github.com/UmutGuvenUslu/bpm-finder/issues)
[![License](https://img.shields.io/github/license/UmutGuvenUslu/bpm-finder?style=for-the-badge&color=green)](LICENSE)
[![Python Version](https://img.shields.io/badge/Python-3.9%20%7C%203.10%20%7C%203.11%20%7C%203.12-blue?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Platform](https://img.shields.io/badge/Platform-Linux%20%7C%20macOS%20%7C%20Windows-lightgrey?style=for-the-badge)](https://github.com/UmutGuvenUslu/bpm-finder)

<p align="center">
  <a href="#-özellikler">Özellikler</a> •
  <a href="#-çalışma-mantığı-ve-mimari">Mimari</a> •
  <a href="#-sistem-gereksinimleri-ve-bağımlılıklar">Bağımlılıklar</a> •
  <a href="#-kurulum">Kurulum</a> •
  <a href="#-kullanım-rehberi">Kullanım</a> •
  <a href="#-proje-yapısı">Proje Yapısı</a> •
  <a href="#-katkıda-bulunma">Katkı</a>
</p>

</div>

---

## 📌 Proje Hakkında

**BPM Finder**, müzik parçaları ve ses örneklerinin (samples) temposunu (**BPM - Beats Per Minute**) matematiksel sinyal işleme algoritmaları ve spektral analiz yöntemleriyle tespit eden hafif, modüler ve yüksek hassasiyetli bir araçtır.

İster tekil dosyalar, ister toplu (batch) arşivler üzerinde CLI üzerinden çalışabilir veya mevcut Python / ses projelerinize kütüphane olarak entegre edebilirsiniz.

---

## ✨ Özellikler

- 🎧 **Geniş Format Desteği:** `.wav`, `.mp3`, `.flac`, `.ogg`, `.m4a` formatlarını sorunsuz işleme.
- ⚡ **Gelişmiş Spektral Analiz:** *Onset Detection*, *Spectral Flux* ve *Otokorelasyon (Autocorrelation)* algoritmaları ile ultra hızlı vuruş tespiti.
- 🎚️ **Oktav & Ambiguity Çözücü:** Şarkı temposunun yanlışlıkla 2 katı (double-time) veya yarısı (half-time) algılanmasını önleyen akıllı filtreleme.
- ⏱️ **Tap Tempo & Canlı Giriş:** Manuel tıklama (tap tempo) ile canlı BPM hesabı ve metronom desteği.
- 🔄 **Milisaniye & Nota Çevirici:** DAW ve miks prodüksiyonları için BPM ↔ Milisaniye (Reverb/Delay zamanlamaları) dönüşümü.
- 🚀 **Toplu (Batch) İşleme & Dışa Aktarma:** Çoklu parçaları tarayıp sonuçları ekranda gösterme veya JSON/CSV formatında kaydetme.

---

## 🧠 Çalışma Mantığı ve Mimari

```mermaid
graph TD
    A[Ses Dosyası / Sinyal] --> B[Mono Dönüştürme & 22.05 kHz Downsampling]
    B --> C[STFT / Mel-Spektrogram Çıkarımı]
    C --> D[Onset Strength Zarfı Hesabı]
    D --> E[Otokorelasyon & Tempogram Matrisi]
    E --> F[Oktav Kontrolü & Dinamik Tepe Noktası Tespiti]
    F --> G[🎯 Kesin BPM & Güven Skoru]
