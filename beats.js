// [seconds, voice, velocity, hand]. Donnie plays open-handed. Each cue leaves
// a quarter second for him to lift his sticks before the first downbeat.
const cue = (hits, duration) => Object.assign(hits.map(([at, key, velocity]) => [
  at + .25, key, velocity, key === 'kick' ? null : ['tom','crash'].includes(key) ? 'R' : 'L'
]), {duration})

// Three bars at 120 bpm. The backbeat sits just behind the kick and the
// quieter offbeats. Break into a triplet fill before the last crash.
export const rock = cue([
  [0,'kick',1], [0,'crash',.78], [.25,'hat',.68], [.51,'snare',.93],
  [.75,'hat',.69], [.75,'kick',.77], [1,'kick',.94], [1,'hat',.91],
  [1.25,'hat',.55], [1.51,'snare',1], [1.75,'tom',.65],

  [2,'kick',1], [2,'hat',.84], [2.25,'tom',.56], [2.51,'snare',.96],
  [2.75,'tom',.82], [3,'kick',.98], [3,'hat',.94], [3.25,'kick',.77],
  [3.51,'snare',1], [3.75,'tom',.76],

  [4,'kick',1], [4,'snare',.96], [4.25,'tom',.69],
  [4.5,'snare',.87], [4.75,'tom',.9],
  [5,'kick',.98], [5,'snare',.94], [5+1/6,'tom',.65], [5+2/6,'snare',.79],
  [5.5,'tom',1], [6,'kick',1], [6,'crash',1]
], 7.15)

// A short ba-dum-tss for the end of a Dad joke.
export const rimshot = cue([
  [0,'rim',.84], [.186,'tom',.89], [.463,'kick',.67], [.463,'crash',.86]
], 1.45)
