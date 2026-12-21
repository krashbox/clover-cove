// Two details at each end of a path explain a little puzzle at its center.
// Solutions can be stumbled on. Finding both clues is never a gate.
export const rambles={
 forest:{
  title:'The hollow stair',intro:'A treehouse step sounds hollow. Three little shapes are carved into it. Press them in the right order.',
  left:['Behind the falls','There’s a dry patch behind the waterfall, just big enough for two muddy feet. Someone drew a leaf here, then an arrow pointing to a flower.','Leaf comes just before flower.'],
  right:['The fairy ring','A snail is asleep in a mushroom cap. Under it, you find a brass star with one word on its back.','Star comes last.'],
  choices:['star','leaf','flower'],labels:['Star','Leaf','Flower'],key:'120',done:'Click. The whole step slides out. There’s a book inside, and the first page says “For us, later.”',
  finds:[['Bumi’s field notes','A detailed drawing of the view from the treehouse. Lift the paper flap and the same view appears upside down.'],['Taryn’s directions','“At the fork in the path, go the way you think I wouldn’t. I found a place where we can sit and read and ignore each other all afternoon.”']]
 },
 springs:{
  title:'A citrus bath',intro:'A recipe is missing from the bathhouse wall. Float the right number of mandarins and leaves in the spring.',
  left:['The last basket','A scrap of instructions is stuck to a mandarin. “One for the water, one for the steam, one for the person who cleans up.”','Use three mandarins.'],
  right:['Wind chimes','One small leaf is tucked into each of the two outside bells. A label reads “For the bath.”','Add two leaves.'],
  choices:['orange','leaf'],labels:['Mandarins','Leaves'],key:'32',type:'count',done:'The steam clears a little window in the rock. A tin box with a perfectly dry book rests inside.',
  finds:[['A bathhouse receipt','One bath. One towel. Twelve minutes of absolute silence. At the bottom, a paw print in orange ink.'],['Lisa’s postcard','“Sarah, you’re going to love the springs. I’ve already warmed your towel. Your sister says I can’t do that two hours in advance. We’ll see.”']]
 },
 peak:{
  title:'The lodge door',intro:'There’s a knocker shaped like a paw on each side of the door. A sign reads “Mochi knows the secret knock.”',
  left:['A runaway sled','There are two deep paw prints side by side on the left runner. A trail of white fur leads to the lodge.','Start with two left knocks.'],
  right:['Someone’s scarf','The scarf on this snowman has two little pockets. The right one squeaks first. The left one answers.','Finish with right, then left.'],
  choices:['sammy','sammy'],labels:['Left','Right'],key:'0010',done:'The door opens a crack. A cold nose pushes a wrapped book out, then pulls the wrapping paper back in.',
  finds:[['The lost mitten','A tiny map sewn into the lining shows a shortcut to the garden across the east bridge. A white hair sticks to the thread.'],['A very short review','“Whiteout. Excellent title. Would roll in it again.” There is a tooth mark where the signature should be.']]
 },
 garden:{
  title:'The empty shelf',intro:'Three books lie open on the return cart. Mabel has left exactly three spaces on the shelf. Which book goes where?',
  left:['A seat in the shade','A pressed rose marks a page in a mystery. In the margin, Taryn has written “Save the scary one for last.”','The mystery goes last.'],
  right:['Wishing fountain','Somebody wished for a happy ending. Beneath the star a copper plaque reads “Begin with a true story.”','The memoir comes first.'],
  choices:['heart','star','journal'],labels:['Romance','Mystery','Memoir'],key:'201',done:'The spines line up into a picture of a cat. Behind his tail, there’s a fourth book with Sarah’s name inside.',
  finds:[['A tiny report card','Porter’s reading record. Books slept on, 69. Books finished, 0. Best position, just enough of the bottom line to be a problem.'],['For the next reader','“I always know when you’ve hit a good part. You stop turning the pages so fast. You’re trying to make it last.” — Rob']]
 },
 beach:{
  title:'The lighthouse lens',intro:'The keeper’s log mentions three beams. Tap each lens to turn it toward the right point on the compass.',
  left:['The wreck','A compass still works inside the old boat. A tiny line on the first dial points to the rising sun.','The first lens faces east.'],
  right:['Low tide','A crab is carrying a strip of the keeper’s log. He lets it go just long enough for you to read the last line.','The middle faces south. The last faces west.'],
  choices:['sun','sun','sun'],labels:['First','Middle','Last'],key:'123',type:'turn',done:'The light sweeps over the tide pool. Right under the crab is a glass case. He gives it one last, proprietary tap.',
  finds:[['The beachcomber’s list','One piece of blue glass, two left sandals, the letter E from a sign. Whoever wrote this has circled E three times.'],['Message from Rob','“If we get separated, I’ll meet you by the lighthouse. If we don’t, I’d still like to go there with you.”']]
 },
 marsh:{
  title:'A song in the reeds',intro:'Three fireflies blink above the moon pool. Answer them with the frog’s four-note song.',
  left:['A choir of mushrooms','When you lean in, one big mushroom hums a low note. A tiny one answers an octave higher.','Start low, then high.'],
  right:['His Royal Highness','The frog wears a crown slightly too big for his head. He croaks one middle note, then a low one, and bows.','Finish in the middle, then low.'],
  choices:['leaf','flower','star'],labels:['Low','Middle','High'],key:'0210',done:'The moon lights up from underneath. Every firefly lands on the same floating book, as if waiting for you to read aloud.',
  finds:[['The missing county','A page torn from an old atlas shows a whole other town beneath the pond. All the streets have names like Tuesday and Yesterday.'],['A request in wet ink','“Please bring a book tonight. Something with a long first chapter. I like the bit where you settle in.” — Porter']]
 }
}
