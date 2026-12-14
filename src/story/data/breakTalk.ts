import type { Bond } from "../types";
import { voiceKey } from "./bonds";

export type BreakChoice = { id: string; label: string; delta: number; flirt?: boolean; reply: string };

export type BreakTalk = {
  scene: string;
  line: string;
  choices: BreakChoice[];
};

const OPEN: Record<string, string> = {
  acquaintance: "She takes the chair across from you and pushes a roll over like it's the most ordinary kindness.",
  friend: "She kicks the other chair out for you and steals one of your fries from a bag you didn't know she packed.",
  close: "She sits close enough that your knees bump, and she doesn't move them.",
  best: "She looks tired in the good way, and the first thing she does is check that you actually sat down.",
  flirty: "She leans on the table and watches you like the break is the best part of the shift.",
  exclusive: "She hooks a foot around your chair and pulls it an inch closer.",
  dating: "She brought soup again. She pretends it was extra. It has your name on the lid.",
  lover: "She kisses your cheek before she sits, quick, like the break room is allowed to know.",
  soulmate: "She sits beside you instead of across, and the room gets quieter.",
};

const TOPICS: { line: string; choices: BreakChoice[] }[] = [
  {
    line: "I'm testing a brown-butter roll. Tell me if the salt is too proud. My grandma would have said so, and she was never gentle about salt.",
    choices: [
      { id: "salt", label: "The salt is right. It tastes like you paid attention.", delta: 2, reply: "She grins into her sleeve. Then it stays. I'm writing that down before I talk myself out of it." },
      { id: "good", label: "It's good. I'd put it in the case.", delta: 1, reply: "High praise from the person who has to sell it. I'll take it." },
      { id: "off", label: "It's a little much.", delta: -1, reply: "She nods, not offended, just recalculating. Okay. Less proud. More butter." },
    ],
  },
  {
    line: "The north road smells like apples already. My family used to pile into a green van and sing the whole way. I still know the harmony nobody asked for.",
    choices: [
      { id: "sing", label: "Sing me the harmony. I want the real version.", delta: 2, reply: "She does, under her breath, and laughs when she misses the note. That's the one. The van always forgave it." },
      { id: "go", label: "We should go when the orchard is open.", delta: 1, reply: "I'd like that. I'll bring a blanket and too much cider." },
      { id: "us", label: "Save me a seat in that van. I'm asking.", delta: 1, flirt: true, reply: "She goes quiet, then warm. There's a seat. It's next to me." },
    ],
  },
  {
    line: "Four brothers, two sisters, and a group chat that never sleeps. I love them. I also hide cookies on top of the fridge like I'm in witness protection.",
    choices: [
      { id: "who", label: "Tell me about the baby who's six foot two.", delta: 2, reply: "She laughs. He calls me from the grocery store to ask which apples. Every time. I don't even mind." },
      { id: "hide", label: "Your secret is safe. I won't file a report.", delta: 1, reply: "Good. The case doesn't need to know about the top of the fridge." },
      { id: "much", label: "Big families sound exhausting.", delta: -1, reply: "Sometimes. She picks at the roll. They're still mine, though." },
    ],
  },
  {
    line: "Dana leaves the radio on the old station. I pretend I don't know the words. I know all the words. Don't tell the morning rush.",
    choices: [
      { id: "words", label: "Sing the chorus. I'll cover for you if someone walks in.", delta: 2, reply: "She sings one line, badly on purpose, then the real one. Okay. You're a good cover." },
      { id: "station", label: "That station is the town, somehow.", delta: 1, reply: "It is. Every diner and every car at the light. I like that we all hear the same thing." },
      { id: "off", label: "We could just turn it off.", delta: -1, reply: "We could. She doesn't. I like the noise. It makes the quiet later mean something." },
    ],
  },
  {
    line: "This town is small enough that the bus driver knows my order and big enough that I can still get lost by the river. I like both of those.",
    choices: [
      { id: "river", label: "Get lost with me down there sometime. On purpose.", delta: 1, flirt: true, reply: "On purpose. She smiles at the table. Yeah. I want the long way." },
      { id: "like", label: "I like it here more than I expected to.", delta: 2, reply: "Good. Stay, then. The town's better when you say things like that." },
      { id: "small", label: "Small towns make me restless.", delta: -1, reply: "She nods. Then walk to the river when it gets like that. I'll tell you which bench doesn't wobble." },
    ],
  },
  {
    line: "You've got flour on your cheek and you've had it since the first tray. I'm deciding whether to tell you or let you serve the whole town like that.",
    choices: [
      { id: "tell", label: "Tell me. And then tell me what else you've been deciding.", delta: 2, reply: "She wipes it with her thumb, gentle. I've decided I like working next to you. That's the whole list so far." },
      { id: "leave", label: "Leave it. It's a look.", delta: 1, reply: "It's a look. She snorts. A very café look. Okay, famous person." },
      { id: "you", label: "You've got some on your nose. We're even.", delta: 1, flirt: true, reply: "She crosses her eyes trying to see it. Then we're a pair. I can live with that." },
    ],
  },
  {
    line: "Some nights I count the savings jar and the bakery feels far away. Then I come in here and the ovens are warm and I remember I already know how to do the hard part.",
    choices: [
      { id: "here", label: "The hard part is already yours. I'm not going anywhere.", delta: 2, reply: "She looks at you for a long second. Okay. Then I'll stop apologizing for wanting it." },
      { id: "jar", label: "Count it out loud next time. I'll sit with you.", delta: 1, reply: "I'd like that. Numbers are less sharp when somebody else is in the room." },
      { id: "worry", label: "Worrying doesn't bake anything.", delta: -1, reply: "I know. She folds the napkin smaller. I still do it. I'm working on it." },
    ],
  },
  {
    line: "Enough about the jar. What do you actually want, when you're not on the bar? Not the polite answer. The one you'd tell me in this room.",
    choices: [
      { id: "you", label: "Right now I want more days that end up here, with you.", delta: 1, flirt: true, reply: "She doesn't joke. Then we'll keep making those days. I'm good at schedules." },
      { id: "quiet", label: "A quiet evening and someone who asks, the way you just did.", delta: 2, reply: "Then I'll keep asking. You don't have to have a grand plan. I like the real one." },
      { id: "work", label: "Mostly I want the shift to be over.", delta: 0, reply: "Fair. She bumps your foot under the table. Then finish the last three and go be a person." },
    ],
  },
];

export function breakTalkFor(bond: Bond, salt: number): BreakTalk {
  const key = voiceKey(bond);
  const topic = TOPICS[((salt % TOPICS.length) + TOPICS.length) % TOPICS.length];
  return {
    scene: OPEN[key] ?? OPEN.acquaintance,
    line: topic.line,
    choices: topic.choices,
  };
}
