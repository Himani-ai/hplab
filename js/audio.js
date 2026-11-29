/**
 * Ambient Space Synthesizer using Web Audio API
 * Generates an ethereal, calming celestial drone & harmonic shimmer without external audio files.
 */
(function () {
  const audioBtn = document.getElementById('audio-toggle');
  if (!audioBtn) return;

  let audioCtx = null;
  let isPlaying = false;
  let masterGain = null;
  let oscillators = [];
  let filter = null;
  let lfo = null;

  function initAudio() {
    if (audioCtx) return true;

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    audioCtx = new AudioContext();

    // Master Gain
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0, audioCtx.currentTime);

    // Warm Resonant Lowpass Filter
    filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, audioCtx.currentTime);
    filter.Q.setValueAtTime(2.5, audioCtx.currentTime);

    // Subtle LFO to slowly sweep filter cutoff for oceanic/cosmic breathing effect
    lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    lfo.frequency.setValueAtTime(0.08, audioCtx.currentTime); // 0.08 Hz slow breath
    lfoGain.gain.setValueAtTime(160, audioCtx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    // Ethereal chord frequencies (Eb minor / celestial harmony: Eb2, Bb2, G3, Bb3, D4)
    const freqs = [77.78, 116.54, 196.00, 233.08, 293.66, 587.33];

    freqs.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const oscGain = audioCtx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

      // Detune slightly for lush shimmer
      const detune = (Math.random() - 0.5) * 8;
      osc.detune.setValueAtTime(detune, audioCtx.currentTime);

      // Higher harmonics get lower gain
      const gainVal = 0.15 / (idx + 1);
      oscGain.gain.setValueAtTime(gainVal, audioCtx.currentTime);

      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start();
      oscillators.push(osc);
    });

    filter.connect(masterGain);
    masterGain.connect(audioCtx.destination);
    return true;
  }

  function startSoundscape() {
    if (!initAudio() && !audioCtx) {
      if (window.showToast) {
        window.showToast('Ambient audio is not supported in this browser.');
      }
      return;
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value, now);
    masterGain.gain.linearRampToValueAtTime(0.45, now + 2.5); // smooth 2.5s fade-in

    isPlaying = true;
    audioBtn.classList.add('playing');
    audioBtn.setAttribute('aria-pressed', 'true');
    audioBtn.setAttribute('aria-label', 'Mute Cosmic Ambient Audio');
    audioBtn.setAttribute('title', 'Mute Cosmic Ambient Audio');
  }

  function stopSoundscape() {
    if (!audioCtx || !masterGain) return;

    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value, now);
    masterGain.gain.linearRampToValueAtTime(0, now + 1.5); // smooth 1.5s fade-out

    isPlaying = false;
    audioBtn.classList.remove('playing');
    audioBtn.setAttribute('aria-pressed', 'false');
    audioBtn.setAttribute('aria-label', 'Play Cosmic Ambient Audio');
    audioBtn.setAttribute('title', 'Play Cosmic Ambient Audio');
  }

  audioBtn.addEventListener('click', () => {
    if (isPlaying) {
      stopSoundscape();
    } else {
      startSoundscape();
    }
  });
})();
