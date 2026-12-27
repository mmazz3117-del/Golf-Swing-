import {renderWeatherBed,renderThunder} from './weather-sound.js?v=12.1.25'
import {renderFlyover} from './flyover-music.js?v=11.10.4'
// The golf and gallery recordings have independent playback. Render the
// contact effects locally as a fallback if the clips haven't loaded yet.
const rate = 24000, tau = Math.PI * 2, random = Math.random
const noise = () => 2 * random() - 1
const limit = x => Math.min(1, Math.max(0, x))
const index = s => Math.round(rate * s)
const key = 'fairway.sound'

// Decaying, pitch-shifting modes for water and interface cues.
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

export function createGolfAudio({slug, hole, coast = false, windMph = 4, onReady, session, quiet=false, weather="clear"} = {}) {
  const island = slug === 'sawgrass' && hole === 16
  const cliffs = slug === 'pebble' && hole === 7
  const grove = slug === 'triggs' && hole === 5
  const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
  let enabled = true, ac, active = false, rollSource, birds, breezeTimer, breeze
  let weatherSource,weatherMode=weather,airSource,thunderSource
  const weatherBuffers=new Map()
  let startedThisSession=false
  try {startedThisSession=sessionStorage.getItem('links.audio.started.v1')==='1'}catch{}
  let flyWanted=false,flySource,flyBuffer
  let away = false, recovery, clockCheck
  try { enabled = localStorage.getItem(key) !== 'off' } catch {}
  const wanted = () => enabled && !away && !document.hidden
  const running = () => wanted() && ac?.state === 'running'
  const voices = new Map()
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
  function sampleStart(slot) {
    // Some decoders include the encoder's leading 1105 samples at 44.1 kHz.
    return .4 * slot + (hits.duration > 3.226 ? .025 : 0)
  }
  function sample(slot, volume, speed, pan = 0, delay = 0) {
    if (!hits || !active || !running()) return false
    const trim = Math.max(0,-delay*speed)
    play(hits,volume,false,pan,Math.max(0,delay),{slot,offset:sampleStart(slot)+trim,speed,trim})
    return true
  }

  // A single local MP3 contains four isolated recordings separated by
  // silence. Fetch without delaying the course. Decode after a user gesture.
  let recording, pending, waitingCheer, decoding = false, audienceOn = false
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
      .then(decoded => {
        recording = decoded
        // A very quick first hole can beat the initial Safari decode.
        // Join only the current celebration, keeping its original end time.
        const cue = waitingCheer
        waitingCheer = null
        if (!cue || !recording) return
        const wait = cue.when - ac.currentTime
        if (wait > -.28) applaud({...cue, delay: Math.max(0,wait), duration: cue.duration+Math.min(0,wait)})
      })
      .catch(() => {}) // Sound and gameplay still work on a missing/corrupt clip.
      .finally(() => { pending = null; decoding = false })
  }
  function hush() {
    waitingCheer = null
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
  function applaud(cue) {
    if (!audienceOn || !active || !running()) return
    hush()
    const {level, duration, delay, celebration} = cue
    if (!recording) {
      if (celebration && decoding) waitingCheer = {...cue, when: ac.currentTime+delay}
      return
    }
    const excerpt = (at, length, gain, span, wait, attack) => {
      const speed = .975+.05*random()
      const offset = at+.06+random()*Math.max(0,length-span*speed-.18)
      play(recording,gain,false,noise()*.16,wait,{offset,span,speed,attack})
    }
    // One live reaction replaces the regular ovation. The first passage
    // leads with voices. The handclaps enter slightly later and ring out
    // on their own, with time for the full whistle on an ace.
    const ace = celebration === 'ace'
    if (ace || celebration === 'eagle') {
      excerpt(11,ace ? 2.61 : 1.58,ace ? .82 : .58,duration-.095,delay,.085)
      excerpt(ace ? 15.17 : 14.25,ace ? 2.67 : 1.96,ace ? .51 : .4,duration-.065,delay+.065,.145)
      return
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
    voices.set(source,gain)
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
    } else {
      if (loop && gain.gain.setValueAtTime) {
        // Fade the air back in after a device interruption.
        const level = gain.gain.value
        gain.gain.setValueAtTime(0,when)
        gain.gain.linearRampToValueAtTime(level,when+.52)
      }
      source.start(when)
    }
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
    if (!active || !running() || weatherMode!=="clear") return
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
        let lo = 0, mid = 0, hi = 0, gust = 0, surf = 0, wash = 0, flutter = 0
        for (let i = 0; i < n + overlap; i++) {
          if (i % 128 === 0) {
            const p = tau * i/n
            gust = .65 + .19*Math.sin(3*p + channel*.5) + .15*Math.sin(7*p)
            surf = coast ? .65 * (.5+.5*Math.sin(2*p)) ** 3 : 0
            // One loop, with different shore and canopy textures. Stagger
            // the channels slightly so the movement stays in the distance.
            const phase = p + channel*.092
            if (cliffs) {
              // Swells build in the low mids before the foam breaks.
              wash = .38 + .7*(.5+.5*Math.sin(2*phase+.48))**2
              surf = .14 + .59*(.5+.5*Math.sin(2*phase+.13*Math.cos(phase)))**4
            } else if (island) {
              flutter = .17*(.5+.5*Math.sin(5*phase+.64*Math.sin(11*p)))**3
            } else if (grove) {
              flutter = .28*gust*(.68+.32*Math.cos(31*phase))*(.5+.5*Math.sin(4*phase))
            }
          }
          const s = noise()
          lo += .046 * (s-lo)
          mid += .26 * (s-mid)
          hi += .67 * (s-hi)
          const sample = (mid-lo)*gust + (hi-lo)*surf + lo*wash + (hi-mid)*flutter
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
    airSource=play(breeze, .032 + .019 * limit(windMph/9), true)
  }

  function weatherAir(){
    if(!active||!running()||quiet)return
    if(weatherMode==='clear'){
      air()
      birds=setTimeout(birdCall,1100+random()*2100)
      return
    }
    let buffer=weatherBuffers.get(weatherMode)
    if(!buffer){
      const sr=12000
      buffer=ac.createBuffer(2,sr*11,sr)
      for(let channel=0;channel<2;channel++)renderWeatherBed(buffer.getChannelData(channel),sr,weatherMode,channel)
      weatherBuffers.set(weatherMode,buffer)
    }
    weatherSource=play(buffer,weatherMode==='rain'?.14:.12,true)
  }
  function thunder(pan=0){
    if(weatherMode!=='rain'||!active||!running())return
    thunderSource=render(6.3,.40,out=>renderThunder(out,rate),pan)
  }
  function setWeather(mode){
    if(mode===weatherMode)return
    weatherMode=mode
    clearTimeout(breezeTimer);clearTimeout(birds)
    for(const source of [airSource,weatherSource,thunderSource]){
      if(!source)continue
      const gain=voices.get(source)?.gain,now=ac?.currentTime??0
      if(gain&&running()){
        gain.cancelScheduledValues(now);gain.setTargetAtTime(0,now,.04)
        try{source.stop(now+.20)}catch{}
      }else try{source.stop()}catch{}
    }
    airSource=weatherSource=thunderSource=null
    weatherAir()
  }
  // The speaker is a saved preference. A phone call, a locked screen or
  // a browser gesture requirement can suspend playback independently.
  function silence() {
    active = false
    clearTimeout(clockCheck)
    clearTimeout(recovery)
    clearTimeout(breezeTimer)
    clearTimeout(birds)
    for (const source of voices.keys()) {
      try { source.stop() } catch {} // Context may have closed.
    }
    voices.clear()
    waitingCheer = null
    crowdVoices.clear()
    rollSource = null
    flySource=null;airSource=weatherSource=thunderSource=null
  }
  function activate() {
    if (active || !running()) return
    clearTimeout(recovery)
    active = true
    startedThisSession=true
    try {sessionStorage.setItem('links.audio.started.v1','1')}catch{}
    loadHits()
    loadAudience()
    if(!quiet)breezeTimer=setTimeout(weatherAir,80)
    if(flyWanted)startFlyover()
    onReady?.()
  }
  function changed() {
    if (running()) return activate()
    if (!active) return
    // Drop old transients instead of playing several impacts on resume.
    silence()
    if (wanted()) recovery = setTimeout(retry, 180)
  }
  function unlock() {
    if (!Audio || !wanted()) return
    try {
      if(session){
        const shared=session.openAudio()
        if(shared&&shared!==ac){
          if(ac){ac.removeEventListener('statechange',changed);silence()}
          ac=shared;ac.addEventListener('statechange',changed)
        }
      }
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
    if (ac?.state === 'running' && (!session || !enabled)) ac.suspend().then(() => {
      if (pausedByPage) retry()
    }, () => {})
  }
  function startFlyover(){
    flyWanted=true
    if(!running()||!active||flySource)return
    if(!flyBuffer){
      flyBuffer=ac.createBuffer(1,index(11),rate)
      renderFlyover(flyBuffer.getChannelData(0),rate)
    }
    flySource=play(flyBuffer,.34)
  }
  function stopFlyover(){
    flyWanted=false
    const source=flySource;flySource=null
    if(!source)return
    const volume=voices.get(source)?.gain,at=ac.currentTime
    if(volume){
      volume.cancelScheduledValues(at)
      volume.setValueAtTime(volume.value,at)
      volume.linearRampToValueAtTime(0,at+.16)
    }
    try{source.stop(at+.17)}catch{}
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

  // After unlocking a phone the context can report "running" while its
  // playback clock is still frozen. Check once per return to the page,
  // never on the render loop. Only resume an already opened context.
  function retry() {
    if (!ac || !wanted()) return
    if (!active || !running()) unlock()
    const context = ac, before = context.currentTime
    clearTimeout(clockCheck)
    clockCheck = setTimeout(() => {
      if (context !== ac || !wanted() || context.currentTime !== before) return
      if (context.state !== 'interrupted' && context.state !== 'running') return
      silence()
      // A single suspend/resume cycle clears a stuck output route. Never
      // replay any strikes or crowd reactions from before the interruption.
      clockCheck = setTimeout(() => {
        // If even that context cannot advance, let the next user gesture
        // open a fresh one. Don't keep opening contexts in the background.
        if (context !== ac || !running() || context.currentTime !== before) return
        silence()
        context.onstatechange = null
        ac = null
        if(session)context.removeEventListener('statechange',changed)
        else context.close?.().catch(() => {})
      }, 1250)
      context.suspend().then(() => {
        if (context === ac && wanted()) unlock()
      }, () => {})
    }, 650)
  }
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
    globalThis.addEventListener?.('pagehide',() => {
      away = true; stop()
      if(session){ac?.removeEventListener('statechange',changed);ac=null}
    })
    globalThis.addEventListener?.('pageshow',e => { away = false; if(session&&e.persisted)unlock();else retry() })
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

  // Short, filtered early reflections of the actual strike. The pond gives
  // one bright return, the trees scatter the crack, the bluff is more open.
  // Fold them into the existing contact buffer so there is no second voice
  // to get out of sync with the shot or to survive a lock and unlock.
  const reflections = island ? [[.018,.51,.65],[.044,.25,.39]] :
    grove ? [[.051,.32,.45],[.073,.35,.34],[.097,.25,.24],[.126,.18,.18]] :
    cliffs ? [[.107,.29,.35],[.137,.22,.24]] : null
  function carrySound(out,slot,pitch,gain) {
    if (!reflections || !hits?.getChannelData) return
    const source = hits.getChannelData(0), start = sampleStart(slot)*hits.sampleRate
    const stride = pitch*hits.sampleRate/rate, n = index(.079)
    for (const [delay,level,cutoff] of reflections) {
      const offset = index(delay)
      let low = 0
      for (let i=0;i<n;i++) {
        const j = start+i*stride, k = Math.floor(j)
        const s = source[k]+(source[k+1]-source[k])*(j-k)
        low += cutoff*(s-low)
        out[offset+i] += low*level*gain*(1-i/n)**2
      }
    }
  }

  function impact({club = '', putt = false, power = 1, lie, quality = 1} = {}) {
    const driver = club === 'Driver', wood = /wood|hybrid/i.test(club)
    const sand = lie === 'Sand', rough = lie === 'Rough'
    const short = /chip|pitch|wedge/i.test(club)
    const p = Math.sqrt(limit(power)), clean = limit(quality)
    const pitch = (.94+.06*p+.021*noise())*(.947+.053*clean)
    const volume = putt ? .49 : driver ? .95 : short ? .71 : .89
    const gain = volume*(.3+.7*p)
    const slot = driver ? 0 : wood ? 1 : short ? 3 : 2
    const recorded = !putt && !sand && sample(slot,
      gain*(rough ? .74 : 1)*(.76+.24*clean), pitch)
    render(putt ? .15 : .38, gain*(recorded ? rough ? .34 : .115 : 1), out => {
      if (putt) {
        // A soft, heavy insert and a brief click at the leading edge.
        rustle(out,0,.014,430,7900,1.04)
        rustle(out,.001,.045,170,1840,.7)
        contact(out,0,402*pitch,.006,.51,.0015)
        contact(out,.0004,863*pitch,.004,.36,.0008)
        contact(out,.0003,1640*pitch,.003,.21,.0007)
        contact(out,.0006,3110*pitch,.002,.12,.0004)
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
      if (recorded) carrySound(out,slot,pitch,clean*(rough ? .21 : 1))
    })
  }

  function bounce({lie, power = 1, second, energy} = {}) {
    if (lie === 'Water' || lie === 'Out') return
    const sand = lie === 'Sand', rough = lie === 'Rough', green = lie === 'Green'
    const hit = limit(energy ?? ((second ? .22 : 1)*(.23+.77*limit(power))))
    if (!hit) return
    const firm = green ? 1 : rough || sand ? .25 : .66
    const pitch = (143+67*firm)*(1+.105*noise())
    const duration = (sand ? .19 : rough ? .155 : green ? .069 : .107)*(.91+.18*random())
    const gain = (.31+.13*firm)*hit**.73
    // On the softer second skip let the grass dominate the recorded tap.
    const recorded = !sand && sample(green ? 4 : rough ? 6 : 5,
      gain*(second ? .34 : rough ? .51 : .68),(.94+.065*hit+.036*noise())*(second ? 1.085 : 1),.08)
    render(.24,gain*(recorded ? second ? .53 : .27 : 1),out=>{
      // Soil gives a short low thump. Close-cut greens expose the first
      // tap, while blades of long grass brush across the cover for longer.
      contact(out,.0006,pitch,.006,.57,.004)
      contact(out,.001,pitch*2.23,.0032,.28,.002)
      rustle(out,0,.039,88,580+420*firm,1.04,.073)
      rustle(out,.0008,.017,390,1250+1650*firm,.58*firm*hit,.09)
      rustle(out,.002,duration,250,sand ? 5500 : 2100,sand ? .63 : rough ? .44 : .22,.065)
      for (let i=0; i<(green ? 5 : sand ? 28 : 16); ++i) {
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
  function stopRoll() {
    if (!rollSource) return
    // Cup, hazard, skip or a second shot can interrupt a roll mid-sample.
    // Release the previous voice briefly to avoid a click under the cup.
    const gain = voices.get(rollSource)?.gain, now = ac.currentTime
    if (running() && gain?.linearRampToValueAtTime) {
      gain.setValueAtTime(gain.value,now)
      gain.linearRampToValueAtTime(0,now+.013)
      rollSource.stop(now+.014)
    } else rollSource.stop()
    rollSource = null
  }

  // Use the quiet grass after the three recorded touchdowns as the contact
  // texture. Overlap windows of different lengths, never the attack itself.
  // These grains go into one short buffer, so no timers or per-frame audio.
  function grassGrain(out, i, tape, cut, pace) {
    const sr = hits.sampleRate, tail = .041 + random()*.087
    const step = sr/rate*(.8+.57*pace-.11*cut+.087*noise())
    const start = (sampleStart(cut<.2?4:cut<.7?5:6)+tail)*sr, n = index(.026+.023*random())
    // Compensate for the natural decay of each original field recording.
    const level = (3.5+random())*Math.exp((tail-.044)*12)
    for (let j=0; j<n && i+j<out.length; ++j) {
      const t=j/n, taper=4*t*(1-t)
      const cursor=start+j*step, k=Math.floor(cursor)
      const s=tape[k]+(tape[k+1]-tape[k])*(cursor-k)
      out[i+j] += s*taper*taper*level
    }
  }
  function roll({lie, ms = 800, power = 1, putt, path, from = 0, surface, sample} = {}) {
    stopRoll()
    if (!active || !running() || lie==='Water' || lie==='Sand' || lie==='Out') return
    // A replay holds the camera after the ball stops. A normal shot may
    // finish early in a hazard. Do not stretch the sound into either hold.
    const stop = path?.sandAt ?? path?.penaltyAt ?? 1
    const span = sample ? ms-sample(1).after : path ? Math.min(ms,(stop-from)*path.ms) : ms
    if (!(span >= 45)) return
    const duration = Math.min(span*.001,8)
    const tape = hits?.getChannelData?.(0)
    const volume = (putt ? .137 : .059)*(.77+.23*limit(power))
    rollSource = render(duration,volume,out=>{
      let pace=0,cut=0,nextGrain=0,space=0,pressure=0
      let low=0,mid=0,body=0,brush=0,tuft=0,bed=0
      for (let i=0;i<out.length;i++) {
        // Read the simulated speed and grass beneath the moving ball
        // every 10 ms. Blend the timbre when it crosses the fringe.
        if (i%240===0) {
          const msNow=i*1000/rate
          const t=sample ? sample(msNow/ms).t : path ? limit(from+msNow/path.ms) : msNow/span
          const [x,z]=path ? path.at(t) : [0,0]
          const zone=surface && path ? surface(x,z) : lie
          const nap=zone==='Green' ? 0 : zone==='Rough' ? 1 : .42
          cut=i===0 ? nap : cut+.34*(nap-cut)
          let speed
          if (path?.speedAt) speed=path.speedAt(t)
          else if (path) {
            const earlier=Math.max(from,t-.005)
            const [u,v]=path.at(earlier)
            speed=t>earlier ? Math.hypot(u-x,v-z)*1000/(path.ms*(t-earlier)) :
              2*Math.hypot(path.end[0]-x,path.end[1]-z)/duration
          } else speed=(1-t)*(.5+7*limit(power))
          pace=Math.sqrt(limit(speed/(putt?9:28)))
        }
        if (tape && i>=nextGrain) {
          grassGrain(out,i,tape,cut,pace)
          nextGrain=i+index((.009+random()*.008)*(1.25-.35*pace))
        }
        // Irregular groups of blades deform and release over distance.
        // As the ball slows the contacts spread out and lose their top end.
        space-=.000045+.00036*pace*pace
        if (space<=0) {
          space=.002+random()*(.012+.018*cut)
          pressure=noise()*(.68+.47*cut)
        }
        pressure*=.94
        tuft+=.002*(noise()-tuft)
        const s=pressure+noise()*(.26+.18*cut)
        low+=.063*(s-low)
        mid+=(.149+.135*pace)*(s-mid)
        body+=.23*(mid-low-body)
        brush+=(.21+.22*pace)*(s-mid-brush)
        bed+=.068*(out[i]-bed)
        const sound=out[i]-.28*bed + body*(tape ? .56 : 1.19) + brush*(.33+.2*cut)
        const edge=Math.min(1,i/504,(out.length-1-i)/840)
        out[i]=sound*pace*(.61+.39*pace)*edge*edge*(.97+tuft*3)*(1-.25*cut)
      }
    })
  }
  function water() {
    stopRoll()
    render(.86,.66,out=>{
      // Entry slap, the water closing over the ball, then scattered drops.
      rustle(out,0,.055,350,6900,1.19,.028)
      rustle(out,.004,.192,105,2160,1.06,.14)
      rustle(out,.059,.66,440,6200,.37,.18)
      contact(out,0,182,.011,.42,.003)
      // Air bubbles ring briefly as the cavity closes behind the ball.
      for (let j=0; j<6; ++j) {
        const t = .021+j*.014+.01*noise()
        const f = 349+84*j+129*noise()
        ring(out,t,f,.045+.027*random(),.33*(1-j/7),-.28*f)
      }
      for (let i=0;i<64;i++) {
        const u = random(), t = .055+u*.62, hz = 560+random()*2460
        const gain = (1-u)*(.11+random()*.2)
        rustle(out,t,.022,490,7880,gain)
        ring(out,t,hz,.023+random()*.017,gain*.5,-.19*hz)
      }
    })
  }
  function cup({putt = true} = {}) {
    stopRoll()
    render(.45,.76,out=>{
      // A light lip, a hollow strike lower in the liner, then shorter,
      // more closely spaced rebounds as the ball comes to rest.
      const drop = (putt ? .119 : .083)+noise()*.012, pitch = 1+.023*noise()
      rustle(out,0,.044,250,4920,putt ? .46 : .74)
      contact(out,.002,713*pitch,.006,putt ? .21 : .36)
      contact(out,0,1767*pitch,.003,.19)
      rustle(out,.008,.135,177,1770,.38,.36)
      let t = drop, gap = .069+.008*noise()
      for (const strength of [1,.57,.35,.18,.086]) {
        const wall = random()
        rustle(out,t,.023,394,6980,1.49*strength)
        rustle(out,t+.002,.062,126,1710,.89*strength)
        contact(out,t,312*pitch,.014,strength*(.77-.34*wall),.001)
        contact(out,t+.001,557*pitch,.011,.39*strength,.0009)
        contact(out,t+.0006,975*pitch,.009,strength*(.21+.20*wall),.0008)
        contact(out,t+.001,2050*pitch,.005,.18*strength,.0006)
        contact(out,t+.0017,3123*pitch,.004,.12*strength,.0005)
        t += gap
        gap *= .64+noise()*.12
      }
    })
  }
  return {unlock, startFlyover, stopFlyover, get enabled(){return enabled}, get startedThisSession(){return startedThisSession}, get waiting(){return enabled && !!Audio && !running()},
    setWeather, thunder, toggle, swing, impact, bounce, roll, stopRoll, cup, water, tap, stop, setGallery, applaud, hush}
}
