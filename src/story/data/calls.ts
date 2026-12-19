import type { PersonId } from "../types";

export type CallChoice = { id: string; label: string; delta: number; reply: string; flirt?: boolean };

export type CallScript = {
  narration: string;
  line: string;
  choices: CallChoice[];
  decline: string;
};

const CHAT: Record<PersonId, CallScript> = {
  marlowe: {
    narration: "You call Marlowe. The kitchen noise drops when she picks up, and you can hear her smiling through the phone ✨",
    line: "Hey! I'm up to my wrists in dough but I ALWAYS have time for you 🍞✨ Talk to me anyway!",
    decline: "I'm in the middle of a tray 😔 Call me when we've had more than a shift together!",
    choices: [
      { id: "day", label: "Tell her one good thing about your day.", delta: 1, reply: "She hums happily ✨ I like being the person you call for that 💕" },
      { id: "miss", label: "Say you wanted her voice, not a reason.", delta: 2, flirt: true, reply: "Oh 😳 Then stay on. I can stir with one hand 🥄" },
    ],
  },
  wren: {
    narration: "Wren answers on the second ring, quieter than the library around her. You can hear Pip chirping in the background 🐦",
    line: "Hi... 😊 I stepped into the stairwell. Pip thinks phone calls are events 🐦",
    decline: "I don't really do calls yet 😅 Text me, if that's all right... 😅",
    choices: [
      { id: "found", label: "Ask what she found today.", delta: 1, reply: "A margin note that just says 'still here.' I thought of you... 😊" },
      { id: "voice", label: "Tell her you like hearing her say your name.", delta: 2, flirt: true, reply: "She goes quiet, then says it carefully... 😳 There. That's the whole call I needed 📖" },
    ],
  },
  saoirse: {
    narration: "Saoirse picks up from somewhere with a low amp hum 🎸",
    line: "You called. I was going to text and then I didn't 🤷‍♀️ This is better.",
    decline: "I'm mid-soundcheck 🎸 Try me when we actually know each other.",
    choices: [
      { id: "song", label: "Ask how the new song is going.", delta: 1, reply: "Messy. Honest 🎸 I'll play you the line that isn't funny." },
      { id: "stay", label: "Ask her not to hang up yet.", delta: 2, flirt: true, reply: "She laughs once, soft 😏 Yeah. I can stay on the line." },
    ],
  },
  vera: {
    narration: "Vera answers like she had the phone in her hand already 💪",
    line: "Talk. I've got four minutes between sets 💪",
    decline: "I don't take calls from people I just met 💪 Come to the gym first.",
    choices: [
      { id: "shoulder", label: "Ask if the shoulder is still loud.", delta: 1, reply: "Honest answer: yes. I warmed it up. Thanks for asking 💪" },
      { id: "you", label: "Say four minutes with her is enough.", delta: 2, flirt: true, reply: "Don't get charming at the rack 💪 She pauses. Do it again tomorrow." },
    ],
  },
  lucia: {
    narration: "Lucia answers with a pot lid in the background and a hello that fills the room 🍝",
    line: "Ciao! 🍝 I have one hand free and the sauce does not care. Tell me something, amore!",
    decline: "We should sit on the bench before we start calling 🪑 I like a face first 😊",
    choices: [
      { id: "sauce", label: "Ask what is in the pot.", delta: 1, reply: "Tomato, garlic, and patience 🍝 I will save you a bowl!" },
      { id: "blue", label: "Tell her you called because you missed the blue bench.", delta: 2, flirt: true, reply: "Then come Thursday 💙 I will wear the blue one and pretend I did not plan it 😉" },
    ],
  },
  ellis: {
    narration: "Ellis answers on the first ring. A door closes behind him.",
    line: "Ward. If this is about the building, I have a minute.",
    decline: "Leave a message if it's not urgent. We'll talk when there's a reason.",
    choices: [
      { id: "fine", label: "The apartment is fine. You just wanted him to know.", delta: 1, reply: "Good. That's the call I like. Rent still lives in the app." },
      { id: "lock", label: "Ask about the laundry lock, briefly.", delta: 0, reply: "Fixed. The code is on the notice. Don't share it with the whole floor." },
    ],
  },
  dana: {
    narration: "Dana picks up from the cafe office. Paper shifts under her hand.",
    line: "I'm here. If the machine is down, say that first.",
    decline: "I'm with a vendor. Text me the short version.",
    choices: [
      { id: "clean", label: "The last shift was clean. You wanted her to hear it.", delta: 1, reply: "That's what I like. Keep doing the quiet competent thing." },
      { id: "schedule", label: "Ask if next week is the same shape.", delta: 1, reply: "I'll send it Sunday, same as always. You're on it." },
    ],
  },
  mom: {
    narration: "Your mom answers before the second ring, already mid-sentence with the television.",
    line: "You called. I turned it down. Are you eating?",
    decline: "Call me when you have a minute that isn't a drive-by. I want the real version.",
    choices: [
      { id: "ate", label: "You ate. The day was ordinary and fine.", delta: 1, reply: "Ordinary and fine is a gift. I love you. Call Sunday." },
      { id: "miss", label: "Say you called because you missed her.", delta: 2, reply: "I miss you too. That's enough. Go eat something anyway." },
    ],
  },
};

const HANGOUT: Partial<Record<PersonId, CallScript>> = {
  marlowe: {
    narration: "Marlowe shows up with a tin and flour on one sleeve ✨ She takes the chair in the living room like she has been here before 🍞✨",
    line: "I brought the corner pieces! Your apartment smells like rain 🌧️ I like it 💕",
    decline: "Not yet 😔 I want to know you better before I take my shoes off in your kitchen 🍞✨",
    choices: [
      { id: "tin", label: "Split the tin and ask about the bakery window.", delta: 2, reply: "She talks until the tin is empty ✨ The apartment feels less like a stopover 💕" },
      { id: "close", label: "Sit nearer than the second chair.", delta: 2, flirt: true, reply: "She doesn't move away 💕 This is a good room to be quiet in ✨" },
    ],
  },
  wren: {
    narration: "Wren stands in the living room doorway with her notebook hugged to her chest 😊 then chooses the quietest chair 📖",
    line: "I told Pip I was at a friend's 🐦 He asked seventeen questions. I answered three... 😅",
    decline: "I don't come over yet 😅 The library is easier. Ask me again when this feels less new 📖",
    choices: [
      { id: "three", label: "Ask what the three answers were.", delta: 2, reply: "That you are kind 😊 that it is quiet here 📖 and that she is staying a while 😊" },
      { id: "stay", label: "Tell her she can stay until the questions run out.", delta: 1, flirt: true, reply: "Then I'll be here a long time 😳 She almost smiles 📖" },
    ],
  },
  saoirse: {
    narration: "Saoirse knocks with the ukulele still on her back 🎸 and looks around the living room like she is deciding it is safe 🎸",
    line: "Okay. No stage. Just your lamp and whatever you have in the cupboard 🎸",
    decline: "Coming over is a bigger song than I'm ready to play 🎸 Keep the stool warm and ask later 🎸",
    choices: [
      { id: "lamp", label: "Put the kettle on and let her have the lamp.", delta: 1, reply: "She plays one verse under her breath 🎸 The room keeps it 🎸" },
      { id: "stay", label: "Ask her to leave the ukulele by the door and stay.", delta: 2, flirt: true, reply: "She sets it down 😏 Yeah. I can do a night without an audience 🎸" },
    ],
  },
  vera: {
    narration: "Vera arrives exactly when she said she would 💪 towel over one shoulder, and takes in the living room without comment 💪",
    line: "Nice. You actually live here 💪 I brought nothing. That was on purpose 💪",
    decline: "I don't do apartments until I trust the person in them 💪 Keep showing up at the gym 💪",
    choices: [
      { id: "water", label: "Get her water and ask about the sets she skipped.", delta: 1, reply: "She tells you, plain and exact 💪 It feels like being let in 💪" },
      { id: "couch", label: "Offer the couch and sit on the floor beside it.", delta: 2, flirt: true, reply: "She looks at you a long second... then sits 💪 This is fine. Better than fine 💪" },
    ],
  },
  lucia: {
    narration: "Lucia comes into the living room with a blue bowl wrapped in a towel and a story already started 🍝",
    line: "My sister has my kid until eight 👶 I brought sauce and I will not apologize for the garlic 🍝",
    decline: "Coming to your home is a big hello 🏠 Let us have more benches first 🪑",
    choices: [
      { id: "bowl", label: "Eat at the table and let her talk.", delta: 2, reply: "The sauce is too much and exactly right 🍝 She looks pleased with your kitchen 😋" },
      { id: "blue", label: "Tell her the blue bowl belongs in this room.", delta: 2, flirt: true, reply: "Then I will bring it again 💙 She says it like a plan 😉" },
    ],
  },
};

export function chatScript(who: string): CallScript | undefined {
  return CHAT[who as PersonId];
}

export function hangoutScript(who: string): CallScript | undefined {
  return HANGOUT[who as PersonId];
}
