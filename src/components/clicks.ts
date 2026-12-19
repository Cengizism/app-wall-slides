// Short filtered noise bursts simulate a plastic leaf striking its stop.
export function createClicks(onBlocked: (blocked: boolean) => void) {
  const context = new AudioContext();
  const buffer = context.createBuffer(
    1,
    Math.ceil(context.sampleRate * 0.026),
    context.sampleRate,
  );
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    const ms = (1000 * i) / context.sampleRate;
    const rebound = ms > 7 ? 0.38 * Math.exp((7 - ms) / 3) : 0;
    samples[i] = (Math.random() * 2 - 1) * (Math.exp(-ms / 2.4) + rebound);
  }
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 2100;
  filter.Q.value = 0.7;
  const volume = context.createGain();
  volume.gain.value = 0.12;
  filter.connect(volume).connect(context.destination);
  function reportState() {
    onBlocked(context.state !== "running");
  }
  context.onstatechange = reportState;
  reportState();
  return {
    async resume() {
      if (context.state !== "running") {
        try {
          await context.resume();
        } catch {
          return false;
        }
      }
      if (context.state === "closed") return false;
      reportState();
      return context.state === "running";
    },
    play() {
      // Autoplay restrictions can suspend audio until the first gesture.
      // Never queue a burst of missed impacts while waiting for permission.
      if (context.state !== "running") return;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = 0.75 + Math.random() * 0.5;
      source.connect(filter);
      source.start(context.currentTime + Math.random() * 0.012);
    },
    close() {
      context.onstatechange = null;
      return context.close();
    },
  };
}
