import React, { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import Essentia from 'essentia.js/dist/essentia.js-core.es.js';
import { EssentiaWASM } from 'essentia.js/dist/essentia-wasm.es.js';

let essentia = null;

function App() {
  const [bpm, setBpm] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [essentiaReady, setEssentiaReady] = useState(false);

  useEffect(() => {
    const initEssentia = async () => {
      try {
        if (typeof EssentiaWASM === 'undefined') {
          setTimeout(initEssentia, 500);
          return;
        }
        essentia = new Essentia(EssentiaWASM);
        setEssentiaReady(true);
      } catch (e) {
        console.error("Essentia init error, retrying...", e);
        setTimeout(initEssentia, 1000);
      }
    };
    initEssentia();
  }, []);

  // En sık tekrar eden veya birbirine en yakın BPM değerini bulan yardımcı fonksiyon
  const getConsensusBpm = (bpmList) => {
    if (bpmList.length === 0) return null;

    // Tüm adayları standart 60-175 aralığına normalize et
    const normalized = bpmList.map(b => {
      let temp = b;
      while (temp > 175) temp /= 2;
      while (temp < 60) temp *= 2;
      return temp;
    });

    // Medyan seçimi en kararlı orta noktayı verir
    normalized.sort((a, b) => a - b);
    return normalized[Math.floor(normalized.length / 2)];
  };

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    if (!essentiaReady || !essentia) {
      setError('Audio engine is still loading. Please wait a few seconds and try again.');
      return;
    }

    setLoading(true);
    setError('');
    setBpm(null);

    let audioCtx = null;

    try {
      const arrayBuffer = await file.arrayBuffer();

      audioCtx = new (window.AudioContext || window.webkitAudioContext)({
        sampleRate: 44100 // Çözümleme frekansı kesin kilitli
      });

      const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
      const fullAudioData = audioBuffer.getChannelData(0);
      const sampleRate = audioBuffer.sampleRate;
      const totalSamples = fullAudioData.length;

      const windowSizeSec = 15; // Her segment için 15 saniye (Toplamda 45 sn veri işlenecek)
      const windowSamples = windowSizeSec * sampleRate;

      const bpmCandidates = [];

      // Şarkının 3 farklı stratejik noktasından kesit alıyoruz (%30, %50, %70)
      const positions = [0.3, 0.5, 0.7];

      for (let pos of positions) {
        const centerSample = Math.floor(totalSamples * pos);
        const startSample = centerSample - Math.floor(windowSamples / 2);

        if (startSample > 0 && (startSample + windowSamples) < totalSamples) {
          const segmentData = fullAudioData.subarray(startSample, startSample + windowSamples);
          const vector = essentia.arrayToVector(segmentData);

          // 1. Motor: Percival Estimator
          try {
            const pResult = essentia.PercivalBpmEstimator(vector, 1024, 512, 210, 50);
            if (pResult.bpm > 0) bpmCandidates.push(pResult.bpm);
          } catch (e) {
            console.warn("Percival segment failed", e);
          }

          // 2. Motor: RhythmExtractor2013 (Çapraz doğrulama için)
          try {
            const rResult = essentia.RhythmExtractor2013(vector, 208, 40, "multifeature");
            if (rResult.bpm > 0) bpmCandidates.push(rResult.bpm);
          } catch (e) {
            console.warn("RhythmExtractor segment failed", e);
          }

          vector.delete(); // Her döngüde WASM hafızasını boşalt
        }
      }

      // Tüm segmentlerden ve motorlardan gelen verileri konsensüse gönder
      const finalBpm = getConsensusBpm(bpmCandidates);

      if (finalBpm && finalBpm > 0) {
        setBpm(Math.round(finalBpm));
      } else {
        setError('Could not calculate a stable BPM from this track.');
      }

    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred during local analysis.');
    } finally {
      if (audioCtx) {
        audioCtx.close();
      }
      setLoading(false);
    }
  }, [essentiaReady]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'audio/*': ['.mp3', '.wav', '.flac', '.ogg', '.m4a']
    },
    multiple: false
  });

  return (
    <>
      {/* UMMOTUNE Sinematik Mesh Arka Plan */}
      <div className="bg-mesh"></div>
      <div className="bg-overlay"></div>

      <div className="titlebar">
        <div className="titlebar-text">UMMOTUNE // STUDIO SUITE</div>
      </div>

      <div className="app-container">
        <motion.h1
          className="title"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, type: "spring" }}
        >
          UMMOTUNE <span className="title-highlight">BPM FINDER</span>
        </motion.h1>

        <motion.p
          className="subtitle"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          Müziğin ritmini serbest bırak. Parçanı sürükle, yapay zeka tabanlı ses motoru gerçek zamanlı BPM değerini analiz etsin.
        </motion.p>

        <motion.div
          {...getRootProps()}
          className={`dropzone ${isDragActive ? 'active' : ''} ${!essentiaReady ? 'disabled' : ''}`}
          style={{ pointerEvents: essentiaReady ? 'auto' : 'none' }}
          whileHover={essentiaReady ? { scale: 1.01, borderColor: 'rgba(0, 229, 255, 0.5)' } : {}}
          whileTap={essentiaReady ? { scale: 0.99 } : {}}
        >
          <input {...getInputProps()} />
          <div className="dropzone-icon">
            <svg stroke="currentColor" fill="none" strokeWidth="1.2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
              <path d="M9 18V5l12-2v13"></path>
              <circle cx="6" cy="18" r="3"></circle>
              <circle cx="18" cy="16" r="3"></circle>
            </svg>
          </div>
          <p className="dropzone-text">
            {!essentiaReady
              ? "Ses Motoru Yükleniyor..."
              : isDragActive ? "Analiz için bırakın..." : "Ses dosyasını buraya sürükleyin veya göz atın"}
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {loading && (
            <motion.div
              key="loader"
              className="loader-wrapper"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="wave-container">
                <div className="wave-bar"></div>
                <div className="wave-bar"></div>
                <div className="wave-bar"></div>
                <div className="wave-bar"></div>
                <div className="wave-bar"></div>
              </div>
              <p className="loading-text">Çoklu segment ritim analizi yapılıyor...</p>
            </motion.div>
          )}

          {error && (
            <motion.div
              key="error"
              className="error-msg"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {error}
            </motion.div>
          )}

          {bpm !== null && !loading && (
            <motion.div
              key="result"
              className="result-container"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
            >
              <div className="bpm-value-wrapper">
                <span className="bpm-glow-effect"></span>
                <div className="bpm-value">{bpm}</div>
              </div>
              <div className="bpm-label">METRONOM (BPM)</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

export default App;