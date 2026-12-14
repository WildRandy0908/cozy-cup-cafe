import { voiceKey } from "./bonds";
import { GIFT_LIKES, itemName } from "./items";
import type { Bond } from "../types";

/** One or two thank-you texts. No emoji, no smileys. */
export function giftThanks(who: string, itemId: string, bond: Bond): string[] {
  const name = itemName(itemId);
  const liked = (GIFT_LIKES[who] ?? []).includes(itemId);
  const close = bond.track === "romance" ? bond.status >= 2 : bond.status >= 2;
  const voice = voiceKey(bond);

  if (who === "mom") {
    return [
      `You spent café money on a ${name.toLowerCase()}. I am keeping it, and I am a little annoyed that you spent it.`,
      close ? "Call me Sunday. I love you. Eat something that is not coffee." : "Call me Sunday. I love you.",
    ];
  }
  if (who === "marlowe") {
    if (liked && close) return [`The ${name.toLowerCase()} made it past the flour. I'll keep it where I can see it between tickets.`, "Come by after close. I'll say the rest then."];
    if (liked) return [`You brought a ${name.toLowerCase()} into a kitchen. I'll put it where the flour won't reach it.`];
    return close
      ? [`You didn't have to bring a ${name.toLowerCase()}. I'll take it anyway.`, "Save me the walk out after the next close."]
      : [`You didn't have to. I'll take the ${name.toLowerCase()} anyway.`];
  }
  if (who === "wren") {
    if (liked) return [`I'll press one from the ${name.toLowerCase()}. The rest can live in a glass by the desk.`, close ? "I'll think about this on the bus." : "Thank you. I mean that plainly."];
    return close
      ? [`I don't know what to do with my hands. Thank you for the ${name.toLowerCase()}.`, "I'll keep it. That's the whole reply."]
      : [`Thank you for the ${name.toLowerCase()}. I'll keep it somewhere quiet.`];
  }
  if (who === "saoirse") {
    if (liked) return [`Gerald would be jealous of the ${name.toLowerCase()}. I'm keeping it.`, close ? "Skip the encore next time. Leave with me." : "You showed up with something. That's enough."];
    return [`You showed up with a ${name.toLowerCase()}. That's the whole song.`];
  }
  if (who === "vera") {
    if (liked && voice === "dating") return [`The ${name.toLowerCase()} was unnecessary. I'm still keeping it.`, "I believe you. Don't make me say it twice."];
    if (liked) return [`Unnecessary. I'm keeping the ${name.toLowerCase()} anyway.`];
    return [`You didn't need to spend the money on a ${name.toLowerCase()}. I'll say the rest in person.`];
  }
  if (who === "lucia") {
    if (itemId === "blue-bouquet" || liked) return [`Blue. You paid attention. The ${name.toLowerCase()} goes on the table where I can see it while I cook.`, close ? "Come eat. I will cook too much. That is how I love." : "Come eat soon."];
    return [`You are too much, in the good way. I'll find a place for the ${name.toLowerCase()}.`];
  }
  return [`Thank you for the ${name.toLowerCase()}.`];
}
