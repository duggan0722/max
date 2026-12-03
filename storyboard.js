// 分镜表 —— 九龙港式茶餐厅
// 景别 / 机位 / 画面描述 / 台词 / 音效 / 时长
// 台词 voice:  null = 无对白；'hk' = 粤语语音；'tw' = 台湾国语
module.exports = [
  {
    n: 0,
    id: 'prologue',
    kind: 'real-photo',           // 开场：实景相慢推
    duration: 4,
    voice: null,
    text: null,
    subtitle: null,
    prompt: null,
    sfx: null,
    caption: '九龍港式茶餐廳',
  },
  {
    n: 1,
    id: 's1',
    kind: 'ai',
    duration: 4,
    voice: null,
    text: null,
    subtitle: null,
    prompt:
      'Cinematic low-angle close-up of a weathered steel roller shutter (鐵捲門) being pushed up and open, harsh golden morning sunlight flooding in and flaring into the lens, dust motes in the light beam. ' +
      'A middle-aged Hong Kong cafe owner in his 50s, short greying hair, wearing a black T-shirt, black jeans and a canvas apron with a printed logo, stands holding a thick stack of white envelopes in one hand. ' +
      'Weathered concrete, gritty urban Kowloon street texture, shot on 35mm film, warm contrast, shallow depth of field, cinematic, photorealistic.',
    sfx: 'roller_shutter',
    caption: null,
  },
  {
    n: 2,
    id: 's2',
    kind: 'ai',
    duration: 5,
    voice: null,
    text: null,
    subtitle: null,
    prompt:
      'Medium shot, eye-level with a slight side angle, of the same middle-aged Hong Kong cafe owner sitting on a black square metal stool in front of a dark wood-grain cashier counter. ' +
      'He places the stack of white envelopes down on the wooden counter next to a yellow insulated thermos mug, then begins opening the envelopes one by one with his hands, his expression heavy and tired. ' +
      'Inside a modest Kowloon cha chaan teng, dim warm interior, realistic documentary cinematography, natural window light, photorealistic.',
    sfx: 'envelope_open',
    caption: null,
  },
  {
    n: 3,
    id: 's3',
    kind: 'ai',
    duration: 3,
    voice: null,
    text: null,
    subtitle: null,
    prompt:
      'Top-down overhead close-up of bills and receipts spread open across a dark wood-grain counter, the printed numbers and amounts clearly legible, scattered papers and a calculator. ' +
      'Beside the bills sits a yellow insulated thermos mug and a black water bottle with a metal lid. Warm tungsten light from above, crisp detail, shallow depth of field, cinematic still life, photorealistic.',
    sfx: 'low_drone',
    caption: null,
  },
  {
    n: 4,
    id: 's4',
    kind: 'ai',
    duration: 4,
    voice: 'tw',
    text: '逐日醒來，攏是遮的單。',
    subtitle: '逐日醒來，攏是遮的單。',
    prompt:
      'Medium close-up, eye-level locked off, of the middle-aged Hong Kong cafe owner sitting on his stool, deep frown and tired worried eyes, holding a dirty grey cleaning rag in one hand. ' +
      'Behind him is a cluttered shelving unit stacked with supplies, cardboard boxes, plastic buckets and jars. Dim interior, moody low-key lighting, melancholic atmosphere, photorealistic cinematic portrait.',
    sfx: null,
    caption: null,
  },
  {
    n: 5,
    id: 's5',
    kind: 'ai',
    duration: 4,
    voice: 'hk',
    text: '老闆，蝦仁昨天賣完，叫貨了沒有啊？',
    subtitle: '老闆，蝦仁昨天賣完，叫貨了沒有啊？',
    prompt:
      'Medium shot at the kitchen doorway, eye-level, of a young Cantonese-speaking male chef in his 30s wearing a white kitchen uniform, leaning out from the kitchen doorway into the dining area, holding a metal wok spatula in his hand, calling out to the boss. ' +
      'Steam and heat haze visible behind him, cluttered cha chaan teng kitchen, stainless steel surfaces, realistic documentary cinematography, photorealistic.',
    sfx: null,
    caption: null,
  },
  {
    n: 6,
    id: 's6',
    kind: 'ai',
    duration: 4,
    voice: 'tw',
    text: '叫了，錢還沒付。',
    subtitle: '叫了，錢還沒付。',
    prompt:
      'Over-the-shoulder shot from behind the young chef in white uniform, looking toward the middle-aged cafe owner across the counter. The owner gives a bitter forced smile and pushes the stack of bills forward across the wooden counter toward the chef. ' +
      'Warm dim interior, shallow depth of field, cinematic over-the-shoulder framing, photorealistic documentary style.',
    sfx: null,
    caption: null,
  },
  {
    n: 7,
    id: 's7',
    kind: 'ai',
    duration: 4,
    voice: null,
    text: null,
    subtitle: null,
    prompt:
      'First-person POV shot from behind the cashier counter of a Hong Kong cha chaan teng, looking out through the glass storefront door. ' +
      'On the left is a square wooden table with black square stools. Straight ahead is the large glass door. Above the door hangs a green fabric awning sign with white Chinese characters reading 九龍港式茶餐廳. ' +
      'The glass is covered with colourful printed notices including a sign reading 貓狗皆可入內 and food posters. ' +
      'Through the glass, bright afternoon sunlight falls on the mosaic tiled wall of the building across the street, two motorbikes are parked at the kerb, a few pedestrians walk by. ' +
      'Photorealistic, natural light, wide angle, realistic street photography.',
    sfx: 'wok_clatter_motorbike',
    caption: null,
  },
  {
    n: 8,
    id: 's8',
    kind: 'ai',
    duration: 4,
    voice: null,
    text: null,
    subtitle: null,
    prompt:
      'Close-up, eye-level locked off, of a round white wall clock showing the time 10:55 on a grimy tiled kitchen wall. ' +
      'In the same frame the middle-aged cafe owner stacks the bills neatly, slides them into a slot beside the old metal cash register, and rises from his stool to head toward the stove. ' +
      'Warm interior, cinematic, photorealistic, shallow depth of field.',
    sfx: 'gas_stove',
    caption: null,
  },
  {
    n: 9,
    id: 's9',
    kind: 'ai',
    duration: 5,
    voice: 'hk',
    text: '張老闆，租約快到期，房租方面愛參詳一下續約的代誌。',
    subtitle: '張老闆，租約快到期，房租方面愛參詳一下續約的代誌。',
    prompt:
      'Medium shot filmed from outside looking in through the open automatic sliding glass door of the cha chaan teng. The interior is dim while strong daylight outside blows out the doorway, creating a dramatic backlit silhouette effect. ' +
      'The sliding door slides open with a soft chime and the silhouette of the male landlord walks in from the bright street, passing through the green sign light, walking up to the cafe owner and handing him a rent notice letter. ' +
      'Strong backlight, cinematic silhouette composition, dust in the light beam, photorealistic.',
    sfx: 'automatic_door',
    caption: null,
  },
  {
    n: 10,
    id: 's10',
    kind: 'black',
    duration: 3,
    voice: null,
    text: null,
    subtitle: null,
    prompt: null,
    sfx: null,
    caption: null,
  },
]
