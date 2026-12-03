// 用 ffmpeg 合成环境音效（无版权素材，纯程序生成）
// 每种音效 = 不同滤波器组合
const { execFileSync } = require('child_process')
const fs = require('fs')

const FF = './ffmpeg'

function run(args) {
  execFileSync(FF, args, { stdio: ['pipe', 'pipe', 'pipe'] })
}

// 生成音效到 build/sfx/<name>.wav
function make(name, seconds, filter) {
  const out = `build/sfx/${name}.wav`
  fs.mkdirSync('build/sfx', { recursive: true })
  run([
    '-y', '-f', 'lavfi', '-i', `anoisesrc=d=${seconds}:c=pink:a=0.5:r=44100`,
    '-af', filter,
    '-ar', '44100', '-ac', '1', out,
  ])
  return out
}

// 各种音效
const SFX = {
  // 铁卷门：低频隆隆 + 金属高频
  roller_shutter: () =>
    make('roller_shutter', 4, 'lowpass=f=180,volume=1.2,'
      + 'tremolo=f=12:d=0.7,afade=t=in:st=0:d=0.3,afade=t=out:st=2.8:d=1.2'),

  // 拆信封：细碎纸张摩擦
  envelope_open: () =>
    make('envelope_open', 5, 'highpass=f=2500,volume=0.6,'
      + 'afade=t=in:st=0:d=0.5,afade=t=out:st=4:d=1.0'),

  // 低沉 drone：情绪压抑
  low_drone: () =>
    make('low_drone', 3, 'lowpass=f=120,volume=1.5,'
      + 'afade=t=in:st=0:d=0.6,afade=t=out:st=2.2:d=0.8'),

  // 锅铲 + 机车
  wok_clatter_motorbike: () => {
    make('wok_clatter', 4, 'highpass=f=2000,volume=0.5,afade=t=out:st=3:d=1')
    make('motorbike', 4, 'bandpass=f=180:width_type=h:w=60,volume=0.9,'
      + 'tremolo=f=3:d=0.5,afade=t=in:st=0:d=1,afade=t=out:st=3:d=1')
    // 合并
    execFileSync(FF, ['-y', '-i', 'build/sfx/wok_clatter.wav', '-i', 'build/sfx/motorbike.wav',
      '-filter_complex', '[0:a][1:a]amix=inputs=2:duration=longest:weights=0.7 0.5[a]',
      '-map', '[a]', '-ar', '44100', '-ac', '1', 'build/sfx/wok_clatter_motorbike.wav'],
      { stdio: ['pipe', 'pipe', 'pipe'] })
    return 'build/sfx/wok_clatter_motorbike.wav'
  },

  // 炉火
  gas_stove: () =>
    make('gas_stove', 4, 'bandpass=f=400:width_type=h:w=200,volume=0.7,'
      + 'afade=t=in:st=0:d=0.8'),

  // 自动门叮 + 街声
  automatic_door: () => {
    execFileSync(FF, ['-y', '-f', 'lavfi',
      '-i', 'sine=f=1200:duration=0.6:r=44100',
      '-af', 'volume=0.5', 'build/sfx/auto_door_chime.wav'],
      { stdio: ['pipe', 'pipe', 'pipe'] })
    make('street_amb', 5, 'bandpass=f=600:width_type=h:w=400,volume=0.8')
    execFileSync(FF, ['-y', '-i', 'build/sfx/auto_door_chime.wav', '-i', 'build/sfx/street_amb.wav',
      '-filter_complex', '[0:a]adelay=0:all=1[ch];[1:a][ch]amix=inputs=2:duration=longest:weights=1 0.7[a]',
      '-map', '[a]', '-ar', '44100', '-ac', '1', 'build/sfx/automatic_door.wav'],
      { stdio: ['pipe', 'pipe', 'pipe'] })
    return 'build/sfx/automatic_door.wav'
  },

  // 结尾音乐：简单五声音阶钢琴动机
  outro_music: () => {
    const notes = [523.25, 587.33, 659.25, 587.33, 523.25, 440.00] // C D E D C A
    const parts = []
    for (let i = 0; i < notes.length; i++) {
      const f = `build/sfx/note${i}.wav`
      execFileSync(FF, ['-y', '-f', 'lavfi',
        '-i', `sine=f=${notes[i]}:duration=0.9:r=44100`,
        '-af', 'aecho=0.8:0.85:60:0.4,afade=t=out:st=0.4:d=0.5',
        f], { stdio: ['pipe', 'pipe', 'pipe'] })
      parts.push(f)
    }
    const args = ['-y']
    parts.forEach((p) => args.push('-i', p))
    const fc = parts.map((_, i) => `[${i}:a]adelay=${i * 480}:all=1[v${i}]`).join(';') + ';'
      + parts.map((_, i) => `[v${i}]`).join('') + 'amix=inputs=' + parts.length + ':duration=longest:normalize=0[a]'
    args.push('-filter_complex', fc, '-map', '[a]', '-ar', '44100', '-ac', '1', 'build/sfx/outro_music.wav')
    execFileSync(FF, args, { stdio: ['pipe', 'pipe', 'pipe'] })
    return 'build/sfx/outro_music.wav'
  },
}

const need = process.argv[2] ? process.argv[2].split(',') : Object.keys(SFX)
for (const k of need) {
  if (!SFX[k]) { console.log('unknown sfx:', k); continue }
  try {
    SFX[k]()
    console.log('sfx ok:', k)
  } catch (e) {
    console.log('sfx FAIL:', k, e.message.slice(0, 200))
  }
}
