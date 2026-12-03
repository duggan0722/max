// 组装影片：
//   1. 每个镜头 -> 一个 mp4 片段（画面 + 该镜头的音轨 + 字幕）
//   2. 所有片段 -> concat -> 最终影片
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')

const FF = './ffmpeg'
const sb = require('./storyboard.js')

const W = 1280
const H = 720
const FPS = 30
const FONT = '/System/Library/Fonts/Hiragino Sans GB.ttc'

function run(args) {
  try {
    execFileSync(FF, args, { stdio: ['pipe', 'pipe', 'pipe'] })
  } catch (e) {
    const msg = (e.stderr ? e.stderr.toString() : '') + (e.stdout ? e.stdout.toString() : '')
    console.log('FFMPEG ERROR:\n' + msg.split('\n').filter((l) => l.trim()).slice(-12).join('\n'))
    process.exit(1)
  }
}

function firstImage(dir) {
  if (!fs.existsSync(dir)) return null
  const f = fs.readdirSync(dir).filter((x) => /\.png$/i.test(x)).sort()
  return f.length ? path.join(dir, f[f.length - 1]) : null
}

// ASS 时间格式：H:MM:SS.cc
function assTime(sec) {
  const s = Math.max(0, sec)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const ss = Math.floor(s % 60)
  const cs = Math.round((s - Math.floor(s)) * 100)
  return h + ':' + String(m).padStart(2, '0') + ':' + String(ss).padStart(2, '0')
    + '.' + String(cs).padStart(2, '0')
}

// 字幕文件 (ASS)，带描边，居中底部
function buildAss(shots) {
  const lines = []
  let t = 0
  shots.forEach((s) => {
    const start = t
    const end = t + s.duration
    if (s.subtitle) {
      lines.push('Dialogue: 0,' + assTime(start) + ',' + assTime(end)
        + ',Default,,0,0,0,,{\\pos(640,615)\\fs44\\bord4\\shad2}'
        + '{\\fnHiragino Sans GB\\b1}' + s.subtitle)
    }
    if (s.caption) {
      lines.push('Dialogue: 0,' + assTime(start) + ',' + assTime(end)
        + ',Default,,0,0,0,,{\\pos(640,360)\\fs54\\bord5\\shad3}'
        + '{\\fnHiragino Sans GB\\b1}' + s.caption)
    }
    t = end
  })
  const head = [
    '[Script Info]',
    'ScriptType: v4.00+',
    'PlayResX: ' + W,
    'PlayResY: ' + H,
    'WrapStyle: 0',
    'ScaledBorderAndShadow: yes',
    '',
    '[V4+ Styles]',
    'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
    'Style: Default,Hiragino Sans GB,44,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,3,1,2,20,20,30,1',
    '',
    '[Events]',
    'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
  ]
  fs.writeFileSync('build/subs.ass', head.concat(lines).join('\n'), 'utf8')
}

// 为每个镜头构建音频轨（语音 + 音效混合，无声则静音）
function buildShotAudio(s, outPath) {
  const inputs = []
  const chains = []
  const mixLabels = []
  let inputIdx = 0

  if (s.voice) {
    inputs.push('-i', `audio/vo_${s.id}.aiff`)
    chains.push(`[${inputIdx++}:a]aresample=44100,volume=1.0[vo]`)
    mixLabels.push('[vo]')
  }
  if (s.sfx) {
    const sfxPath = `build/sfx/${s.sfx}.wav`
    if (fs.existsSync(sfxPath)) {
      inputs.push('-i', sfxPath)
      chains.push(`[${inputIdx++}:a]aresample=44100,volume=0.8[sfx]`)
      mixLabels.push('[sfx]')
    }
  }

  if (!chains.length) {
    run(['-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono',
      '-t', String(s.duration), '-ar', '44100', '-ac', '1', outPath])
    return
  }

  // 每条链独立成句（以 ; 结尾），最后 amix 合流
  // 关键：apad + atrim 把音轨补到并锁死在镜头时长，
  // 否则 -shortest 会让片段长度跟着语音走，画面被截短。
  const mix = chains.join(';') + ';'
    + mixLabels.join('')
    + `amix=inputs=${mixLabels.length}:duration=longest:normalize=0[mix];`
    + `[mix]apad,atrim=0:${s.duration},asetpts=N/SR/TB[a]`

  run(['-y', ...inputs, '-filter_complex', mix, '-map', '[a]',
    '-t', String(s.duration), '-ar', '44100', '-ac', '1', outPath])
}

function buildShotVideo(s, idx) {
  const out = `build/clip_${String(idx).padStart(2, '0')}_${s.id}.mp4`
  const audio = `build/aud_${s.id}.wav`
  buildShotAudio(s, audio)

  if (s.kind === 'black') {
    run(['-y', '-f', 'lavfi', '-i', `color=c=black:s=${W}x${H}:r=${FPS}:d=${s.duration}`,
      '-i', audio,
      '-filter_complex', `[0:v]format=yuv420p[v]`,
      '-map', '[v]', '-map', '1:a',
      '-t', String(s.duration), '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
      '-c:a', 'aac', '-b:a', '160k', '-ar', '44100', '-shortest', out])
    return out
  }

  if (s.kind === 'real-photo') {
    // 实景相慢推（Ken Burns）：scale + crop 缓慢放大
    const src = 'build/real-photo.jpg'
    const d = s.duration
    const zoom = `zoompan=z='min(zoom+0.0009,1.18)':d=${Math.round(d * FPS)}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=${W}x${H}:fps=${FPS}`
    run(['-y', '-loop', '1', '-i', src, '-i', audio,
      '-filter_complex', `[0:v]scale=${W * 2}:${H * 2},${zoom},setsar=1,format=yuv420p[v]`,
      '-map', '[v]', '-map', '1:a',
      '-t', String(d), '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
      '-c:a', 'aac', '-b:a', '160k', '-ar', '44100', '-shortest', out])
    return out
  }

  // AI 生成画面：轻微推镜（Ken Burns）避免死板
  const img = firstImage(path.join('shots', s.id))
  if (!img) throw new Error('missing image for ' + s.id)
  const d = s.duration
  const zoom = `zoompan=z='min(zoom+0.0006,1.10)':d=${Math.round(d * FPS)}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=${W}x${H}:fps=${FPS}`
  run(['-y', '-loop', '1', '-i', img, '-i', audio,
    '-filter_complex', `[0:v]scale=${W * 2}:${H * 2},${zoom},setsar=1,format=yuv420p[v]`,
    '-map', '[v]', '-map', '1:a',
    '-t', String(d), '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
    '-c:a', 'aac', '-b:a', '160k', '-ar', '44100', '-shortest', out])
  return out
}

console.log('=== 1/4 生成字幕 ===')
buildAss(sb)

console.log('=== 2/4 生成镜头片段 ===')
const clips = []
for (let i = 0; i < sb.length; i++) {
  const s = sb[i]
  const c = buildShotVideo(s, i)
  clips.push(c)
  console.log(`  ${s.id} (${s.duration}s) -> ${path.basename(c)}`)
}

console.log('=== 3/4 拼接片段 ===')
// concat list
fs.writeFileSync('build/concat.txt', clips.map((c) => `file '${path.resolve(c)}'`).join('\n'))
const silent = 'build/silent.mp4'
run(['-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', '0.1', '-c:v', 'libx264', silent])
run(['-y', '-f', 'concat', '-safe', '0', '-i', 'build/concat.txt',
  '-c', 'copy', 'build/joined.mp4'])

console.log('=== 4/4 叠加字幕 + 结尾音乐 ===')
const totalDur = sb.reduce((a, s) => a + s.duration, 0)
const outro = 'build/sfx/outro_music.wav'
const hasOutro = fs.existsSync(outro)

// 稳妥做法：先把结尾音乐拼成一条完整音轨（铺满全长，末段才出声），
// 再跟 joined.mp4 的原音轨用 amix 合流，避免多输入流编号歧义。
const fullAudio = 'build/full_audio.wav'
if (hasOutro) {
  run(['-y', '-i', 'build/joined.mp4', '-i', outro,
    '-filter_complex',
    `[0:a]apad,atrim=0:${totalDur}[main];`
    + `[1:a]adelay=${Math.round((totalDur - 3) * 1000)}:all=1,volume=0.6[mus];`
    + `[main][mus]amix=inputs=2:duration=first:normalize=0[aout]`,
    '-map', '[aout]', '-ar', '44100', '-ac', '1', fullAudio])
} else {
  run(['-y', '-i', 'build/joined.mp4', '-map', '0:a', '-ar', '44100', '-ac', '1', fullAudio])
}

run(['-y', '-i', 'build/joined.mp4', '-i', fullAudio,
  '-vf', 'subtitles=build/subs.ass:fontsdir=/System/Library/Fonts',
  '-map', '0:v', '-map', '1:a',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '21',
  '-c:a', 'aac', '-b:a', '160k', '-ar', '44100',
  '-movflags', '+faststart',
  'build/final.mp4'])
console.log('DONE -> build/final.mp4')
