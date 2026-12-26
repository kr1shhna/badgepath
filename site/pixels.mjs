// Each character is one pixel. Shared by the dashboard and standalone SVG.
const sprites = [
  [
    '.........kkk..........',
    '.........kack.........',
    '.........kacck........',
    '........kbaacck.......',
    '.......kwwwwwakk....kk',
    '....kkkwwaaaaaaakk.kak',
    '..kkwwaaaaaaacccackack',
    '.kwaaaakkkaaaaccccacck',
    'kwaaaaakwkaaaaccccaack',
    'kaaaaaakkkaacaccckkack',
    'kccccaaaaaaacackk..kak',
    '.kwwwkkwwwaaccck....kk',
    '..kwwwwwwkwkacck......',
    '...kkwwwwwwkkack......',
    '.....kkkkkk..kkk......'
  ],
  [
    '......kkk..kkk......',
    '....kkwbbkkbwwkk....',
    '...kwbbaakaabbwbk...',
    '..kbbaacakaacaabbk..',
    '..kaakaaakaaaaacak..',
    '.kbakccaakaackkaabk.',
    'kbbaaaaaakaaaaacaabk',
    'kaackkaaakaakkaaaaak',
    'kacacaacakacaaakacak',
    '.kcaaaccakaaacccaak.',
    '..kkcaacakaccaaakk..',
    '...kcccaakaaaccck...',
    '....kkccckcccckk....',
    '......kkkckkkk......',
    '.........kcck.......',
    '..........kk........'
  ],
  [
    '.........kk.........',
    '........kwwk........',
    '........kwbk........',
    '.......kwbbak.......',
    '.......kbbbak.......',
    '......kwbbaaak......',
    '.kkkkkwbbbaaaakkkkk.',
    'kwwwwbbbaaaaaaaaaack',
    'kbbbaakkaaaaakkaaack',
    '.kbaaakkaaaaakkaack.',
    '..kbaaaaaaaaaaaack..',
    '...kaaaakkkkaacck...',
    '....kaaaaaaaaack....',
    '....kbaaaaaaaack....',
    '...kbaaaacccaaack...',
    '...kaacckkkkccaak...',
    '...kcckk....kkcck...',
    '...kkk........kkk...'
  ]
]
const palettes = [
  ['#49bdff','#9ceaff','#3275d8'],
  ['#ce87fa','#f4baff','#9053d5'],
  ['#ffce40','#ffea84','#f89132']
]

export function sprite(i) {
  const [a,b,c] = palettes[i]
  const colors = {k:'#0c0c19',w:'#fffcf4',a,b,c}
  const shape = sprites[i]
  const width = Math.max(...shape.map(s=>s.length))
  const paths = Object.entries(colors).map(([key,fill])=>{
    let d=''
    shape.forEach((row,y)=>[...row].forEach((ch,x)=>{
      if(ch===key) d+='M'+x+' '+y+'h1v1h-1Z'
    }))
    return '<path fill="'+fill+'" d="'+d+'"/>'
  })
  return `<g shape-rendering="crispEdges" transform="translate(${(24-width)/2} ${(24-shape.length)/2})">${paths.join('')}</g>`
}
