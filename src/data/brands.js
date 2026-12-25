// Brands on the UGC page, in the order they're listed. The first two sit on top of the pile.
// x / y: where the logo rests inside the basket (0 to 1). tilt: its resting angle in degrees.
const video = (name) => ({ src: `/ugc/video/${name}.mp4`, poster: `/ugc/video/${name}.jpg` })
const insta = (code) => `https://www.instagram.com/share/${code}`

const posts = (...urls) =>
  urls.map((url, i) => ({
    url,
    label: (url.includes('tiktok') ? 'TikTok post' : 'Instagram post') + (urls.length > 1 ? ` ${i + 1}` : ''),
  }))

export const BRANDS = [
  { id: 'tory-burch', name: 'Tory Burch', x: 0.29, y: 0.15, tilt: -8, big: true,
    videos: [video('tory-burch')], links: posts(insta('MM5xBdu2D')) },
  { id: 'marsai', name: 'Marsai’s Way Foundation x FICO', x: 0.72, y: 0.17, tilt: 7, big: true,
    videos: [video('marsai-1'), video('marsai-2')], links: posts(insta('EOHiCh6v5'), insta('LlcA2FXeG')) },
  { id: 'valentino', name: 'Valentino', x: 0.17, y: 0.4, tilt: 6, videos: [], links: [] },
  { id: 'fyi', name: 'FYI.AI', x: 0.5, y: 0.38, tilt: -5, videos: [], links: posts(insta('EL_7eGL4R')) },
  { id: 'michael-todd', name: 'Michael Todd Beauty', x: 0.82, y: 0.42, tilt: -11,
    videos: [], links: posts(insta('EPa3xQMVN')) },
  { id: 'shein', name: 'SHEIN', x: 0.22, y: 0.63, tilt: -9,
    videos: [video('shein-1'), video('shein-2')],
    links: posts(insta('GkdgUGJMF'), insta('GI4CbTvD5'), insta('MbF4_nOtL')) },
  { id: 'fashion-nova', name: 'Fashion Nova', x: 0.55, y: 0.6, tilt: 10, videos: [], links: posts(insta('Fovkls4WW')) },
  { id: 'hello-fresh', name: 'HelloFresh', x: 0.83, y: 0.65, tilt: 5, videos: [], links: posts(insta('Fi9Ysr1QZ')) },
  { id: 'amazon-fe', name: 'Amazon Future Engineer', x: 0.17, y: 0.85, tilt: 8,
    videos: [], links: posts(insta('EMgw8YzGY')) },
  { id: 'mielle', name: 'Mielle Organics', x: 0.49, y: 0.83, tilt: -6,
    videos: [video('mielle')], links: posts('https://www.tiktok.com/@ayiraalston/video/7713633100118363422') },
  { id: 'created-to-create', name: 'Created to Create', x: 0.81, y: 0.87, tilt: -4,
    videos: [video('created-to-create')], links: posts(insta('EWjBRKlCr')) },
]
