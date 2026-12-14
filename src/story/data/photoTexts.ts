import { asset } from "../../game/asset";

export type PhotoTextReply = {
  id: string;
  label: string;
  /** Added to the bond. Zero leaves it alone. Negative is a small drop. */
  delta: number;
  follow: string[];
};

/** A one-time picture text. `image` is a public asset URL, not image bytes. */
export type PhotoText = {
  id: string;
  who: "marlowe" | "lucia";
  /** Romance status index. Exclusive is 1. */
  minStatus: number;
  text: string;
  image: string;
  alt: string;
  replies: PhotoTextReply[];
};

export const PHOTO_TEXTS: PhotoText[] = [
  {
    id: "marlowe-towel",
    who: "marlowe",
    minStatus: 1,
    text: "The bathroom is still fogged. I took this before I talked myself out of it.",
    image: asset("art/photos/marlowe_selfie_towel.webp"),
    alt: "Marlowe in a towel, taking a selfie in a steamy bathroom",
    replies: [
      {
        id: "keep",
        label: "You look warm, and a little dangerous. I'm keeping it.",
        delta: 2,
        follow: ["Good. It was for you. Don't pass it around the café."],
      },
      {
        id: "come",
        label: "Come here after you dry off.",
        delta: 1,
        follow: ["Give me a little while. I want to see your face when I walk in."],
      },
      {
        id: "towel",
        label: "The towel suits you.",
        delta: 1,
        follow: ["It is doing a lot of work. So am I, sending this."],
      },
    ],
  },
  {
    id: "lucia-blue",
    who: "lucia",
    minStatus: 1,
    text: "I bought the blue wrap. Tell me what you think before I lose my nerve.",
    image: asset("art/photos/lucia_selfie_office.webp"),
    alt: "Lucia in a blue wrap top, taking a selfie at her desk",
    replies: [
      {
        id: "blue",
        label: "That blue is you. I can't look at anything else.",
        delta: 2,
        follow: ["Then I will wear it again. Come see it where the light is better."],
      },
      {
        id: "nice",
        label: "It's a nice color.",
        delta: 0,
        follow: ["Nice. All right. I will take nice."],
      },
      {
        id: "office",
        label: "It's a lot for the office.",
        delta: -1,
        follow: ["I asked, and I heard you. I am still wearing it."],
      },
    ],
  },
];

export function photoTextById(id: string): PhotoText | undefined {
  return PHOTO_TEXTS.find((item) => item.id === id);
}
