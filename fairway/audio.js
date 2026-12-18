// Local, sample-free golf audio. Render short bursts into one-shot PCM buffers,
// keeping the Web Audio graph small even during a celebration or a flight.
const rate = 24000, tau = Math.PI * 2, random = Math.random
const noise = () => 2 * random() - 1
const limit = x => Math.min(1, Math.max(0, x))
const index = s => Math.round(rate * s)
const key = 'fairway.sound'

// Decaying inharmonic modes for the club head, ball, turf and cup liner.
function ring(out, start, hz, duration, level, bend = 0) {
  let phase = 0
  const a = index(start), n = Math.min(index(duration), out.length - a)
  for (let i = 0; i < n; ++i) {
    const life = 1 - i / n
    phase += tau / rate * (hz + bend * life * life)
    const gain = life * life
    out[a+i] += Math.sin(phase) * gain * gain * level
  }
}

// A pair of one-poles with independently controlled edges and impact timing.
function rustle(out, start, duration, low, high, level, attack = .012) {
  const a = index(start), n = Math.min(index(duration), out.length - a)
  const slow = 1 - Math.exp(-tau * low / rate), fast = 1 - Math.exp(-tau * high / rate)
  let bass = 0, treble = 0
  for (let i = 0; i < n; ++i) {
    const s = noise(), p = i / n
    bass += slow * (s - bass)
    treble += fast * (s - treble)
    const tail = (1 - p) / (1 - attack)
    const env = p < attack ? p / attack : tail * tail * tail
    out[a+i] += (treble - bass) * env * level
  }
}

export function createGolfAudio({coast = false, windMph = 4} = {}) {
  const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
  let enabled = true, ac, active = false, rollSource, birds, breezeTimer, breeze, claps
  try { enabled = localStorage.getItem(key) !== 'off' } catch {}
  const voices = new Set()

  function play(buffer, volume, loop = false, pan = 0, delay = 0) {
    const source = ac.createBufferSource(), gain = ac.createGain()
    source.buffer = buffer
    source.loop = loop
    gain.gain.value = volume * .82
    source.connect(gain)
    const stereo = pan && ac.createStereoPanner ? ac.createStereoPanner() : null
    if (stereo) {
      stereo.pan.value = pan
      gain.connect(stereo)
      stereo.connect(ac.destination)
    } else gain.connect(ac.destination)
    source.onended = () => {
      voices.delete(source)
      if (rollSource === source) rollSource = null
      source.disconnect()
      gain.disconnect()
      stereo?.disconnect()
    }
    voices.add(source)
    source.start(ac.currentTime + delay)
    return source
  }

  function render(seconds, volume, make, pan, delay) {
    if (!active || !enabled || document.hidden || !ac) return
    const buffer = ac.createBuffer(1, index(seconds), rate)
    const data = buffer.getChannelData(0)
    make(data)
    // Soft compression tames the leading edge without a lookahead delay.
    for (let i = 0; i < data.length; i++) {
      const s = data[i]
      data[i] = s / Math.sqrt(1 + s*s)
    }
    return play(buffer, volume, false, pan, delay)
  }

  function birdCall() {
    if (!active || document.hidden) return
    const base = 1740 + random() * 860, count = 2 + Math.floor(random() * 3)
    render(1.15, .012 + random() * .012, out => {
      for (let k = 0; k < count; k++) {
        const start = index(k * .26), n = index(.11 + random() * .12)
        let phase = 0
        for (let i = 0; i < n; i++) {
          const p = i / n
          const f = base * (1 + .22 * Math.sin(p * 4.3 + k) + .026 * Math.sin(19*p))
          phase += f * tau / rate
          out[start+i] = (Math.sin(phase) + .13 * Math.sin(2*phase)) * Math.sin(Math.PI*p) ** 2
        }
      }
    }, noise() * .74)
    birds = setTimeout(birdCall, 10500 + random() * 13500)
  }

  function air() {
    if (!active || document.hidden) return
    if (!breeze) {
      // Reuse one quiet, smoothly looped stereo bed. Surf only on the coast.
      const sr = 12000, n = sr * 11
      breeze = ac.createBuffer(2, n, sr)
      for (let channel = 0; channel < 2; ++channel) {
        const data = breeze.getChannelData(channel)
        let lo = 0, mid = 0, hi = 0, gust = 0, surf = 0
        for (let i = 0; i < n; i++) {
          if (i % 128 === 0) {
            const p = tau * i/n
            gust = .65 + .19*Math.sin(3*p + channel*.5) + .15*Math.sin(7*p)
            surf = coast ? .65 * (.5+.5*Math.sin(2*p)) ** 3 : 0
          }
          const s = noise()
          lo += .046 * (s-lo)
          mid += .26 * (s-mid)
          hi += .67 * (s-hi)
          data[i] = ((mid-lo)*gust + (hi-lo)*surf) * Math.min(1,i/600,(n-i-1)/600)
        }
      }
    }
    play(breeze, .032 + .019 * limit(windMph/9), true)
  }

  function unlock() {
    if (!enabled || !Audio || document.hidden) return
    try {
      if (!ac) ac = new Audio()
      if (ac.state !== 'running') ac.resume().catch(() => {})
      if (active) return
      active = true
      // Prime inside the initiating gesture for mobile Safari.
      play(ac.createBuffer(1, 1, ac.sampleRate), 0)
      breezeTimer = setTimeout(air, 430)
      birds = setTimeout(birdCall, 3200 + random()*5000)
    } catch { active = false }
  }
  function stop() {
    active = false
    clearTimeout(breezeTimer)
    clearTimeout(birds)
    for (const source of voices) source.stop()
    voices.clear()
    rollSource = null
    if (ac?.state === 'running') ac.suspend().catch(() => {})
  }
  function tap() {
    render(.045,.24,out => {
      ring(out,0,590,.037,.6,310)
      rustle(out,0,.018,780,5600,.45)
    })
  }
  function toggle() {
    enabled = !enabled
    try { localStorage.setItem(key, enabled ? 'on' : 'off') } catch {}
    if (enabled) { unlock(); tap() } else stop()
    return enabled
  }

  // iOS may accept the release of the first touch but not its pointerdown.
  function retry() { if (ac && (!active || ac.state !== 'running')) unlock() }
  if (typeof document !== 'undefined') {
    document.addEventListener('pointerup',retry,{passive:true,capture:true})
    document.addEventListener('visibilitychange',() => document.hidden ? stop() : retry())
    globalThis.addEventListener?.('pagehide',stop)
    globalThis.addEventListener?.('pageshow',retry)
  }

  function swing({club, putt, power = 1, delay = .22} = {}) {
    const peak = Math.max(.025, Math.min(delay, .28)) * .88
    const duration = peak + .14
    const volume = putt ? .055 : club === 'Driver' ? .47 : .39
    render(duration, volume * (.3+.7*power), out => {
      // Sweep the bandwidth up at the listener, then narrow it rapidly.
      let mid = 0, low = 0, edge = 0
      for (let i = 0; i < out.length; ++i) {
        const t = i/rate, s = noise()
        const e = t < peak ? (t/peak) ** 2 : ((duration-t)/.14) ** 3
        mid += (.09+.46*e) * (s-mid)
        low += .043*(s-low)
        edge += (.03+.19*e)*(mid-edge)
        out[i] = e*(mid-low + .65*(edge-low))
      }
    }, -.18, Math.max(0,delay-.28))
  }

  function impact({club = '', putt = false, power = 1, lie, quality = 1} = {}) {
    const driver = club === 'Driver', wood = /wood|hybrid/i.test(club)
    const sand = lie === 'Sand', clean = limit(quality), p = Math.sqrt(limit(power))
    const pitch = (.94 + .06*p + .017*noise()) * (.95 + .05*clean)
    render(putt ? .13 : .42, (putt ? .52 : .92) * (.39+.61*p), out => {
      if (putt) {
        rustle(out,0,.018,570,6300,.56)
        ring(out,0,505*pitch,.061,.73,135)
        ring(out,0,1470*pitch,.088,.28)
        ring(out,0,2910*pitch,.032,.15)
        return
      }
      const edge = (sand ? .46 : 1) * (.62+.38*clean)
      rustle(out,0,.034,410,8600,1.92*edge)
      rustle(out,.005,.097,160,2450,.77)
      ring(out,0,146,.108,.91,216)
      ring(out,.001,530*pitch,.066,.62,160)
      const body = driver ? 942 : wood ? 685 : 1240
      ring(out,.001,body*pitch,.084,.48*edge,65)
      const ping = driver ? 3260 : wood ? 2490 : 4020
      const tail = driver ? .295 : wood ? .16 : .097
      ring(out,.002,ping*pitch,tail,.31*edge)
      ring(out,.001,ping*1.061*pitch,tail*.7,.21*edge)
      ring(out,.002,ping*1.43*pitch,tail*.36,.16*edge)
      if (sand) rustle(out,.001,.38,450,6250,.77,.12)
      else if (!driver) rustle(out,.008,lie==='Rough' ? .23 : .14,155,1900,.8,.07)
      // Short, diffuse outdoor reflections. No repeated artificial chime.
      for (const [lag,gain] of [[.047,.135],[.073,.092],[.123,.048]]) {
        let blur = 0
        const shift = index(lag)
        for (let i = shift; i < out.length; i++) {
          blur += .53*(out[i-shift]-blur)
          out[i] += gain*blur
        }
      }
    })
  }

  function bounce({lie, power = 1, second} = {}) {
    const soft = lie === 'Sand' || lie === 'Rough'
    render(.19,(second ? .29 : .56)*(.42+.58*power),out=>{
      rustle(out,0,soft ? .18 : .085,120,soft ? 3200 : 2200,.96)
      ring(out,0,soft ? 132 : 205,.118,soft ? .39 : .62,154)
      if (!soft) ring(out,.001,538,.052,.33)
    },.08)
  }
  function stopRoll() { rollSource?.stop(); rollSource = null }
  function roll({lie, ms = 800, power = 1, putt} = {}) {
    stopRoll()
    if (ms < 45 || lie === 'Water') return
    const dur = Math.min(ms/1000,5)
    rollSource = render(dur,(putt ? .15 : .115)*(.52+.48*power),out=>{
      rustle(out,0,dur,125,lie==='Green' ? 2050 : 3260,.95,.07)
      for (let t=.008; t<dur; t+=(.008+.014*random())*(1+4*t/dur)) {
        ring(out,t,300+random()*310,.016,(1-t/dur)*(.1+.17*random()),100)
      }
    })
  }
  function water() {
    stopRoll()
    render(.84,.69,out=>{
      rustle(out,0,.27,110,4800,.93,.052)
      rustle(out,.047,.73,340,6900,.42,.22)
      ring(out,0,113,.23,.58,360)
      for (let i=0;i<31;i++) {
        const t=.035+random()*.61, f=410+random()*1390
        ring(out,t,f,.064,.19*(1-t),-.53*f)
      }
    })
  }
  function cup({under = 0, putt} = {}) {
    stopRoll()
    render(.5,.79,out=>{
      // Rim, liner, base, two diminishing rattles.
      for (const [t,a] of [[0,.57],[.066,.92],[.133,.77],[.227,.4],[.289,.25]]) {
        const v = 1+.047*noise()
        rustle(out,t,.036,270,5300,.93*a)
        ring(out,t,355*v,.13,.59*a,118)
        ring(out,t,876*v,.126,.44*a)
        ring(out,t,1385*v,.082,.33*a)
        ring(out,t,3070*v,.068,.21*a)
      }
    })
    if (!active || (under < 0 && putt)) return
    const cheer = under > 0 || !putt, duration = cheer ? 1.95 : 1.12
    // Mix a handful of distinct palm sounds. Never spawn a node per clap.
    if (!claps) claps = Array.from({length: 7}, () => {
      const data = new Float32Array(index(.08))
      rustle(data,0,.059,570,5200,.76,.038)
      rustle(data,.004,.071,180,1050,1.15)
      ring(data,0,660+random()*540,.032,.36,100)
      return data
    })
    // Independent claps on each side with a natural swell after the drop.
    for (const side of [-.67,.67]) render(duration, cheer ? .38 : .21,out=>{
      if (cheer) rustle(out,.02,duration-.04,330,1480,.36,.29)
      for (let i=0;i<(cheer ? 79 : 28);i++) {
        const r=random(), t=index(r*(duration-.09)), a=(.24+random()*.52)*Math.sin(Math.PI*r)
        const sample = claps[i % claps.length]
        for (let k=0;k<sample.length;k++) out[t+k] += a * sample[k]
      }
    },side,.225)
  }
  return {unlock, get enabled(){return enabled}, toggle, swing, impact, bounce, roll, cup, water, tap, stop}
}
