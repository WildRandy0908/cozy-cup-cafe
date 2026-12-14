import type { TimeSlot } from "../types";

export type NewsItem = {
  id: string;
  month: number;
  day: number;
  title: string;
  body: string;
  place?: string;
  slot?: TimeSlot;
};

/** City paper, dated across the September to December season. */
export const NEWS: NewsItem[] = [
  { id: "term", month: 9, day: 2, title: "Campus is full again", body: "The buses are slower and the library steps are occupied. Harborlight looks like itself." },
  { id: "apples", month: 9, day: 8, title: "Orchard weekends start", body: "Rowan's Orchard is taking morning visitors on Saturdays and Sundays through November." },
  { id: "lanterns", month: 9, day: 14, title: "Lantern Market stays late", body: "The river stalls are open into the evening. A guitar set is posted for the weekend." },
  { id: "gym", month: 9, day: 20, title: "North gym posts new hours", body: "Early classes are full. The evening floor is the quieter one." },
  { id: "rentnote", month: 9, day: 28, title: "October rent reminders go out", body: "Ellis Ward's office says the first of the month is the due date, same as last year." },
  { id: "rain", month: 10, day: 4, title: "A wet week on the harbor", body: "The shore path is slick. The laundromat on Pine reports a line by noon." },
  { id: "mall", month: 10, day: 11, title: "Food court adds a late table", body: "The mall court is seating people through the afternoon. The florist is two doors down." },
  { id: "viola", month: 10, day: 18, title: "Casa Viola books the window", body: "The Italian room on the corner is taking evening tables. Blue napkins, long dinners." },
  { id: "stars", month: 10, day: 25, title: "Observatory opens the deck", body: "Clear nights only. The hill road is dark after evening. Bring a coat." },
  { id: "market", month: 11, day: 3, title: "November market moves indoors", body: "The lantern stalls shift under the awning. The music is the same." },
  { id: "leaves", month: 11, day: 12, title: "Last orchard weekends", body: "Rowan's posts the final Saturday and Sunday mornings before the trees go quiet." },
  { id: "thanks", month: 11, day: 22, title: "The square goes quiet for a day", body: "Most counters close early. The café posts a short evening." },
  { id: "lights", month: 12, day: 1, title: "Harbor lights go up", body: "The square is lit after dusk. Rent is due today, and the hill looks farther in the cold." },
  { id: "cocoa", month: 12, day: 8, title: "Cocoa night at the lanterns", body: "An evening stall, a short set, and coats on every chair." },
  { id: "year", month: 12, day: 20, title: "The year closes on the harbor", body: "The paper's last note of the season. The lights stay up through the month." },
];

export function newsUpTo(month: number, day: number): NewsItem[] {
  return NEWS.filter((item) => item.month < month || (item.month === month && item.day <= day)).slice(-8).reverse();
}

export function newsOn(month: number, day: number): NewsItem[] {
  return NEWS.filter((item) => item.month === month && item.day === day);
}
