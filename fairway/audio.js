// The golf and gallery recordings have independent playback. Render the
// contact effects locally as a fallback if the clips haven't loaded yet.
const rate = 24000, tau = Math.PI * 2, random = Math.random
const noise = () => 2 * random() - 1
const limit = x => Math.min(1, Math.max(0, x))
const index = s => Math.round(rate * s)
const key = 'fairway.sound'

// Decaying inharmonic modes for the putter, water and cup liner.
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

// A short pressure pulse excites a damped band of frequencies. Each
// collision has a fresh texture, with no sustained note or pitch sweep.
function contact(out, start, hz, decay, strength, pressure = .002) {
  const begin = index(start), impulse = index(pressure)
  const n = Math.min(out.length-begin, impulse+index(decay*6))
  const damp = Math.exp(-1/(rate*decay)), angle = tau*hz/rate
  const a = 2*damp*Math.cos(angle), b = damp*damp
  const gain = strength*Math.sin(angle)
  let last = 0, older = 0
  for (let i=0; i<n; ++i) {
    const push = i===0 ? 1 : i<impulse ? noise()*(1-i/impulse)*.35 : 0
    const next = a*last - b*older + gain*push
    out[begin+i] += next
    older = last; last = next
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
  // The golf sprite contains four strikes, three turf textures and a swish,
  // each trimmed to its transient on a 400 ms grid. Fetch independently of
  // the gallery and never wait on the network at the moment of contact.
  let hits, hitData, decodingHits = false
  function loadHits() {
    if (!enabled || !Audio || hits || decodingHits || !globalThis.fetch) return
    hitData ??= fetch('./art/links.mp3?v=9.6')
      .then(r => r.ok ? r.arrayBuffer() : null).catch(() => null)
    if (!ac?.decodeAudioData) return
    decodingHits = true
    hitData.then(data => data && ac.decodeAudioData(data))
      .then(buffer => { if (buffer?.duration >= 3.17) hits = buffer })
      .catch(() => {}).finally(() => { decodingHits = false; hitData = null })
  }
  loadHits()
  function sample(slot, volume, speed, pan = 0, delay = 0) {
    if (!hits || !active || !running()) return false
    // Some decoders include the encoder's leading 1105 samples at 44.1 kHz.
    const padding = hits.duration > 3.226 ? .025 : 0
    const trim = Math.max(0,-delay*speed)
    play(hits,volume,false,pan,Math.max(0,delay),{slot,offset:.4*slot+padding+trim,speed,trim})
    return true
  }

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
    if (cue?.slot != null) {
      source.playbackRate.value = cue.speed
      source.start(when,cue.offset,.379-cue.trim)
    } else if (cue) {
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
    loadHits()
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
    // Align the peak just before impact, even on a late downswing frame.
    const rateScale = .87+.17*speed+.04*noise()
    const recorded = !putt && sample(7,.227*speed,rateScale,-.085,delay-.213/rateScale)
    render(peak+tail, putt ? .042 : (recorded ? .095 : .29)*speed, out => {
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
    const gain = volume*(.3+.7*p)
    const recorded = !putt && !sand && sample(driver ? 0 : wood ? 1 : short ? 3 : 2,
      gain*(rough ? .74 : 1)*(.76+.24*clean), pitch)
    render(putt ? .15 : .38, gain*(recorded ? rough ? .34 : .115 : 1), out => {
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
      // A crisp face crack over the quieter body of the head. A wood
      // flexes for a few milliseconds longer than an iron or wedge.
      const shell = driver ? 1 : wood ? .74 : .43
      const core = (driver ? 510 : wood ? 610 : 730)*pitch
      rustle(out,0,.0065,720,8200,1.46*bite,.048)
      rustle(out,.0006,.018,290,3540,.91*bite,.068)
      rustle(out,.002,.071,128,970,.63)
      contact(out,.0003,247*pitch,.0045,.38)
      contact(out,.0005,core,.004,.38)
      contact(out,.0002,core*2.12,.0028,.34*bite)
      for (const hz of [1690,2050,2360,2750,3140,3520,4080,4550]) {
        contact(out,.0003+.001*random(),hz*pitch*(1+.042*noise()),
          (.003+random()*.006)*shell,.12*bite,.001)
      }
      if (driver || wood) {
        // Brief upper partials in the metal face. Retain the crack on
        // phone speakers even when the bass of the strike falls away.
        contact(out,.00015,3840*pitch,.008*shell,.17*bite,.0012)
        contact(out,.00035,5160*pitch,.006*shell,.12*bite,.001)
        contact(out,.00012,6050*pitch,.009*shell,.16*bite,.0012)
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
      // Scatter only the initial crack back from the gallery and trees,
      // rolling off the top end with distance. Avoid repeating echoes.
      const dry = out.slice(0,index(.032))
      for (let t=.012; t<.27; t+=.003+.011*random()) {
        const shift = index(t), strength = (.054+.047*random())*Math.exp(-t/.078)*(coast ? .68 : 1)
        const cutoff = .62/(1+9*t)
        let blur = 0
        for (let i=0; i<dry.length; ++i) {
          blur += cutoff*(dry[i]-blur)
          out[shift+i] += strength*blur
        }
      }
    })
  }

  function bounce({lie, power = 1, second, energy} = {}) {
    if (lie === 'Water') return
    const sand = lie === 'Sand', rough = lie === 'Rough', green = lie === 'Green'
    const hit = limit(energy ?? ((second ? .22 : 1)*(.23+.77*limit(power))))
    if (!hit) return
    const firm = green ? 1 : rough || sand ? .25 : .66
    const pitch = (143+67*firm)*(1+.105*noise())
    const duration = (sand ? .19 : rough ? .155 : green ? .069 : .107)*(.91+.18*random())
    const gain = (.31+.13*firm)*hit**.73
    const recorded = !sand && sample(green ? 4 : rough ? 6 : 5,
      gain*(rough ? .51 : .68),(.94+.065*hit+.036*noise())*(second ? 1.085 : 1),.08)
    render(.24,gain*(recorded ? .27 : 1),out=>{
      // Soil gives a short low thump. Close-cut greens expose the first
      // tap, while blades of long grass brush across the cover for longer.
      contact(out,.0006,pitch,.006,.57,.004)
      contact(out,.001,pitch*2.23,.0032,.28,.002)
      rustle(out,0,.039,88,580+420*firm,1.04,.073)
      rustle(out,.0008,.017,390,1250+1650*firm,.58*firm*hit,.09)
      rustle(out,.002,duration,250,sand ? 5500 : 2100,sand ? .63 : rough ? .44 : .22,.065)
      for (let i=0; i<(green ? 5 : 16); ++i) {
        const t = random()
        rustle(out,.003+duration*t*.8,.004+random()*.011,480,1900+random()*2100,
          (.17+.13*random())*(1-t),.12)
      }
      if (!sand) {
        // The layer of grass and soil absorbs the bright plastic click.
        let lo = 0, body = 0
        const alpha = .29+.16*firm
        for (let i=0; i<out.length; ++i) {
          lo += alpha*(out[i]-lo)
          body += alpha*(lo-body)
          out[i] = body
        }
      }
    },.08)
  }
  function stopRoll() { rollSource?.stop(); rollSource = null }
  function roll({lie, ms = 800, power = 1, putt} = {}) {
    stopRoll()
    if (ms < 45 || lie === 'Water') return
    const dur = Math.min(ms/1000,5), green = lie === 'Green'
    rollSource = render(dur,(putt ? .15 : .031)*(.49+.51*limit(power)),out=>{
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
      if (!putt) {
        // Muffle the distant rolling texture under the last contact.
        let bed = 0
        for (let i=0; i<out.length; ++i) {
          bed += (.29-.14*i/out.length)*(out[i]-bed)
          out[i] = bed
        }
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
