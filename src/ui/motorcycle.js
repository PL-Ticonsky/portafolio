// Two quick throttle blips. Alternate the firing intervals of a V-twin,
// then quantize the exhaust note to match the pixel-art scene.
function exhaust(context) {
  const rate = 16000;
  const sound = context.createBuffer(1, rate * 1.36, rate);
  const samples = sound.getChannelData(0);
  const rev = t => t < 0 ? 0 : (1 - Math.exp(-25*t)) * Math.exp(-4*t);
  let cycle = 0, noise = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate;
    const throttle = rev(t-.04) + 1.2 * rev(t-.56);
    const frequency = 17 + 67 * throttle;
    cycle = (cycle + frequency / (2*rate)) % 1;
    const second = cycle >= .4375;
    const phase = (second ? cycle-.4375 : cycle) * 2;
    const pulse = Math.exp(-phase*3) * (second ? .81 : 1);
    const angle = phase * Math.PI * 2;
    noise = noise*.72 + (Math.random()-.5)*.56;
    const motor = Math.sin(angle*2) + .48*Math.sin(angle*4) + .24*Math.sin(angle*7);
    const grit = Math.tanh((motor + noise*.65) * 1.7) * pulse;
    const envelope = Math.min(1,t/.018,(sound.duration-t)/.28);
    samples[i] = Math.round(grit*32)/32 * (.24 + throttle*.64) * envelope;
  }
  return sound;
}

export function motorcycle(button, panorama) {
  let context, output, sound, engine, level;
  function stop() {
    if (!engine) return;
    const now = context.currentTime;
    engine.gain.gain.setTargetAtTime(0, now, .005);
    engine.source.stop(now + .03);
    engine = null;
  }
  button.addEventListener('click', () => {
    if (!level || !window.AudioContext || panorama.hasAttribute('data-leaving')) return;
    if (!context) {
      context = new AudioContext();
      output = context.createGain();
      output.gain.value = level;
      output.connect(context.destination);
      sound = exhaust(context);
    }
    context.resume().catch(() => {});
    stop();
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = sound;
    source.connect(gain).connect(output);
    engine = { source, gain };
    source.onended = () => {
      gain.disconnect();
      if (engine?.source === source) engine = null;
    };
    source.start();
  });
  panorama.addEventListener('close', stop);
  return value => {
    level = value;
    if (output) output.gain.setTargetAtTime(value, context.currentTime, .008);
    if (!value) stop();
  };
}
