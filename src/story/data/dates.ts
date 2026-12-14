import { asset } from "../../game/asset";
import type { Expr } from "../../game/scene";
import { MARLOWE_DATE_BEATS, SAOIRSE_DATE_BEATS, WREN_DATE_BEATS, type DateBeat } from "./dateBeats";

export type DateWho = "marlowe" | "saoirse" | "wren";
export type DateEndingId = "peck" | "kiss" | "makeout" | "hug" | "goodnight";

export const DATE_BG: Record<string, { src: string; alt: string }> = {
  stand: { src: asset("art/backgrounds/bg_orchard_stand.webp"), alt: "The orchard farm stand in autumn" },
  rows: { src: asset("art/backgrounds/bg_orchard_rows.webp"), alt: "Rows of apple trees in the afternoon" },
  barn: { src: asset("art/backgrounds/bg_orchard_barn.webp"), alt: "The cider barn at dusk" },
  dunes: { src: asset("art/backgrounds/bg_beach_dunes.webp"), alt: "The dune path at sunset" },
  fire: { src: asset("art/backgrounds/bg_beach_fire.webp"), alt: "A bonfire on the beach" },
  shore: { src: asset("art/backgrounds/bg_beach_shore.webp"), alt: "The shoreline under the moon" },
  lobby: { src: asset("art/backgrounds/bg_planet_lobby.webp"), alt: "The planetarium lobby" },
  dome: { src: asset("art/backgrounds/bg_planet_dome.webp"), alt: "Inside the planetarium dome" },
  deck: { src: asset("art/backgrounds/bg_planet_deck.webp"), alt: "The planetarium observation deck at night" },
};

const C3: Record<DateWho, Record<Expr, string>> = {
  wren: {
    neutral: asset("art/wren_ch3/close_neutral.webp"),
    happy: asset("art/wren_ch3/close_happy.webp"),
    awkward: asset("art/wren_ch3/close_awkward.webp"),
  },
  marlowe: {
    neutral: asset("art/marlowe_ch3/close_neutral.webp"),
    happy: asset("art/marlowe_ch3/close_happy.webp"),
    awkward: asset("art/marlowe_ch3/close_awkward.webp"),
  },
  saoirse: {
    neutral: asset("art/saoirse_ch3/close_neutral.webp"),
    happy: asset("art/saoirse_ch3/close_happy.webp"),
    awkward: asset("art/saoirse_ch3/close_awkward.webp"),
  },
};

export function dateSprite(who: DateWho, expr: Expr): string {
  return C3[who][expr];
}

export function dateBeats(who: DateWho): DateBeat[] {
  if (who === "marlowe") return MARLOWE_DATE_BEATS;
  if (who === "wren") return WREN_DATE_BEATS;
  return SAOIRSE_DATE_BEATS;
}

/** Same half-heart scale as chapter 3: a best answer is one heart. Ten hearts is a perfect date. */
export function halfFor(delta: number): number {
  if (delta >= 2) return 2;
  if (delta === 1) return 1;
  if (delta === 0) return 0;
  if (delta === -1) return -1;
  return -2;
}

export function kissEnding(half: number): "peck" | "kiss" | "makeout" {
  if (half >= 18) return "makeout";
  if (half >= 14) return "kiss";
  return "peck";
}

export const DATE_POINTS: Record<DateEndingId, number> = {
  makeout: 8,
  kiss: 6,
  peck: 3,
  hug: 4,
  goodnight: 1,
};

type Ending = { expr: Expr; title: string; text: string; line: string };

export const DATE_GOODNIGHT: Record<DateWho, { scene: string; kissLine: string; plainLine: string }> = {
  wren: {
    scene: "The last of the crowd has gone down the stairs. It's just the two of you, the string lights and the moon. Wren turns to face you, glasses catching the light.",
    kissLine: "I had a really good time tonight. I don't usually say things like that out loud. So. I'm saying it.",
    plainLine: "Thank you for coming tonight. I should get home. Pip will want his pin.",
  },
  marlowe: {
    scene: "The barn lights click off one by one. You walk her back toward the gate with a basket of apples between you. At her car, Marlowe stops, turns, and looks up at you, fidgeting with the strap of her bag.",
    kissLine: "I had the best day. Like, the best. I don't want it to end yet. Is that silly?",
    plainLine: "Thanks for today. I should get these apples home before my brothers find them.",
  },
  saoirse: {
    scene: "The fire is nothing but embers by the time you walk her back up the boardwalk. At the top of the dunes, by the old lantern post, Saoirse stops and turns, the ukulele knocking softly against her back.",
    kissLine: "I had a joke ready for this part, and I forgot it. So. Goodnight? Or not just goodnight?",
    plainLine: "I had a good night. Text me, okay? I mean it. Mostly.",
  },
};

export const DATE_ENDINGS: Record<DateWho, Record<DateEndingId, Ending>> = {
  wren: {
    peck: { expr: "awkward", title: "A Few Degrees Off", text: "You both lean in a little too fast. Her glasses bump your face, and the kiss lands near the edge of her beak. Then she laughs and pushes them back into place.", line: "We can practice. Not tonight. Soon." },
    kiss: { expr: "happy", title: "Under the String Lights", text: "Wren kisses you carefully, like she has been deciding for an hour and the decision is yes.", line: "I meant that. All of it." },
    makeout: { expr: "happy", title: "Until the Dome Went Dark", text: "She kisses you and stays there, the deck quiet around you, until the lights downstairs click off.", line: "I don't want the bus yet." },
    hug: { expr: "happy", title: "A Quiet Hold", text: "You open your arms and she steps in, notebook and all, and stays longer than a friend would.", line: "Not yet is still a yes to later." },
    goodnight: { expr: "neutral", title: "Goodnight, Then", text: "Wren walks you to the stairs and gives you a small, polite smile. It was a nice night. She is already deciding how much to tell Pip.", line: "Thanks for coming. I'll text you. Goodnight." },
  },
  marlowe: {
    peck: { expr: "awkward", title: "Nose First", text: "You both lean in, and Marlowe's nose gets there first. You bump snouts, she squeaks, and the kiss lands near the corner of her mouth. Then she laughs so hard she has to hold on to your arm.", line: "I'm so bad at this. Okay. Again sometime. With practice." },
    kiss: { expr: "happy", title: "The Gate at Dusk", text: "Marlowe rests one warm paw against your cheek and kisses you, slow and sure. When she pulls back she doesn't let go.", line: "Huh. I wasn't nervous at all. Not even a little." },
    makeout: { expr: "happy", title: "Until the Lantern Went Out", text: "Marlowe pulls you in and kisses you like she's been waiting all day. The basket tips, apples roll, and neither of you cares.", line: "We dropped all the apples. I don't care about the apples." },
    hug: { expr: "happy", title: "A Real Bear Hug", text: "You open your arms instead, and Marlowe steps into them and squeezes. She smells like cider and cinnamon.", line: "Not yet is good. Not yet means later." },
    goodnight: { expr: "neutral", title: "Goodnight at the Gate", text: "Marlowe gives you a friendly hug and presses a bag of apples into your hands. It was a good day, even if something didn't quite click.", line: "Thanks for coming. Get home safe. I'll text you." },
  },
  saoirse: {
    peck: { expr: "awkward", title: "Good Aim, Bad Timing", text: "You both lean in. The ukulele swings around and the kiss lands near the corner of her muzzle. She laughs, one paw over her face.", line: "I had the aim all planned. Somebody should have warned the ukulele." },
    kiss: { expr: "happy", title: "The Quiet Kind", text: "Saoirse kisses you, slow and sure, with the last of the firelight at the bottom of the dunes. For once she has nothing quick to say.", line: "Huh. No comeback. That's new." },
    makeout: { expr: "happy", title: "Until the Fire Burned Down", text: "Saoirse pulls you in and kisses you like she's been rehearsing it. The waves keep time. The fire burns down to red.", line: "Okay. That one wasn't on the set list." },
    hug: { expr: "happy", title: "A Slow Song", text: "You open your arms, and she steps in, the ukulele a warm lump between you. She holds on for a long time.", line: "Slow song, then. I like slow songs." },
    goodnight: { expr: "neutral", title: "See You Thursday", text: "Saoirse bumps your fist and says tonight was good. She means it, even if something didn't quite click.", line: "Thursday. Save me the good stool. I'll text. Mostly." },
  },
};
