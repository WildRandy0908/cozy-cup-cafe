import type { Expr } from "../../game/scene";
import type { PersonId } from "../types";

export type OutingChoice = {
  id: string;
  label: string;
  reply: string;
  delta?: number;
  who?: PersonId;
  flirt?: boolean;
  pay?: number;
  item?: string;
};

export type OutingEvent = {
  id: string;
  place: string;
  text: string;
  /** Only if this person is around on their usual schedule, and already met. */
  requires?: PersonId;
  speaker?: "marlowe" | "wren" | "saoirse" | "vera" | "lucia";
  expr?: Expr;
  /** Only rolls once that person is on the romance track. */
  romance?: boolean;
  choices: OutingChoice[];
};

export const OUTINGS: OutingEvent[] = [
  { id: "park-bench", place: "park", text: "A bench by the river is free. Someone left a paperback face-down and never came back for it.", choices: [
    { id: "read", label: "Read a chapter and leave it for the next person.", reply: "You dog-ear nothing. The river keeps moving. You feel a little more like you live here.", item: "Found paperback" },
    { id: "walk", label: "Keep walking.", reply: "The path is enough. Your head gets quieter.", pay: 0 },
  ]},
  { id: "park-dog", place: "park", text: "A dog slips a leash and decides you are the most interesting person on the path. The owner is half a block behind, apologizing already.", choices: [
    { id: "kneel", label: "Kneel and let the dog say hello.", reply: "The owner catches up, grateful, and presses a five into your hand for the trouble. The dog looks proud of the transaction.", pay: 5 },
    { id: "point", label: "Point and wait.", reply: "They collect the dog. Everyone is fine. The moment stays small.", pay: 0 },
  ]},
  { id: "park-busker", place: "park", text: "Someone plays a guitar badly and happily under the trees. The case is open. A kid is dancing like the song is better than it is.", choices: [
    { id: "coin", label: "Drop in a couple of dollars.", reply: "The guitarist nods like you saved the set. The kid bows. You leave lighter and somehow richer.", pay: -2 },
    { id: "listen", label: "Listen through one song and move on.", reply: "It's not good. It's sincere. The river approves.", pay: 0 },
  ]},
  { id: "library-cart", place: "library", text: "A returns cart sits in the aisle with a map sticking out of a gardening book. The street on the map isn't on the town grid anymore.", choices: [
    { id: "slip", label: "Copy the street name into your phone.", reply: "You keep the name. It feels like a secret the town forgot to throw away.", item: "Old street name" },
    { id: "leave", label: "Leave it for the archivist.", reply: "You slide it back. Someone who loves paper will find it. That's enough.", pay: 0 },
  ]},
  { id: "library-wren", place: "library", requires: "wren", speaker: "wren", expr: "happy", text: "Wren looks up from the desk like she hoped the door was you. A letter is open beside her notebook, the handwriting tiny.", choices: [
    { id: "sit", label: "Ask what the letter says, and sit.", reply: "She reads you one line about candles and someone named her. She watches to see if you care. You do.", who: "wren", delta: 2 },
    { id: "quiet", label: "Wave and take a table without interrupting.", reply: "She smiles, small, and goes back to the page. The quiet includes you.", who: "wren", delta: 1 },
    { id: "stay", label: "Tell her you came because you wanted to see her.", reply: "The feathers by her ears lift. Then I'm glad the door was you.", who: "wren", delta: 1, flirt: true },
  ]},
  { id: "library-fine", place: "library", text: "The desk clerk waves you over. A book you don't remember borrowing has a fine with your name misspelled on it.", choices: [
    { id: "pay", label: "Pay the two dollars and fix the spelling.", reply: "They look delighted to be wrong. You leave with a receipt and your name spelled correctly.", pay: -2, item: "Library receipt" },
    { id: "nope", label: "Explain it isn't you.", reply: "They believe you, eventually. The line behind you does not enjoy the process.", pay: 0 },
  ]},
  { id: "lantern-sound", place: "lantern", text: "Sound check is still going. A microphone pops. The room smells like citrus and old wood.", choices: [
    { id: "stay", label: "Take the end stool and wait for the set.", reply: "The bartender nods you toward the good seat. Someone buys your soda by mistake and tells you to keep it.", pay: 4 },
    { id: "door", label: "Step back outside until they start.", reply: "The alley is cooler. You hear the first real song through the door.", pay: 0 },
  ]},
  { id: "lantern-saoirse", place: "lantern", requires: "saoirse", speaker: "saoirse", expr: "happy", text: "Saoirse spots you from the stage and points at the stool with her chin, like the seat was never in question.", choices: [
    { id: "stool", label: "Take the stool. Tell her you'll stay for the quiet one.", reply: "Her ears perk. Then I won't chicken out. Don't let me.", who: "saoirse", delta: 2 },
    { id: "hi", label: "Wave and let her work.", reply: "She salutes with the headstock. After the song she mouths 'hi' like it matters.", who: "saoirse", delta: 1 },
    { id: "after", label: "Mouth that you'll walk her out after.", reply: "She misses a chord, recovers, and grins like you planned it.", who: "saoirse", delta: 1, flirt: true },
  ]},
  { id: "lantern-tip", place: "lantern", text: "A jar on the stage says 'for strings' in marker. It's lighter than the room deserves.", choices: [
    { id: "strings", label: "Put in what you can.", reply: "The next player nods at you mid-song. You keep the nod.", pay: -3 },
    { id: "listen", label: "Just listen well.", reply: "Attention is also a kind of paying. The song lands cleaner because the room is with it.", pay: 0 },
  ]},
  { id: "orchard-crate", place: "orchard", text: "A crate of Cortlands sits with a sign: take one, leave the stem. The air is cold and sweet.", choices: [
    { id: "one", label: "Take one and pay the jar.", reply: "The apple is cold all the way through. You have something to eat on the bus.", pay: -2, item: "Cortland apple" },
    { id: "walk", label: "Walk the rows and leave the crate.", reply: "The ladders tick in the wind. You don't need to own any of it.", pay: 0 },
  ]},
  { id: "orchard-ladder", place: "orchard", text: "A picker waves from a ladder. They need a basket held for one minute and they will not take no from a stranger who is already looking up.", choices: [
    { id: "hold", label: "Hold the basket.", reply: "They toss you an extra apple and a thank-you that sounds like money. It is four dollars.", pay: 4, item: "Orchard apple" },
    { id: "pass", label: "Smile and keep walking.", reply: "Someone else grabs the basket. The rows go on without you.", pay: 0 },
  ]},
  { id: "orchard-quiet", place: "orchard", text: "Past the last row the orchard gets quiet. You can hear the road and nothing else.", choices: [
    { id: "sit", label: "Sit until your hands are cold.", reply: "You leave with a clear head and a leaf stuck to your sleeve.", item: "Orchard leaf" },
    { id: "back", label: "Turn around before you get lost.", reply: "The stand is still there. So are you. Good.", pay: 0 },
  ]},
  { id: "shore-shell", place: "shore", text: "The tide left a curl of shell and a coin worn almost smooth. Both of them shine.", choices: [
    { id: "shell", label: "Pocket the shell. Leave the coin for the next person.", reply: "The shell is warm from the sand. You like having it.", item: "Sea shell" },
    { id: "coin", label: "Take the coin. It's a dollar if you squint.", reply: "You squint. It's a dollar. The ocean does not send a receipt.", pay: 1 },
  ]},
  { id: "shore-wind", place: "shore", text: "The wind takes a scarf off a stranger and pins it to the wet sand at your feet.", choices: [
    { id: "return", label: "Catch them and give it back.", reply: "They laugh, embarrassed, and buy you a coffee from the cart by the steps.", pay: 4 },
    { id: "hold", label: "Hold it up until they see.", reply: "They jog over. The thank-you is enough.", pay: 0 },
  ]},
  { id: "shore-sit", place: "shore", text: "A flat rock faces the water. Nobody is using it. The city looks smaller from here, which was the point.", choices: [
    { id: "stay", label: "Sit until the next bus.", reply: "Your shoulders drop. You keep a smooth stone because your hand wants to.", item: "Smooth stone" },
    { id: "photo", label: "Look once and head back.", reply: "You looked. That's a visit. The wind agrees.", pay: 0 },
  ]},
  { id: "gym-towel", place: "gym", text: "The front desk is giving away a stack of thin towels with the gym's name stitched crooked.", choices: [
    { id: "take", label: "Take one. You'll actually use it.", reply: "It smells like detergent and effort. You own a gym towel now.", item: "Gym towel" },
    { id: "no", label: "Leave it. You brought your own plans.", reply: "You nod at the desk and find a bike that isn't squeaking.", pay: 0 },
  ]},
  { id: "gym-bike", place: "gym", text: "A bike in the back row is free. The person next to you is going too fast and grinning about it.", choices: [
    { id: "match", label: "Match them for ten minutes.", reply: "You don't win. You don't need to. They fist-bump you on the way out and the desk comps a day pass you already paid for.", pay: 3 },
    { id: "own", label: "Keep your own pace.", reply: "Your lungs burn in a way that feels like a decision. Good.", pay: 0 },
  ]},
  { id: "gym-form", place: "gym", text: "Someone asks if their squat looks wrong. They look genuinely worried, not performative.", choices: [
    { id: "help", label: "Show them the small fix.", reply: "They get it on the next try and insist on buying your water.", pay: 2 },
    { id: "shrug", label: "Say you're not a coach.", reply: "They nod and keep going, a little less sure. You wish you'd said the simple thing.", pay: 0 },
  ]},
  { id: "gym-song", place: "gym", text: "The radio plays the same song the café plays in the morning. For a second the gym smells like butter, which is impossible and nice.", choices: [
    { id: "smile", label: "Let it play and think about the people at work.", reply: "You finish the set lighter. The town is playing the same song in two rooms. You like that.", pay: 0 },
    { id: "focus", label: "Put your head down and count reps.", reply: "The count is clean. The song ends without you.", pay: 0 },
  ]},
  { id: "mall-pretzel", place: "mall", text: "The pretzel place hands you the wrong order and tells you to keep it because the line is a problem they created.", choices: [
    { id: "keep", label: "Keep it and say thank you.", reply: "Salt on your sleeve. Free food. A very mall kind of luck.", pay: 3, item: "Pretzel napkin" },
    { id: "right", label: "Wait for the one you asked for.", reply: "They get it right the second time. You lose ten minutes and gain accuracy.", pay: 0 },
  ]},
  { id: "mall-fountain", place: "mall", text: "The fountain is full of coins and one very confident child making wishes out loud.", choices: [
    { id: "wish", label: "Toss in a coin and don't say the wish.", reply: "The child approves of your technique. You are down a dollar and up a secret.", pay: -1 },
    { id: "watch", label: "Watch and move on.", reply: "The wishes are mostly about dogs. The mall can be gentle.", pay: 0 },
  ]},
  { id: "mall-window", place: "mall", text: "A shop window has a small plant with a handwritten price. It looks like it wants a person.", choices: [
    { id: "buy", label: "Buy it. Name it later.", reply: "You carry a fern through the food court like it is a date. You own a plant.", pay: -8, item: "Mall fern" },
    { id: "wave", label: "Wish it luck and keep walking.", reply: "Someone else will name it. You hope they pick a good one.", pay: 0 },
  ]},
  { id: "mall-lost", place: "mall", text: "A teenager is trying to find the bus stop and has been given three different directions by three confident adults.", choices: [
    { id: "walk", label: "Walk them to the right door.", reply: "They make the bus. Their mom, on the phone, tells you you're a saint. You are mostly just local.", pay: 0 },
    { id: "point", label: "Point and hope.", reply: "They thank you and turn the wrong way anyway. You consider going after them, and don't.", pay: 0 },
  ]},
  { id: "laundry-quarter", place: "laundromat", text: "Your usual machine is free. Someone left a quarter on the lid, and the TV is showing a weather map with no sound.", choices: [
    { id: "use", label: "Use the quarter and start a load.", reply: "The machine kicks in. You sit with the weather and the warm room.", pay: 0, item: "Warm towel" },
    { id: "leave-quarter", label: "Leave the quarter for the next person.", reply: "You wash nothing and feel oddly decent about a coin.", pay: 0 },
  ]},
  { id: "laundry-mixup", place: "laundromat", text: "A basket by the folding table has a blue shirt that is not yours, and a note that just says 'if this is yours, it's clean.'", choices: [
    { id: "fold", label: "Fold it and leave it on the counter.", reply: "Someone will be relieved. You leave before they arrive.", pay: 0 },
    { id: "ignore", label: "Keep to your own basket.", reply: "The shirt stays where it is. Not your problem, and not your blue.", pay: 0 },
  ]},
  { id: "dinner-table", place: "italian", text: "The host points you at a two-top by the kitchen door. The special is tomato, basil, and whatever the pot has been doing since noon.", choices: [
    { id: "special", label: "Order the special.", reply: "It tastes like someone cared about the pot. You leave the tip that says so.", pay: -16, item: "Casa Viola receipt" },
    { id: "bread", label: "Just bread and a seat for a while.", reply: "The bread is warm and the room lets you stay. You pay for the chair you used.", pay: -6 },
  ]},
  { id: "dinner-window", place: "italian", text: "A couple by the window is celebrating something quiet. The server asks if you want the corner, away from them.", choices: [
    { id: "corner", label: "Take the corner and let them have the window.", reply: "You eat where you can hear the kitchen and not the toast. It is a good seat.", pay: -12 },
    { id: "bar", label: "Sit at the counter and watch the pasta water.", reply: "The cook nods once. You pay for a plate and the nod.", pay: -14 },
  ]},
  { id: "dome-wait", place: "observatory", text: "The lobby is dim until the show. A brass rail and a stack of star charts are the whole welcome.", choices: [
    { id: "chart", label: "Take a chart and wait for the dome.", reply: "You learn one constellation you will forget the name of and remember the shape.", item: "Star chart" },
    { id: "rail", label: "Stand at the rail and watch the hill go dark.", reply: "The town lights come on below you. That is the show, before the show.", pay: 0 },
  ]},
  { id: "theater-stub", place: "theater", text: "The kid at the counter says the 7:10 is short a person and the seat is paid for by someone who didn't show.", choices: [
    { id: "sit", label: "Take the seat.", reply: "The movie is gentle and a little sad. You keep the stub.", item: "Ticket stub", pay: 0 },
    { id: "pay", label: "Pay for your own and sit somewhere else.", reply: "You like choosing the seat. The stub is still yours.", pay: -8, item: "Ticket stub" },
  ]},
  { id: "theater-trailer", place: "theater", text: "The trailers are too loud and the person beside you is laughing at the wrong parts, in a way that makes them the right parts.", choices: [
    { id: "laugh", label: "Laugh with them.", reply: "You don't exchange names. You exchange the best bad joke in the trailer. You leave in a better mood.", pay: 0 },
    { id: "shh", label: "Keep your eyes on the screen.", reply: "The movie is fine. The room is a room. You got what you came for.", pay: 0 },
  ]},
  { id: "theater-snack", place: "theater", text: "Your popcorn is mostly seeds. The counter offers a fresh one if you say something, and a shrug if you don't.", choices: [
    { id: "ask", label: "Ask, kindly.", reply: "They swap it and throw in a handful of chocolate like an apology. You accept the apology.", pay: 2 },
    { id: "eat", label: "Eat the seeds. It's still popcorn.", reply: "It is, technically. You survive the credits.", pay: 0 },
  ]},
  { id: "cafe-window", place: "cafe", text: "You're on the customer side for once. The window seat is open and the case still has the good rolls.", choices: [
    { id: "roll", label: "Buy a roll and sit like a person.", reply: "It tastes like the kitchen you know, from the other side. You leave a tip that feels like a joke between coworkers.", pay: -4 },
    { id: "hello", label: "Say hello to whoever is on bar and don't stay.", reply: "They look surprised and glad. You don't make them work harder.", pay: 0 },
  ]},
  { id: "cafe-note", place: "cafe", text: "A note on the community board is looking for a morning walking partner by the river. No name, just a time.", choices: [
    { id: "tear", label: "Take the number down.", reply: "You might never call. You like having the option.", item: "Walking-partner note" },
    { id: "leave", label: "Leave it for someone who needs it more.", reply: "The board stays useful. You walk home anyway.", pay: 0 },
  ]},
  {
    id: "vera-romance",
    place: "gym",
    requires: "vera",
    speaker: "vera",
    expr: "neutral",
    romance: true,
    text: "The gym is down to the two of you and a bike that isn't squeaking. Vera rests a hand on the rack and doesn't look away.",
    choices: [
      { id: "us", label: "Tell her you come at this hour because she's here.", reply: "She exhales, almost a laugh. \"Then keep coming. I'll save the honest critiques for you.\"", who: "vera", delta: 2, flirt: true },
      { id: "walk", label: "Ask her to walk you as far as the corner.", reply: "\"Corner's fine.\" She grabs her towel. \"Don't make it a speech. I might say yes to the next block too.\"", who: "vera", delta: 1, flirt: true },
    ],
  },
  {
    id: "lucia-romance",
    place: "park",
    requires: "lucia",
    speaker: "lucia",
    expr: "happy",
    romance: true,
    text: "Lucia has the blue bench and a paper cup of something that smells like orange. She pats the wood beside her like the invitation was never in doubt.",
    choices: [
      { id: "sit", label: "Sit close. Tell her the blue is your favorite thing in the park.", reply: "She laughs into her sleeve. \"Then I will never wear another color here. Come closer. The cup is for sharing.\"", who: "lucia", delta: 2, flirt: true },
      { id: "dinner", label: "Ask if the sauce offer still stands, and if you can stay after.", reply: "\"It stands.\" Her ears tip forward. \"Stay. My kid is asleep by eight. The second hour is ours.\"", who: "lucia", delta: 2, flirt: true },
    ],
  },
  {
    id: "wren-romance-out",
    place: "library",
    requires: "wren",
    speaker: "wren",
    expr: "happy",
    romance: true,
    text: "The archive desk is empty except for Wren. She has saved the chair that faces her, and she is pretending she didn't.",
    choices: [
      { id: "chair", label: "Take the chair. Tell her you hoped it was saved.", reply: "\"It was.\" She says it to the notebook, then to you. \"I do that now. For you.\"", who: "wren", delta: 2, flirt: true },
    ],
  },
  {
    id: "saoirse-romance-out",
    place: "lantern",
    requires: "saoirse",
    speaker: "saoirse",
    expr: "happy",
    romance: true,
    text: "Saoirse finds you before the lights go down. The joke she usually leads with doesn't show up.",
    choices: [
      { id: "after", label: "Ask her to leave with you when the set is over.", reply: "\"Yeah.\" She hooks a finger in your sleeve, light. \"I'll skip the encore.\"", who: "saoirse", delta: 2, flirt: true },
    ],
  },
];

export function outingsFor(place: string): OutingEvent[] {
  return OUTINGS.filter((event) => event.place === place);
}

export function outingById(id: string): OutingEvent | undefined {
  return OUTINGS.find((event) => event.id === id);
}
