import type { Expr } from "../../game/scene";
import type { PersonId } from "../types";

/**
 * One of these is rolled at the start of every shift.
 * `requires` keeps a person-specific event off the list until that person is around.
 */

export type WorkChoice = {
  id: string;
  label: string;
  reply: string;
  delta?: number;
  /** Who the delta lands on. Defaults to `speaker` or Marlowe. */
  who?: PersonId;
  flirt?: boolean;
  pay?: number;
};

export type WorkEvent = {
  id: string;
  text: string;
  /** Marlowe must be on the bake, or this person must already be met and in the café. */
  requires?: "marlowe" | "wren" | "saoirse" | "vera" | "lucia";
  speaker?: "marlowe" | "wren" | "saoirse" | "vera" | "lucia";
  /** Only rolls once that person is on the romance track. */
  romance?: boolean;
  expr?: Expr;
  choices: WorkChoice[];
};

export const WORK_EVENTS: WorkEvent[] = [
  {
    id: "rush",
    text: "The door barely shuts between customers. Three drinks, then five, then a line that reaches the pastry case. Dana would call it a good problem. Your hands are the ones in it.",
    choices: [
      { id: "steady", label: "Call the order back, then make them one at a time.", reply: "The line grumbles once and then settles. You don't drop a cup. The tip jar is heavier when it thins out.", pay: 8 },
      { id: "rush-it", label: "Go faster than the machine wants.", reply: "You get ahead for a minute. Then a latte comes back. The redo eats the time you saved.", pay: 0 },
    ],
  },
  {
    id: "odd-order",
    text: "A regular leans on the counter. \"Something warm. Not sweet. Not what I got yesterday. You pick.\"",
    requires: "marlowe",
    speaker: "marlowe",
    expr: "neutral",
    choices: [
      { id: "ask", label: "Ask Marlowe what they drank last time.", reply: "She doesn't look up from the tray. \"Black tea, orange peel, no honey. They'll pretend they thought of it.\" They do. She bumps your shoulder on the way back to the oven.", who: "marlowe", delta: 2 },
      { id: "guess", label: "Guess, and hope.", reply: "They drink it. They don't complain. They also don't come back to the counter to talk. Close enough.", who: "marlowe", delta: 0 },
    ],
  },
  {
    id: "spill",
    text: "A cup tips at the pass. Oat milk runs under the register and toward a customer's bag. The customer freezes.",
    requires: "marlowe",
    speaker: "marlowe",
    expr: "awkward",
    choices: [
      { id: "clean", label: "Towels first. Apologize second. Remake it yourself.", reply: "Marlowe is already there with a dry towel. \"You're good in a mess,\" she says, quiet, like she means the rest of you too.", who: "marlowe", delta: 2 },
      { id: "blame", label: "Tell them they set it too close to the edge.", reply: "They leave the remake on the counter. Marlowe doesn't say anything until the door shuts. \"We don't do that.\"", who: "marlowe", delta: -1 },
    ],
  },
  {
    id: "machine",
    text: "The espresso machine clicks, sighs, and stops pulling. The woman at the front of the line checks her watch.",
    requires: "marlowe",
    speaker: "marlowe",
    expr: "neutral",
    choices: [
      { id: "together", label: "Ask Marlowe to walk you through it.", reply: "She wipes her paws and talks you through the steam wand like she's done it a hundred times, because she has. It hisses back to life. \"See? You had it.\"", who: "marlowe", delta: 2 },
      { id: "wait", label: "Tell the line it'll be a few minutes and wait.", reply: "Two people leave. The machine comes back on its own, which feels like luck and not like skill.", pay: 0 },
    ],
  },
  {
    id: "recipe",
    text: "Marlowe slides a small plate across the pass. One corner of something new, still warm, sugar just catching. \"Tell me the truth. My grandma isn't here to do it.\"",
    requires: "marlowe",
    speaker: "marlowe",
    expr: "happy",
    choices: [
      { id: "truth", label: "The orange is louder than the cinnamon. I'd order it.", reply: "She grins like you handed her the bakery. \"Louder. Okay. I can work with louder.\"", who: "marlowe", delta: 2 },
      { id: "sweet", label: "It's good. Don't change a thing.", reply: "She looks pleased and a little unconvinced. \"You can say the real note next time. I'll still feed you.\"", who: "marlowe", delta: 1 },
      { id: "flirt", label: "I'd come in on my day off for this. And for you.", reply: "Flour dusts her cheek when she laughs. \"Day off. Dangerous offer. I'm keeping it.\"", who: "marlowe", delta: 1, flirt: true },
    ],
  },
  {
    id: "tip",
    text: "A man in a paint-spattered jacket leaves a twenty and won't take change. \"The short one in the apron saved my morning,\" he says, and he means the cup, and he also waved at the kitchen.",
    requires: "marlowe",
    speaker: "marlowe",
    expr: "happy",
    choices: [
      { id: "split", label: "Split it with Marlowe.", reply: "She tries to push her half back and then keeps it when you don't let her. \"Okay. Partners.\" She says it like she might mean more than the twenty.", who: "marlowe", delta: 2, pay: 10 },
      { id: "keep", label: "Drop the whole thing in the jar.", reply: "The jar looks better. Marlowe saw the bill. She doesn't mention it.", who: "marlowe", delta: 0, pay: 20 },
    ],
  },
  {
    id: "quiet",
    text: "For ten minutes nobody comes in. The radio is low. Marlowe leans on the pass with flour on one wrist and nowhere she has to be.",
    requires: "marlowe",
    speaker: "marlowe",
    expr: "happy",
    choices: [
      { id: "day", label: "Ask how she's actually doing, not the baker answer.", reply: "She tells you about the jar, and about wanting one quiet person. She looks at you when she says person.", who: "marlowe", delta: 2 },
      { id: "work", label: "Use the lull to restock and let it pass.", reply: "The cups get stacked. The quiet gets used up. She's a little farther away when the bell rings again.", who: "marlowe", delta: 0 },
      { id: "stay", label: "Tell her you like the café better when it's just the two of you.", reply: "\"Don't say that where Dana can hear it,\" she says, and she is smiling with her whole face.", who: "marlowe", delta: 1, flirt: true },
    ],
  },
  {
    id: "wren-visit",
    text: "Wren takes the corner booth without ordering yet. She watches the line, then you, and turns her notebook so the empty page faces the room.",
    requires: "wren",
    speaker: "wren",
    expr: "neutral",
    choices: [
      { id: "seat", label: "Honey matcha, and a minute at the booth when the line breaks.", reply: "She nods like you answered a question she hadn't asked out loud. \"I'll save the seat facing the door.\"", who: "wren", delta: 2 },
      { id: "cup", label: "Just the drink. You're on the clock.", reply: "\"Of course.\" She means it. She also goes back to the page a little sooner than she has to.", who: "wren", delta: 0 },
      { id: "later", label: "Tell her you've been hoping she'd come in on a day you're working.", reply: "The feathers by her ears lift. \"Then I'll stop pretending I didn't check the schedule.\"", who: "wren", delta: 1, flirt: true },
    ],
  },
  {
    id: "saoirse-visit",
    text: "Saoirse claims the end stool, ukulele against her knee, and waits until you look up. \"Don't say nice. I'm not even playing. I just wanted the stool.\"",
    requires: "saoirse",
    speaker: "saoirse",
    expr: "happy",
    choices: [
      { id: "stool", label: "The stool is yours. Chili mocha when I can breathe.", reply: "\"See, you can be smooth and useful.\" Her tail starts up again.", who: "saoirse", delta: 2 },
      { id: "busy", label: "Give her the drink and get back to the tickets.", reply: "She takes it. \"Duty. I respect it. I don't love it.\"", who: "saoirse", delta: 0 },
      { id: "stay", label: "Ask her to still be here when you clock out.", reply: "She looks at the door, then at you, and the joke drops out of her voice. \"Yeah. I can do that.\"", who: "saoirse", delta: 1, flirt: true },
    ],
  },
  {
    id: "short",
    text: "The honey cookies are gone and a kid is staring at the empty tray like it personally betrayed him. His dad is already apologizing to the air.",
    requires: "marlowe",
    speaker: "marlowe",
    expr: "neutral",
    choices: [
      { id: "cover", label: "Offer the broken roll from the side rack, on you.", reply: "The kid takes it with both hands. Marlowe mouths \"that was mine\" and then, softer, \"good call.\"", who: "marlowe", delta: 2, pay: -2 },
      { id: "sorry", label: "Say you're out, clearly, and move the line on.", reply: "Honest, and a little flat. The dad nods. Marlowe puts a fresh tray in harder than she needs to.", who: "marlowe", delta: -1 },
    ],
  },
  {
    id: "cocoa",
    text: "A woman orders a hot cocoa for a stuffed rabbit she has set on the counter \"so he can see the foam.\" She is completely serious. The rabbit is wearing a scarf.",
    choices: [
      { id: "rabbit", label: "Make the cocoa, and a smaller cup for the rabbit.", reply: "She laughs until she has to sit down. The tip is two dollars and a drawing of you with antlers. You keep the drawing.", pay: 6 },
      { id: "one", label: "One cocoa. The rabbit can share.", reply: "\"He doesn't like to share,\" she says, but she pays and she isn't unkind about it.", pay: 2 },
    ],
  },
  {
    id: "milk",
    text: "You hand over an oat latte. \"I said dairy,\" the customer says, already tired. The cup is full. The line is listening.",
    choices: [
      { id: "remake", label: "Remake it before they finish the sentence.", reply: "The second cup is right. They thank you like people do when they expected a fight and didn't get one.", pay: 0 },
      { id: "argue", label: "Tell them oat was the better call.", reply: "They take the remake anyway, from the next person who offers. The line got longer while you were right.", pay: 0 },
    ],
  },
  {
    id: "dana-floor",
    text: "Dana comes through the side door with the order clipboard and stays. She watches one ticket from start to finish without commenting.",
    choices: [
      { id: "walk", label: "Walk her through what you're doing while you do it.", reply: "She nods at the parts that matter. \"Good. I can leave the clipboard. You already know the morning.\"", who: "dana", delta: 2 },
      { id: "brief", label: "Give her a short hello and keep the line moving.", reply: "\"That's fine. I'll get the rest from the drawer.\" She means it. She also didn't get a conversation.", who: "dana", delta: 1 },
      { id: "later", label: "Ask if it can wait until the rush dies.", reply: "\"It can.\" She tucks the clipboard under her arm. The warmth leaves the sentence.", who: "dana", delta: -1 },
    ],
  },
  {
    id: "name",
    text: "A regular you have served twice says your name before you say theirs. They order \"the usual\" and trust you to know it.",
    requires: "marlowe",
    speaker: "marlowe",
    expr: "happy",
    choices: [
      { id: "know", label: "Make the usual, and use their name back.", reply: "They light up. From the kitchen Marlowe says, \"You keep people. I like that about you.\"", who: "marlowe", delta: 2, pay: 4 },
      { id: "ask", label: "Ask them to remind you.", reply: "They do, kindly. The drink is fine. The moment is smaller than it could have been.", who: "marlowe", delta: 0 },
    ],
  },
  {
    id: "flicker",
    text: "The lights dip. The machine complains. Half the café looks at the ceiling, then at you, like you are in charge of the grid.",
    choices: [
      { id: "stay", label: "Keep going on the tickets you can finish by hand.", reply: "Pour-overs and tea. People stay. Somebody calls you unflappable, which you will pretend you didn't enjoy.", pay: 6 },
      { id: "pause", label: "Pause orders until the lights settle.", reply: "Safe. A few people check their phones and drift out. The lights come back embarrassed.", pay: 0 },
    ],
  },
  {
    id: "burn",
    text: "Marlowe hisses and shakes one paw. The tray is on the rack, darker at the edge than she wanted. She hates letting a batch go wrong more than she hates the burn.",
    requires: "marlowe",
    speaker: "marlowe",
    expr: "awkward",
    choices: [
      { id: "ice", label: "Get ice, and ask what she was rushing toward.", reply: "\"The morning. I hate being the reason it stumbles.\" She lets you hold the ice there. She doesn't joke her way out of it.", who: "marlowe", delta: 2 },
      { id: "careful", label: "Tell her she should be more careful.", reply: "\"You sound like my mom.\" She says it lightly. She also turns back to the oven a little smaller.", who: "marlowe", delta: -1 },
      { id: "stay-close", label: "Tell her you've got the bar, and she doesn't have to be fine yet.", reply: "She looks at you for a long second. \"Okay. Then I won't be, for a minute.\"", who: "marlowe", delta: 1, flirt: true },
    ],
  },
  {
    id: "marlowe-romance",
    text: "The line dies for a minute. Marlowe leans on the pass, flour on one wrist, and looks at you like the café is not the point.",
    requires: "marlowe",
    speaker: "marlowe",
    expr: "happy",
    romance: true,
    choices: [
      { id: "stay", label: "Tell her you've been waiting for a quiet minute with her.", reply: "She doesn't joke. \"Then we have one. Don't spend it on the cups.\"", who: "marlowe", delta: 2, flirt: true },
      { id: "later", label: "Ask her to walk you out after close.", reply: "\"Yes.\" She says it like she already decided. \"I'll bring the soup. You bring you.\"", who: "marlowe", delta: 2, flirt: true },
    ],
  },
  {
    id: "wren-romance",
    text: "Wren has the corner booth and an empty cup. She turns the notebook so the blank page faces you, which is as close as she gets to asking.",
    requires: "wren",
    speaker: "wren",
    expr: "happy",
    romance: true,
    choices: [
      { id: "sit", label: "Sit. Tell her you came over because it was her.", reply: "The feathers by her ears lift. \"Then I'm glad I left the page blank.\"", who: "wren", delta: 2, flirt: true },
      { id: "later", label: "Ask if she'll still be here when you clock out.", reply: "\"I can be.\" She says it quietly, like a promise she intends to keep.", who: "wren", delta: 1, flirt: true },
    ],
  },
  {
    id: "saoirse-romance",
    text: "Saoirse takes the end stool and doesn't order. She just watches you work and lets the joke stay in her pocket.",
    requires: "saoirse",
    speaker: "saoirse",
    expr: "happy",
    romance: true,
    choices: [
      { id: "after", label: "Tell her to stay until you're off the clock.", reply: "\"Bossy.\" Her ears tip. \"I like it. I'll stay.\"", who: "saoirse", delta: 2, flirt: true },
      { id: "song", label: "Ask for the quiet song, just for you, after close.", reply: "She nods, no grin yet. \"Yeah. That one. I'll wait.\"", who: "saoirse", delta: 2, flirt: true },
    ],
  },
];

export function workEventById(id: string): WorkEvent | undefined {
  return WORK_EVENTS.find((event) => event.id === id);
}
