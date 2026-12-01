# Merge-game SFX (reference one-shots) for the sped-up merge used in version B: t' = t/2.6 before 18.4 s, then real time.
import json, wave, numpy as np
SR = 48000; SP, T0 = 2.6, 18.4
ev = json.load(open('cache/events.json')); E, F = ev['events'], ev['FINALE']
m = lambda t: t / SP if t < T0 else T0 / SP + (t - T0)
def load(n):
    with wave.open(f'assets/sfx/ref/{n}.wav') as w: return np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2).astype(float) / 32768
S = {k: load(k) for k in ['chimeA', 'chimeB', 'big', 'x7', 'reveal']}
mix = np.zeros((int((m(F['end']) + 0.5) * SR), 2))
def add(k, t, g=1.0):
    i = int(t * SR); s = S[k][: len(mix) - i]; mix[i:i + len(s)] += s * g
for j, e in enumerate([e for e in E if e['type'] == 'merge']):
    k = 'x7' if e['tier'] == 7 else 'big' if e['tier'] == 6 else ('chimeA' if j % 2 == 0 else 'chimeB')
    add(k, m(e['hit']), 0.8 if e['tier'] < 6 else 1.0)
add('reveal', m(F['reveal']) - 0.05)
mix /= np.abs(mix).max() * 1.12
with wave.open('cache/vb/merge_fast_sfx.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('sfx', len(mix) / SR)
