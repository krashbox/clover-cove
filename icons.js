/* Clover Cove · pocket illustrations. All geometry lives on a 64-unit artboard. */
(() => {
  const ink = '#694336', light = '#fff9e8', cream = '#ffeeb8', darkGold = '#eb983c',
    gold = '#ffd356', peach = '#ffc19b', coral = '#ff8978', pink = '#ff91a5',
    rose = '#dc5970', mint = '#9ce2bb', fern = '#4fb492', teal = '#6cd5cb',
    blue = '#85d2eb', tan = '#dfa060', wood = '#b96c43';
  const shape = (d, f, w = 3.2, s = ink) => '<path d="' + d + '" fill="' + f + '" stroke="' + (w ? s : 'none') + '" stroke-width="' + w + '"/>',
    wash = (d, f) => shape(d, f, 0),
    line = (d, s = ink, w = 2.8) => shape(d, 'none', w, s),
    dot = (x,y,r,f = ink,w = 0,s = ink) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+(w?s:'none')+'" stroke-width="'+w+'"/>',
    group = (t, content) => '<g transform="'+t+'">'+content+'</g>',
    tilt = (a,content,x=32,y=32) => group('rotate('+a+' '+x+' '+y+')', content),
    repeat = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join(''),
    gleam = (x,y,r=6,f=light,w=0) => group('translate('+x+' '+y+') scale('+(r/6)+')', shape('M0 -7Q1 -1 6 0Q1 1 0 7Q-1 1 -6 0Q-1 -1 0 -7Z',f,w)),
    star = (x,y,k,w=3.2) => group('translate('+x+' '+y+') scale('+k+') translate(-32 -32)',
      shape('M26 10Q32 -1 38 10L43 20L54 22Q65 24 57 33L49 41L50 52Q51 62 41 57L31 52L20 57Q10 61 12 50L14 39L6 31Q-1 22 10 21L21 20Z',gold,w)
      + wash('M13.5 51L16 39L19 49Q20 52 23 50L32 45L43 50Q45 51 45 48L45 39L58 26Q60 28 55 33L47 40L48.5 52Q49 59 42 55L31 50L19 55Q12 58 13.5 51',darkGold)
      + line('M25 23L30 13M11 26L17 25',light,4)),
    heart = (x,y,k=1,w=3.2) => group('translate('+x+' '+y+') scale('+k+') translate(-32 -32)',
      shape('M32 56C25 54 4 40 4 23C4 8 23 2 32 17C41 2 60 8 60 23C60 40 39 54 32 56Z',pink,w)
      + wash('M8 32Q25 54 38 44Q54 34 57 17Q64 33 38 51L32 54Q15 45 8 32',rose)
      + line('M11 24Q11 17 18 16',light,4.6) + dot(24,17,2,light)),
    sprig = (x,y,r=0,k=1) => group('translate('+x+' '+y+') rotate('+r+') scale('+k+')',
      shape('M0 0Q-8 -4 -4 -14Q1 -26 23 -24Q22 -7 12 -2Q6 1 0 0Z',mint,2.8)
      + wash('M0 -1Q14 -10 21 -21Q16 -1 0 -1',fern)
      + line('M-6 5L10 -10',ink,2.6)),
    daisy = (x,y,k=1,angle=0) => group('translate('+x+' '+y+') rotate('+angle+') scale('+k+')',
      shape('M-7 -10C-7 -23 7 -23 7 -10C21 -15 23 2 12 4C21 16 6 23 0 12C-7 23 -20 15 -12 4C-24 2 -19 -15 -7 -10Z',light,3)
      + wash('M-17 -1Q-13 2 -9 1Q-14 14 -7 15Q-16 16 -10 3Q-15 2 -17 -1M2 12L4 8Q10 16 13 10Q12 20 2 12',cream)
      + dot(0,0,6.2,gold,2.6) + dot(-1.8,-1.8,1.7,light)),
    sounds = mute => shape('M5 26Q5 21 10 21L17 21L28 11Q35 5 35 15L35 50Q35 59 28 54L17 44L10 44Q5 44 5 39Z',teal)
      + wash('M6.6 36L18 36L33.4 47L33.4 51Q33.4 56 29 52L18 42.5H11Q6.6 42.5 6.6 39Z',fern)
      + line('M17 21V44') + line('M23 24L29 19M11 28V32',light,3.2)
      + (mute ? line('M44 24L59 40M44 40L59 24',ink,8.4)+line('M44 24L59 40M44 40L59 24',coral,3.6)
        : line('M44 24Q50 32 44 40M52 16Q66 32 52 48',ink,4.6)),
    twig = (x,y,r,k) => group('translate('+x+' '+y+') rotate('+r+') scale('+k+')',
      shape('M-24 0Q-24 -5 -21 -6L0 -6L6 -15Q9 -17 13 -13L9 -6L21 -6Q26 -5 26 0Q26 6 21 6L-20 6Q-24 5 -24 0Z',tan,3)
      + wash('M-20 0Q9 3 24 -1Q24 4 21 4.5L-20 4.5Z',wood)
      + line('M-13 -2L-6 -2M15 -2L18 -2',cream,2)
      + line('M21 -5Q16 1 21 5M-9 3L-8 5',ink,2.2));
  const icons = {
    bag: tilt(7,
      shape('M21 15Q21 4 32 4Q43 4 43 15H37Q37 9 32 9Q27 9 27 15Z',coral,2.8)
      + shape('M11 32Q4 30 4 38V49Q4 55 15 53L51 53Q60 55 60 47V38Q60 31 53 32Z',rose,3)
      + shape('M9 33Q9 12 27 12H37Q54 12 54 32V48Q54 58 43 58H20Q9 58 9 48Z',coral)
      + wash('M11 43Q14 52 20 52H44Q52 51 52 39V47Q52 56 43 56H20Q11 56 11 47Z',rose)
      + line('M15 31Q15 18 27 18H36Q48 18 48 31',ink,2.4)
      + line('M17 20Q20 15 27 15',cream,2.7)
      + shape('M16 39Q16 34 21 34H42Q47 34 47 39V47Q47 52 41 52H22Q16 52 16 47Z',pink,2.8)
      + shape('M16 38Q16 34 21 34H42Q47 34 47 38V40Q31 46 16 40Z',peach,2.7)
      + dot(31,43,3,gold,2)
      + heart(31,26,.2,10)
      + line('M49 27V34',ink,3)
      + star(50,38,.33,7.5)),
    journal: tilt(11,
      shape('M12 11Q12 7 20 7H46Q52 7 52 13V50Q52 56 46 56H19Q12 56 12 49Z',fern)
      + shape('M13 28H49V52H19Q13 52 13 47Z',light,2.7)
      + line('M20 49H44',tan,1.8)
      + shape('M26 45V60L31 57L36 60V45',pink,2.6)
      + shape('M12 48V13Q12 6 19 6H45Q51 6 51 12V40Q51 45 46 45H18Q14 45 12 48Z',teal)
      + wash('M14 44V13Q14 8 20 8V43Q16 43 14 44',fern)
      + line('M21 7V44',ink,2.6)
      + line('M26 11H40M16 14Q16 11 18 11',light,2.8)
      + shape('M55 23Q56 23 56 26V31Q56 34 53 34H46C38 34 38 23 46 23Z',tan,2.8)
      + dot(46,28.5,2.1,gold,1.3)
      + heart(32,26,.28,8.8)
      + gleam(39,17,3.3)+gleam(28,37,2.8)),
    craft: sprig(44,53,-6,.66) + sprig(39,53,-66,.57)
      + tilt(39,
        shape('M27 17L25 54C25 62 39 62 39 54L37 17Z',tan)
        + wash('M34 31L36 31L37.3 54Q37.3 58 33 58Z',wood)
        + shape('M25 39H39L40 54C40 63 24 63 24 54Z',coral,2.8)
        + line('M25 45L39 43M25 52L39 50',cream,2.6)
        + shape('M12 14Q12 9 17 9H48Q53 9 53 14V26Q53 31 48 31H17Q12 31 12 26Z',tan)
        + wash('M14 22Q32 27 51 22V26Q51 29 48 29H17Q14 29 14 26',wood)
        + line('M22 10V30M44 10V30')
        + line('M27 14H39M17 15V19',cream,3)
        + dot(33,21,3,gold,2.3))
      + gleam(12,14,7,gold,2.3)+gleam(8,28,3.8,gold,3),
    home: shape('M12 27L32 10L52 27V49Q52 55 45 55H19Q12 55 12 49Z',cream)
      + wash('M14 36L32 21L50 36V28L32 12L14 28Z',peach)
      + shape('M41 19V9H50V27Z',tan,3)
      + shape('M5 25L25 8Q32 2 39 8L59 25C64 30 57 37 52 33L32 16L12 33C7 37 0 30 5 25Z',coral)
      + wash('M6 29Q8 31 12 28L32 11L52 28Q56 31 59 28Q59 34 53 32L32 14L11 32Q6 35 6 29Z',rose)
      + line('M13 22L26 11',cream,3)
      + dot(32,28,4.5,blue,2.6)
      + line('M32 24V32',ink,1.8)
      + shape('M24 55V43C24 33 40 33 40 43V55Z',tan,2.9)
      + dot(35,46,1.7,ink)
      + shape('M5 56C1 53 3 47 8 47C8 38 19 39 18 48C25 47 25 56 19 56ZM45 56C39 54 41 48 46 48C46 40 57 38 57 48C64 49 61 56 57 56Z',mint,2.6)
      + dot(12,49,2,light)+dot(53,49,2,gold),
    map: tilt(-8,
      shape('M5 17L22 11L40 17L56 11Q59 10 59 14V47L41 54L22 48L7 54Q5 55 5 52Z',cream)
      + wash('M22 13L40 19V52L22 46Z','#f4c286')
      + wash('M7 19L21 14V29Q12 27 7 34ZM29 49Q32 39 41 41Q49 41 57 29V46L41 52Z',mint)
      + line('M22 12V48M40 17V53','#ab7643',2)
      + line('M7 43Q17 37 19 39T32 33T44 29',blue,4)
      + line('M11 28L13 29M18 31H20M25 31L27 30M32 28L34 26',ink,2.5)
      + line('M44 41L51 47M45 47L50 41',rose,3.6))
      + shape('M45 32Q32 21 32 14C32 -1 57 -1 57 14Q57 21 45 32Z',coral,3)
      + dot(44.5,14,5,light,2.6),
    sun: repeat(8,i=>tilt(i*45,shape('M29 10L30 5Q32 1 34 5L35 10Q32 13 29 10Z',gold,2.7)))
      + dot(32,32,17.8,gold,3.1)
      + wash('M16 33Q32 53 48 33Q45 48 32 48Q19 48 16 33Z','#ffb754')
      + line('M20 27Q21 22 26 21',light,3.3)+dot(31,19,1.6,light)
      + dot(25.5,32,2)+dot(38.5,32,2)+line('M29 36Q32 40 35 36',ink,2.2)
      + line('M21 36H24M40 36H43',coral,3.4),
    star: star(32,32,1),
    heart: heart(32,32),
    settings: tilt(-8,
      shape('M26 10L27 6Q27 4 30 4H35Q38 4 38 7L39 11L43 13L48 10Q50 9 52 11L55 15Q57 17 55 19L52 23L54 26L59 27Q61 27 61 31V35Q61 38 58 38L53 39L51 43L54 47Q56 50 54 52L50 55Q48 57 45 55L41 52L38 54L37 59Q37 61 33 61H29Q26 61 26 58L25 53L21 51L17 54Q14 56 12 54L9 50Q7 48 9 45L12 41L10 38L5 37Q3 37 3 33V29Q3 26 6 26L11 25L13 21L10 17Q8 14 10 12L14 9Q16 7 19 9L23 12Z',blue)
      + wash('M14 37Q31 57 50 36Q45 51 32 51Q18 51 14 37','#55aec5')
      + dot(32,32,10.5,light,3.6)
      + line('M18 26Q21 19 29 17M31 11V9M9 31H13',light,3.6)),
    sound: sounds(false), muted: sounds(true),
    close: line('M15 15L49 49M15 49L49 15',ink,15)+line('M15 15L49 49M15 49L49 15',coral,8.2)+line('M15 13L19 17M48 14L42 20',cream,2.8),
    check: line('M10 33L25 48L54 16',ink,16)+line('M10 33L25 48L54 16',mint,9.4)+line('M10 31L17 38M44 24L53 14',light,3),
    shirt: shape('M22 8Q32 13 42 8L51 13L61 31Q62 34 58 36L53 39Q50 41 48 37L45 32L48 50Q49 55 44 55H20Q15 55 16 50L19 32L16 37Q14 41 11 39L6 36Q2 34 3 31L13 13Z',pink)
      + wash('M18 49L21 25L25 48L38 48L43 25L46 49Z','#ed7285')
      + shape('M21 8Q32 13 43 8C40 24 24 24 21 8Z',cream,2.5)
      + shape('M16 48H48V53Q48 56 44 56H20Q16 56 16 53ZM5 27L17 34L14 40L2 33ZM59 27L47 34L50 40L62 33Z',cream,2.7)
      + line('M13 20L16 15',light,3)
      + daisy(32,32,.51,-12),
    move: shape('M14 26H26V14H19L32 2L45 14H38V26H50V19L62 32L50 45V38H38V50H45L32 62L19 50H26V38H14V45L2 32L14 19Z',teal)
      + dot(32,32,4.7,light,2.4),
    store: shape('M8 21L33 13L56 21V48L30 58L8 48Z',tan)
      + wash('M30 36L54 26V47L30 56Z',wood)
      + line('M30 37V57')
      + shape('M5 17L33 7L59 17V27L30 38L5 27Z',cream)
      + wash('M7 20L30 29L57 20V25L30 36L7 26Z',peach)
      + line('M6 18L30 28L58 18M30 28V37')
      + shape('M18 13L44 23V32L50 30V21L25 11Z',coral,2.2)
      + heart(19,42,.2,10),
    shell: tilt(13,
      shape('M19 45Q0 32 6 24Q7 21 12 21Q12 11 22 14Q31 1 40 13Q52 10 52 21Q60 21 59 30Q59 37 44 46L37 51H26Z',pink)
      + wash('M7 26Q12 31 23 34Q32 39 47 33Q53 31 57 27Q59 35 40 47L30 52Q8 36 7 26Z',coral)
      + line('M12 21Q16 31 27 43M22 14L30 41M40 13L34 41M52 21Q47 32 37 43',ink,2.5)
      + line('M29 15L31 23M43 19L41 24M17 19L20 24',light,3.2)
      + shape('M17 46Q17 40 24 43Q32 46 40 43Q47 40 47 46L45 51Q44 55 39 54L33 52L26 54Q21 56 19 52Z',peach,2.7)
      + dot(32,46,6,light,2.3)+dot(30,44,2,'#fff')),
    flower: sprig(31,51,-80,.82)+sprig(36,51,7,.84)
      + line('M30 57L16 24M30 57L48 25M30 57L31 16',ink,5)
      + line('M30 57L16 24M30 57L48 25M30 57L31 16',mint,2)
      + daisy(27,16,.73,16)+daisy(48,25,.74,5)+daisy(17,31,.85,-8)
      + shape('M25 47Q31 49 37 47L35 54H28Z',coral,2.4),
    berry: tilt(17,
      shape('M32 16C16 8 3 22 11 39C18 54 28 59 33 59C42 59 56 42 55 29Q54 10 32 16Z','#ff756f')
      + wash('M14 42Q39 64 50 21Q60 32 42 52Q30 66 14 42Z',rose)
      + line('M16 32Q15 27 19 24',light,3.8)
      + line('M24 30L25 33M36 29L35 32M47 28L46 31M20 39L22 41M30 38L31 41M41 38L40 41M28 48L30 50M37 47L36 49',cream,2.9)
      + shape('M32 9Q28 1 21 7L26 12Q13 9 11 18Q17 22 25 19Q23 23 26 27Q32 26 35 19Q43 25 52 17Q45 11 39 13Q42 9 41 5Q36 4 32 9Z',mint,2.8)
      + line('M30 14L27 11M35 14L43 16',fern,2.5)),
    wood: sprig(40,27,-23,.79)+twig(29,32,38,.98)+twig(31,37,-36,1.08)
      + shape('M20 35L24 29L39 39L35 46Z',cream,2.3)+shape('M24 38L28 43L42 32L37 27Z',gold,2.3),
    leaf: sprig(22,40,-73,.98)+sprig(27,48,20,.91)+sprig(32,28,-6,1)
      + line('M17 59Q27 44 34 26',ink,4.5)+line('M17 59Q27 44 34 26',fern,1.7)
      + line('M34 16Q36 12 41 11M11 30L14 34M41 39L45 39',light,2.8),
    orange: tilt(-10,
      shape('M32 18C19 12 6 24 6 37C6 51 17 59 32 59C47 59 58 51 58 36C58 23 45 13 32 18Z','#ffb44f')
      + wash('M8 40Q13 52 33 51Q54 50 56 31Q60 57 32 57Q11 57 8 40Z','#f28c3e')
      + line('M14 35Q15 28 21 26',cream,4)+dot(25,24,1.9,cream)
      + dot(45,43,1.7,darkGold)+dot(39,47,1.3,wood)+dot(46,39,1.2,wood)
      + line('M28 21L33 20L37 21M33 20L30 8',ink,3)
      + shape('M32 16Q34 3 55 8Q50 21 32 16Z',mint,2.7)
      + line('M33 15L43 12',fern,2)),
    clover: tilt(9,
      line('M32 29Q35 49 47 58',ink,7)+line('M32 29Q35 49 47 58',mint,2.7)
      + repeat(4,i=>tilt(i*90,
        shape('M32 31Q13 20 20 10Q26 3 32 11Q38 3 44 10Q50 20 32 31Z',mint,2.9)
        + wash('M32 28L32 14Q36 21 44 14Q44 21 32 28Z',fern)
        + line('M24 16Q23 12 26 12',light,2.6),32,31))
      + dot(32,31,4.5,gold,2.5))
  };
  window.art = key => '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">' + (Object.hasOwn(icons,key) ? icons[key] : icons.star) + '</svg>';
})();
