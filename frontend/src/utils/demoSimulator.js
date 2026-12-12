const STATES = [
  { min: 0, max: 30, state: 'relaxed', label: 'Relaxed', color: '#10b981', emoji: '🟢' },
  { min: 30, max: 65, state: 'focused', label: 'Focused', color: '#3b82f6', emoji: '🔵' },
  { min: 65, max: 80, state: 'elevated', label: 'Elevated Load', color: '#eab308', emoji: '🟡' },
  { min: 80, max: 101, state: 'overloaded', label: 'Overloaded', color: '#ef4444', emoji: '🔴' },
];

function classifyState(score, fatigue, distracted) {
  if (distracted) {
    return { state: 'distracted', label: 'Distracted', color: '#f97316', emoji: '🟠' };
  }
  if (fatigue > 0.62 && score > 55) {
    return { state: 'fatigued', label: 'Fatigued', color: '#ef4444', emoji: '🟣' };
  }
  const match = STATES.find((s) => score >= s.min && score < s.max) || STATES[1];
  return match;
}

export function createDemoSimulator() {
  let tick = 0;
  let loads = [];
  let fatigueAcc = 0.08;

  return {
    reset() {
      tick = 0;
      loads = [];
      fatigueAcc = 0.08;
    },

    nextFrame() {
      tick += 1;
      const t = tick / 30; // seconds at 30 FPS

      // Smooth multi-frequency cognitive load wave with natural micro-jitter
      const wave =
        44 +
        18 * Math.sin(t * 0.18) +
        11 * Math.sin(t * 0.47 + 1.1) +
        6 * Math.cos(t * 0.95);
      const jitter = (Math.random() - 0.5) * 3.5;
      const score = Math.max(12, Math.min(94, Number((wave + jitter).toFixed(2))));
      loads.push(score);

      fatigueAcc = Math.max(0.05, Math.min(0.85, fatigueAcc + (score > 65 ? 0.0007 : -0.00025)));
      const distracted = Math.sin(t * 0.23) > 0.92;
      const stateInfo = classifyState(score, fatigueAcc, distracted);

      // Realistic physiological signals correlated with load
      const ear = Number(Math.max(0.18, Math.min(0.36, 0.29 - (score / 100) * 0.06 + (Math.random() - 0.5) * 0.015)).toFixed(3));
      const eyeOpenness = Number(Math.max(0.45, Math.min(0.98, 0.88 - fatigueAcc * 0.28 + (Math.random() - 0.5) * 0.03)).toFixed(3));
      const eyebrowTension = Number(Math.max(0.05, Math.min(0.95, (score / 100) * 0.72 + (Math.random() - 0.5) * 0.05)).toFixed(3));
      const lightIntensity = Number((138 + Math.sin(t * 0.3) * 6 + (Math.random() - 0.5) * 2).toFixed(1));
      const headPitch = Number(((distracted ? 14 : 2) * Math.sin(t * 0.7) + (Math.random() - 0.5) * 0.8).toFixed(2));
      const headYaw = Number(((distracted ? 18 : 3.5) * Math.cos(t * 0.5) + (Math.random() - 0.5) * 0.9).toFixed(2));
      const headRoll = Number((2.2 * Math.sin(t * 0.4 + 0.6) + (Math.random() - 0.5) * 0.5).toFixed(2));

      return {
        type: 'score',
        score,
        status: 'success',
        metrics: {
          ear,
          eye_openness: eyeOpenness,
          eyebrow_tension: eyebrowTension,
          light_intensity: lightIntensity,
          head_pitch: headPitch,
          head_yaw: headYaw,
          head_roll: headRoll,
          face_confidence: 0.96,
        },
        ml: {
          raw_load: Number((score / 100).toFixed(3)),
          fatigue: Number(fatigueAcc.toFixed(3)),
          confidence: 0.94,
          state: stateInfo.state,
          state_label: stateInfo.label,
          state_color: stateInfo.color,
          state_emoji: stateInfo.emoji,
          status: 'demo_simulation',
        },
      };
    },

    getSummary() {
      if (loads.length === 0) {
        return { session_summary: { peak_load: 0, mean_load: 0 } };
      }
      const peak = Math.max(...loads);
      const mean = loads.reduce((sum, v) => sum + v, 0) / loads.length;
      return {
        session_summary: {
          peak_load: peak,
          mean_load: mean,
        },
      };
    },
  };
}

export function generateDemoReplayData(durationSeconds = 20) {
  const sim = createDemoSimulator();
  const totalFrames = durationSeconds * 30;
  const timeline = [];

  for (let i = 0; i < totalFrames; i += 1) {
    const frame = sim.nextFrame();
    timeline.push({
      time: i / 30,
      score: frame.score,
      raw_load: frame.ml.raw_load,
      fatigue: frame.ml.fatigue,
      state: frame.ml.state,
      state_label: frame.ml.state_label,
      state_color: frame.ml.state_color,
      state_emoji: frame.ml.state_emoji,
      metrics: frame.metrics,
    });
  }

  return {
    status: 'ok',
    timeline,
    summary: sim.getSummary(),
  };
}
