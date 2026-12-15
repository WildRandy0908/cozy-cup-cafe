import type { PersonId } from "../types";

/** What the player can try while someone is over. Flirt and move need the romance track. */
export type HangoutAction = "chat" | "activity" | "flirt" | "move";

export type HangoutEnding = "stay" | "leave" | "early";

type Lines = {
  /** Button text for "do an activity", specific to this person. */
  activity: string;
  /** Two success lines per action. The round number picks one, so repeats do not read the same. */
  win: Record<HangoutAction, [string, string]>;
  lose: Record<HangoutAction, string>;
  end: Record<HangoutEnding, string>;
};

export type HangoutWho = Extract<PersonId, "marlowe" | "wren" | "saoirse" | "vera" | "lucia">;

const LINES: Record<HangoutWho, Lines> = {
  marlowe: {
    activity: "Bake something together",
    win: {
      chat: [
        "She tells you about the apartment listing she keeps reopening. You tell her to book the viewing. She says she will, and she sounds like she means it.",
        "She does her impression of Dana counting the till. You laugh until your side hurts, and she looks pleased with herself.",
      ],
      activity: [
        "You roll the dough badly and she fixes your hands without making it feel like a correction. The kitchen smells like butter.",
        "The first tray comes out lopsided. She eats the ugly one first and says it is the best one.",
      ],
      flirt: [
        "You tell her flour suits her. She flicks some at you and does not look away afterward.",
        "She says you are not subtle. Then she stays exactly where she is.",
      ],
      move: [
        "You reach for her hand. She takes yours before you finish the thought. Okay, she says. Yes.",
        "You lean in and she meets you halfway, one hand still dusted with flour.",
      ],
    },
    lose: {
      chat: "You ask about money and she answers in one word. The tin sits between you, quiet.",
      activity: "You burn the edges of the tray. She laughs, the polite kind, and cleans up without asking for another try.",
      flirt: "She raises an eyebrow. That one needed more build up. She reaches for her tea and puts the distance back.",
      move: "You lean in and she turns her head, gently. Not yet. She squeezes your hand once so it does not sting, and it stings anyway.",
    },
    end: {
      stay: "It is late and the lamp is the only light. I don't want to walk home yet, she says. Can I stay? You say yes, and you turn the lamp down.",
      leave: "She gathers the empty tin and her coat. This was good. Text me when you're up. The door clicks shut behind her.",
      early: "She stands and brushes flour from her sleeve. I think I should go. She does not meet your eyes at the door.",
    },
  },
  wren: {
    activity: "Read to each other",
    win: {
      chat: [
        "She asks what you were like as a kid and listens to the whole answer. When you finish she says, I would have liked that version of you too.",
        "She tells you what Pip asked her about tonight. She is smiling before she reaches the end.",
      ],
      activity: [
        "You take turns reading from her notebook. Her voice goes slow and careful, and the room goes with it.",
        "You find a margin note you both like and spend a long while deciding who wrote it. She has stopped checking the time.",
      ],
      flirt: [
        "You tell her she says words like they are fragile. She looks at her hands. Then she says yours back, carefully.",
        "You say you like it when she gets quiet and chooses. She goes pink and does not take it back.",
      ],
      move: [
        "You put your hand near hers on the cushion. She turns hers over. That is the whole answer, and it is enough.",
        "You ask if you can kiss her. She says yes, in a whisper, like she wrote it first.",
      ],
    },
    lose: {
      chat: "You ask about the library and she answers politely. She hugs the notebook a little tighter.",
      activity: "You pick a book she has strong feelings about, and not the good kind. She is gracious about it, which is worse.",
      flirt: "She searches for a reply and does not find one. I'm sorry. I'm not sure what to do with that yet.",
      move: "You lean in and she pulls back, startled. Too fast, she says. I need slower. Her eyes are bright and unhappy.",
    },
    end: {
      stay: "She does not go for her coat. Could I stay? I would like to see what the morning looks like here. You tell her she can.",
      leave: "She stands and straightens the cushion she used. Thank you for tonight. I'll text you from the bus. She means it.",
      early: "She is already holding the notebook against her chest. I think I should go. I'm sorry. Please don't walk me down.",
    },
  },
  saoirse: {
    activity: "Trade songs",
    win: {
      chat: [
        "She tells you about the worst gig she ever played, a laundromat with no outlets. She does every voice.",
        "She asks what you would do if nobody needed anything from you for a week. She really waits for the answer.",
      ],
      activity: [
        "She plays you half a song and asks you to finish the line. Yours is clumsy and she keeps it anyway.",
        "You find two chords that work together and she plays them until they stop being new. The room keeps the sound.",
      ],
      flirt: [
        "You tell her the room sounds better with her in it. She grins and plays one chord, just for you.",
        "She says you are trouble. She says it like a request.",
      ],
      move: [
        "You take the ukulele out of her hands and set it aside. She raises her hands, laughing, and then leans in.",
        "You say you want to kiss her. She says, finally, and does not wait for you to cross the room.",
      ],
    },
    lose: {
      chat: "You ask what she is planning next and she shrugs. It feels like asking a bird for its address.",
      activity: "Your line lands wrong and she stops playing. She is nice about it. She also puts the ukulele back in its case.",
      flirt: "She laughs, and it is not unkind, but it is not an answer. She starts tuning a string that was already in tune.",
      move: "You reach for her and she steps out of it. I like you, she says. I'm not ready to like you like that tonight.",
    },
    end: {
      stay: "She leans her head against the couch and says, I don't want to leave the room yet. You say she doesn't have to.",
      leave: "She slings the ukulele over her shoulder. Best night I've had off the stage. Don't lose my number. She is gone in a quiet hurry.",
      early: "She is already zipping the case. Got to go. She does not say where. The door is closed before the sentence ends.",
    },
  },
  vera: {
    activity: "Run a short workout",
    win: {
      chat: [
        "She tells you about the lifter who tried to out-stubborn her last month. It is the longest story she has told you, and she tells it well.",
        "She admits she hates quiet apartments and then admits yours is not bad. That is high praise.",
      ],
      activity: [
        "She walks you through a few moves on the living room floor. Her hands correct your form. She does not apologize for it.",
        "You hold a plank together until you both give up. She calls it a draw and means it.",
      ],
      flirt: [
        "You say she makes it look easy. Don't flatter me, she says. Do it again, though.",
        "She catches you looking and does not look away. Take a picture, she says. It lasts longer.",
      ],
      move: [
        "You close the gap on the couch. She raises an eyebrow, then closes the rest herself.",
        "You say you want to kiss her. About time, she says.",
      ],
    },
    lose: {
      chat: "You ask something too personal too early. She gives you a flat look and a flat answer.",
      activity: "You strain something and she ends the session before you can pretend you didn't. Not a good look. She says so.",
      flirt: "That line did not work, and she tells you why, in order. It is almost useful.",
      move: "You lean in and she puts a hand flat on your chest. No. She says it calmly, and she means all of it.",
    },
    end: {
      stay: "She looks at the clock, then at you. I'm not driving home tonight, she says. You tell her where the spare toothbrush is.",
      leave: "She wraps the towel around her neck. Good night. It was fine. Better than fine. Don't tell anyone I said that.",
      early: "She is already picking up her bag. I'm out. Her voice is level, which is how you know.",
    },
  },
  lucia: {
    activity: "Cook together",
    win: {
      chat: [
        "She tells you about the kid's latest negotiation, a full argument for a second dessert. She does both sides.",
        "She asks about your family and then actually remembers the answer. Her hand stays on your sleeve for a moment.",
      ],
      activity: [
        "She puts you on garlic and herself on everything else. The pan hisses and she hums over it. The apartment smells like her kitchen now.",
        "You taste the sauce and she watches your face. Yes, she says. That is exactly the face I wanted.",
      ],
      flirt: [
        "You tell her the blue suits her more than the sauce does. She laughs, loudly, and steps closer anyway.",
        "She says you are dangerous in a kitchen. She is smiling when she says it.",
      ],
      move: [
        "You take the spoon from her hand and set it down. She takes your face in her hands before you can say a word.",
        "You ask if you can kiss her. Ask? she says. Then she answers without any words at all.",
      ],
    },
    lose: {
      chat: "You steer the talk toward her child and she goes still. It is not a subject for tonight. She stirs the sauce instead of answering.",
      activity: "You oversalt the pot. She tastes it, says nothing kind, and rescues it quietly. The mood does not come back.",
      flirt: "She laughs, but she steps back. Careful, she says. I am a mother first and a flirt second.",
      move: "You lean in and she touches your cheek and turns away. Not tonight, caro. Her smile is soft and her answer is not.",
    },
    end: {
      stay: "She looks at her phone. My sister has the kid until morning. She puts the phone face down. So. I think I will stay.",
      leave: "She wraps the blue bowl in the towel. I should be home before the kid wakes. Dinner again soon. I mean it. She kisses your cheek on the way out.",
      early: "She picks up her bowl and her coat without a word of the usual chatter. I think I should go home. Ciao.",
    },
  },
};

export function isHangoutWho(who: string): who is HangoutWho {
  return who in LINES;
}

export function activityLabel(who: string): string {
  return isHangoutWho(who) ? LINES[who].activity : "Do an activity";
}

export function hangoutLine(who: string, action: HangoutAction, ok: boolean, round: number): string {
  if (!isHangoutWho(who)) return "";
  const set = LINES[who];
  return ok ? set.win[action][round % 2] : set.lose[action];
}

export function hangoutEnding(who: string, ending: HangoutEnding): string {
  return isHangoutWho(who) ? LINES[who].end[ending] : "";
}

export const ACTION_LABEL: Record<HangoutAction, string> = {
  chat: "Chat",
  activity: "Do an activity",
  flirt: "Flirt",
  move: "Make a move",
};
