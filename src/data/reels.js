// Reels shown on the Study Abroad page, in scrolling order.
// Put the video and a still from it (.jpg, same name) in public/globe/reels/.
const reel = (name, place) => ({ name, place, src: `/globe/reels/${name}.mp4`, poster: `/globe/reels/${name}.jpg` })

export const REELS = [
  reel('sydney', 'Sydney, Australia'),
  reel('tokyo-1', 'Tokyo, Japan'),
  reel('tokyo-2', 'Tokyo, Japan'),
  reel('brazil', 'Brazil'),
  reel('rio', 'Rio de Janeiro, Brazil'),
]
