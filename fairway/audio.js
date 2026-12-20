// Render the golf sounds locally. Real audience recordings are separate
// from the impact and cup, so switching the gallery off preserves both.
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

export function createGolfAudio({coast = false, windMph = 4, onReady} = {}) {
  const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
  let enabled = true, ac, active = false, rollSource, birds, breezeTimer, breeze
  let away = false, recovery
  try { enabled = localStorage.getItem(key) !== 'off' } catch {}
  const wanted = () => enabled && !away && !document.hidden
  const running = () => wanted() && ac?.state === 'running'
  const voices = new Set()

  // A single local MP3 contains four isolated recordings separated by
  // silence. Fetch without delaying the course. Decode after a user gesture.
  let recording, pending, decoding = false, audienceOn = false
  const crowdVoices = new Map()
  function setGallery(on) {
    audienceOn = on
    if (on) loadAudience()
    else hush()
  }
  function loadAudience() {
    if (!audienceOn || recording || decoding || !enabled) return
    if (!pending) pending = fetch('./art/gallery.mp3?v=9.4')
      .then(response => response.ok ? response.arrayBuffer() : null)
      .catch(() => null)
    if (!ac) return
    decoding = true
    pending.then(data => data && ac.decodeAudioData(data))
      .then(decoded => { recording = decoded })
      .catch(() => {}) // Sound and gameplay still work on a missing/corrupt clip.
      .finally(() => { pending = null; decoding = false })
  }
  function hush() {
    for (const [source, {gain, when}] of crowdVoices) {
      const now = ac.currentTime
      if (now <= when) { source.stop(now); continue }
      // Fade a continuing cheer when the next player addresses the ball.
      const volume = gain.gain.value
      gain.gain.cancelScheduledValues(now)
      gain.gain.setValueAtTime(volume,now)
      gain.gain.setTargetAtTime(0,now,.028)
      source.stop(now+.135)
    }
    crowdVoices.clear()
  }
  // Each reaction uses a different passage. Let the ball hit the liner
  // before the crowd swells, and let distinct individual claps trail off.
  function applaud({level, duration, delay}) {
    if (!audienceOn || !active || !running() || !recording) return
    hush()
    const excerpt = (at, length, gain, span, wait, attack) => {
      const speed = .975+.05*random()
      const offset = at+.06+random()*Math.max(0,length-span*speed-.18)
      play(recording,gain,false,noise()*.16,wait,{offset,span,speed,attack})
    }
    const polite = level <= 2
    const gain = [0,.21,.35,.53,.67,.76][level]
    if (polite) excerpt(0,4.35,gain,duration,delay,.119)
    else excerpt(4.5,6.25,gain,duration,delay,.165)
    if (level >= 4) {
      const loud = level===5
      excerpt(loud ? 11 : 14.25,loud ? 2.96 : 3.65,loud ? .41 : .225,
        loud ? 2.51 : 1.94,delay+.085,.22)
    }
  }
  function play(buffer, volume, loop = false, pan = 0, delay = 0, cue = null) {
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
      crowdVoices.delete(source)
      if (rollSource === source) rollSource = null
      source.disconnect()
      gain.disconnect()
      stereo?.disconnect()
    }
    voices.add(source)
    const when = ac.currentTime + delay
    if (cue) {
      const {offset,span,speed,attack} = cue
      source.playbackRate.value = speed
      const level = gain.gain.value
      gain.gain.setValueAtTime(0,when)
      gain.gain.linearRampToValueAtTime(level,when+attack)
      gain.gain.linearRampToValueAtTime(level*.86,when+span*.53)
      gain.gain.linearRampToValueAtTime(level*.22,when+span*.86)
      gain.gain.exponentialRampToValueAtTime(.0001,when+span)
      crowdVoices.set(source,{gain,when})
      source.start(when,offset,span*speed)
    } else source.start(when)
    return source
  }

  function render(seconds, volume, make, pan, delay) {
    if (!active || !running()) return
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
    if (!active || !running()) return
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
    if (!active || !running()) return
    if (!breeze) {
      // Reuse one quiet, smoothly looped stereo bed. Surf only on the coast.
      const sr = 12000, n = sr * 11, overlap = 600
      breeze = ac.createBuffer(2, n, sr)
      for (let channel = 0; channel < 2; ++channel) {
        const data = breeze.getChannelData(channel)
        let lo = 0, mid = 0, hi = 0, gust = 0, surf = 0
        for (let i = 0; i < n + overlap; i++) {
          if (i % 128 === 0) {
            const p = tau * i/n
            gust = .65 + .19*Math.sin(3*p + channel*.5) + .15*Math.sin(7*p)
            surf = coast ? .65 * (.5+.5*Math.sin(2*p)) ** 3 : 0
          }
          const s = noise()
          lo += .046 * (s-lo)
          mid += .26 * (s-mid)
          hi += .67 * (s-hi)
          const sample = (mid-lo)*gust + (hi-lo)*surf
          if (i < n) data[i] = sample
          else {
            // Continue the filter across the loop point and crossfade the
            // extra tail into the head, keeping the wind audible throughout.
            const t = (i-n) * Math.PI / (2*(overlap-1))
            data[i-n] = sample*Math.cos(t) + data[i-n]*Math.sin(t)
          }
        }
      }
    }
    play(breeze, .032 + .019 * limit(windMph/9), true)
  }

  // The speaker is a saved preference. A phone call, a locked screen or
  // a browser gesture requirement can suspend playback independently.
  function silence() {
    active = false
    clearTimeout(recovery)
    clearTimeout(breezeTimer)
    clearTimeout(birds)
    for (const source of voices) {
      try { source.stop() } catch {} // Context may have closed.
    }
    voices.clear()
    crowdVoices.clear()
    rollSource = null
  }
  function activate() {
    if (active || !running()) return
    clearTimeout(recovery)
    active = true
    loadAudience()
    breezeTimer = setTimeout(air, 180)
    birds = setTimeout(birdCall, 3200 + random()*5000)
    onReady?.()
  }
  function changed() {
    if (running()) return activate()
    if (!active) return
    // Drop old transients instead of playing several impacts on resume.
    silence()
    if (wanted()) recovery = setTimeout(unlock, 180)
  }
  function unlock() {
    if (!Audio || !wanted()) return
    try {
      if (!ac || ac.state === 'closed') {
        if (ac) { ac.onstatechange = null; silence() }
        ac = new Audio()
        ac.onstatechange = changed
      }
      if (running()) return activate()
      if (active) silence()
      // A pending resume outside a gesture must not block a fresh request
      // from touchend. Only start timers when playback is actually running.
      ac.resume().then(activate, () => {})
      if (running()) activate()
    } catch {} // A later gesture may be allowed to initialize audio.
  }
  function stop() {
    const pausedByPage = !wanted()
    silence()
    // A rapid hide/show can finish suspending after the page is visible.
    if (ac?.state === 'running') ac.suspend().then(() => {
      if (pausedByPage) retry()
    }, () => {})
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

  function retry() { if (ac && (!active || !running())) unlock() }
  function gesture(event) {
    if (!wanted() || (active && running()) || event.target?.closest?.('button')?.id === 'sound') return
    // A first pointerdown may have been too early to even create a context.
    unlock()
    if (event.type === 'touchend' && ac?.state === 'suspended') {
      // Prime Safari on release. Never enqueue actual effects while blocked.
      try { play(ac.createBuffer(1, 1, ac.sampleRate), 0) } catch {}
    }
  }
  if (typeof document !== 'undefined') {
    for (const event of ['pointerup','touchend','click','keydown']) {
      document.addEventListener(event,gesture,{passive:true,capture:true})
    }
    document.addEventListener('visibilitychange',() => document.hidden ? stop() : retry())
    globalThis.addEventListener?.('pagehide',() => { away = true; stop() })
    globalThis.addEventListener?.('pageshow',() => { away = false; retry() })
    globalThis.addEventListener?.('focus',retry)
  }

  function swing({club, putt, power = 1, delay = .22} = {}) {
    const p = limit(power), driver = club === 'Driver'
    const speed = (driver ? 1 : /wood|hybrid/i.test(club) ? .88 : .73) * (.35+.65*p)
    const contact = Math.max(.014, Math.min(delay, .29))
    const peak = contact*.93, tail = putt ? .07 : .153
    render(peak+tail, putt ? .042 : .51*speed, out => {
      // The head accelerates through the arc, then the wake falls in pitch
      // just after contact. Keep the low flutter of the shaft underneath.
      let mid = 0, low = 0, air = 0, wake = 0, gust = 0
      for (let i=0; i<out.length; ++i) {
        const t = i/rate, s = noise(), phase = t-peak
        const x = phase < 0 ? t/peak : 1-phase/tail
        const envelope = x*x*(phase < 0 ? x : 1)
        const edge = speed * envelope * (phase < 0 ? 1 : 1-.4*phase/tail)
        low += .027*(s-low)
        mid += (.067+.21*edge)*(s-mid)
        air += (.11+.62*edge)*(s-air)
        wake += (.036+.08*edge)*(mid-wake)
        gust += .009*(noise()-gust)
        out[i] = envelope*(1+.9*gust)*(mid-low + .52*(air-mid) + 1.5*(wake-low))
      }
    }, -.13, Math.max(0,delay-contact))
  }

  function impact({club = '', putt = false, power = 1, lie, quality = 1} = {}) {
    const driver = club === 'Driver', wood = /wood|hybrid/i.test(club)
    const sand = lie === 'Sand', rough = lie === 'Rough'
    const short = /chip|pitch|wedge/i.test(club)
    const p = Math.sqrt(limit(power)), clean = limit(quality)
    const pitch = (.94+.06*p+.021*noise())*(.947+.053*clean)
    const volume = putt ? .49 : driver ? .95 : short ? .71 : .89
    render(putt ? .15 : .38, volume*(.3+.7*p), out => {
      if (putt) {
        // A soft, heavy insert and a brief click at the leading edge.
        rustle(out,0,.014,430,7900,1.04)
        rustle(out,.001,.045,170,1840,.7)
        ring(out,0,362*pitch,.05,.71,88)
        ring(out,.0004,816*pitch,.039,.42,59)
        ring(out,.0003,1640*pitch,.056,.21)
        ring(out,.0006,3110*pitch,.024,.14)
        return
      }
      const bite = (sand ? .26 : rough ? .79 : 1)*(.55+.45*clean)
      // Ball compression, face snap, then vibration of the hollow shell.
      rustle(out,0,.013,560,9200,2.35*bite)
      rustle(out,.002,.056,160,3750,1.14*bite)
      ring(out,0,164*pitch,.089,.95,182)
      ring(out,.0006,413*pitch,.052,.73,127)
      ring(out,.0008,(driver ? 829 : wood ? 945 : 1190)*pitch,.056,.56*bite,37)
      const face = (driver ? 3380 : wood ? 2650 : 3930)*pitch
      const tail = driver ? .218 : wood ? .131 : .071
      for (const [ratio,decay,level] of [[.53,.43,.17],[.88,.67,.19],[1,1,.22],[1.037,.85,.17],[1.41,.44,.15],[1.72,.21,.1]]) {
        ring(out,.0003+.001*random(),face*ratio*(1+.007*noise()),tail*decay,bite*level)
      }
      if (sand) {
        rustle(out,0,.184,115,1760,1.43,.047)
        rustle(out,.016,.35,770,6200,.72,.135)
        for(let j=0;j<54;j++) {
          const t = random()
          rustle(out,.04+t*.28,.005,1100,8200,(1-t)*.28)
        }
      } else if (!driver) {
        rustle(out,.007,rough ? .23 : .134,119,2230,.94,.06)
        rustle(out,.015,rough ? .154 : .063,730,6500,rough ? .59 : .32)
      }
      // Short outdoor reflections have a tighter decay over open water.
      for (const [lag,gain] of [[.014,.135],[.033,.089],[.047,.079],[.081,.064],[.137,.036]]) {
        let blur = 0
        const shift = index(lag*(1+.12*noise())), strength = gain*(coast ? .68 : 1)
        for (let i=shift; i<out.length; i++) {
          blur += .51*(out[i-shift]-blur)
          out[i] += strength*blur
        }
      }
    })
  }

  function bounce({lie, power = 1, second} = {}) {
    const sand = lie === 'Sand', rough = lie === 'Rough'
    const soft = sand || rough, pitch = (soft ? 146 : lie === 'Green' ? 224 : 185)*(1+.067*noise())
    render(.22,(second ? .27 : .58)*(.4+.6*limit(power)),out=>{
      rustle(out,0,.074,96,soft ? 1390 : 2600,1.36)
      ring(out,0,pitch,.082,soft ? .43 : .69,106)
      ring(out,.0007,pitch*1.94,.047,soft ? .15 : .38,37)
      if (soft) rustle(out,.003,sand ? .209 : .143,450,sand ? 6200 : 4170,sand ? .6 : .33,.12)
      else rustle(out,.002,.021,740,4900,.57)
    },.08)
  }
  function stopRoll() { rollSource?.stop(); rollSource = null }
  function roll({lie, ms = 800, power = 1, putt} = {}) {
    stopRoll()
    if (ms < 45 || lie === 'Water') return
    const dur = Math.min(ms/1000,5), green = lie === 'Green'
    rollSource = render(dur,(putt ? .15 : .103)*(.49+.51*limit(power)),out=>{
      // Let friction soften and decelerate continuously. Irregular blades
      // catch the rolling cover, especially on the longer fairway cut.
      let lo = 0, hi = 0, grain = 0
      for (let i=0;i<out.length;i++) {
        const v = 1-i/out.length, s = noise()
        lo += .046*(s-lo)
        hi += (.135+(green ? .31 : .52)*v)*(s-hi)
        grain += .006*(noise()-grain)
        out[i] = (hi-lo)*v*(.68+grain*2.6)*Math.min(1,i/240)
      }
      for (let t=.008;t<dur;t+=(.004+.024*random())*(1+3*t/dur)) {
        rustle(out,t,.006+random()*.012,140,2560,(1-t/dur)*(green ? .32 : .6))
      }
    })
  }
  function water() {
    stopRoll()
    render(.86,.66,out=>{
      // Entry slap, the water closing over the ball, then scattered drops.
      rustle(out,0,.088,350,6900,1.26,.028)
      rustle(out,.004,.264,105,2160,1.06,.14)
      rustle(out,.059,.77,440,6200,.47,.18)
      ring(out,0,136,.14,.66,201)
      ring(out,.043,317,.104,.38,-106)
      for (let i=0;i<64;i++) {
        const u = random(), t = .055+u*.62, hz = 560+random()*2460
        const gain = (1-u)*(.11+random()*.2)
        rustle(out,t,.022,490,7880,gain)
        ring(out,t,hz,.023+random()*.017,gain*.5,-.19*hz)
      }
    })
  }
  function cup() {
    stopRoll()
    render(.45,.76,out=>{
      // A light lip, a hollow strike lower in the liner, then shorter,
      // more closely spaced rebounds as the ball comes to rest.
      const drop = .094+noise()*.017, pitch = 1+.023*noise()
      rustle(out,0,.044,250,4920,.74)
      ring(out,.002,713*pitch,.052,.36,84)
      ring(out,0,1767*pitch,.043,.21)
      rustle(out,.008,.135,177,1770,.38,.36)
      let t = drop, gap = .069+.008*noise()
      for (const strength of [1,.57,.35,.18,.086]) {
        const wall = random()
        rustle(out,t,.023,394,6980,1.49*strength)
        rustle(out,t+.002,.062,126,1710,.89*strength)
        ring(out,t,289*pitch,.104,strength*(.94-.34*wall),84)
        ring(out,t+.001,541*pitch,.083,.48*strength,39)
        ring(out,t+.0006,968*pitch,.067,strength*(.24+.24*wall),16)
        ring(out,t+.001,2050*pitch,.048,.18*strength)
        ring(out,t+.0017,3123*pitch,.037,.12*strength)
        t += gap
        gap *= .64+noise()*.12
      }
    })
  }
  return {unlock, get enabled(){return enabled}, get waiting(){return enabled && !!Audio && !running()},
    toggle, swing, impact, bounce, roll, stopRoll, cup, water, tap, stop, setGallery, applaud, hush}
}
