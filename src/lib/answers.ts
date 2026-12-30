/**
 * The question a page can honestly win in search, answered in its first lines (the way Socioverse's searchAnswers.ts does it). The answer
 * is true and useful on its own, and names the part only the page has: a complete yes or no ends the visit on Google.
 *
 * Every fact here is already on the page it stands on, but one: that several people share his name is what Google showed for "anshul
 * rastogi" on 25 Dec 2026 (a student in Connecticut, a CIO in Illinois, a YouTuber with the same name). Searches a month, from SE Ranking, 25 Dec 2026 (US / India, difficulty):
 *   anshul rastogi 20 / none (7), how to win a hackathon 140 / 260 (6 to 10), my startup failed 10 (7), instagram dm sales script 10 (6),
 *   free ai course for beginners 70 / 110 (53 to 90, hard). The other questions have no measured volume.
 * No answer on /workbook: it is part of the free course and stays free of anything else.
 */
export interface Answer {
  question: string;
  answer: string;
  /** What the page has beyond the answer. A part of the same page starts with "#". */
  next: { label: string; to: string };
  /** What search shows, when the page's own title does not say what people look for. */
  title?: string;
  description?: string;
}

export const ANSWERS: Record<string, Answer> = {
  "/about": {
    question: "Who is Anshul Rastogi?",
    answer:
      "I'm a founder from Delhi, India. I run Socioverse, Trikaal, Zotoloop, Lockmeter and Up N Running on my own, and I co-founded BunkToBrains. Online I'm @sightofanshul. Several people share my name, so if you were looking for the one behind Socioverse, that's me.",
    next: { label: "How I got here, failures included", to: "#journey" },
    description: "Anshul Rastogi is a founder from Delhi who runs Socioverse, Trikaal and three more businesses on his own. His story, with the failures and their dates.",
  },
  "/one-chat": {
    question: "Can one person run several companies from one AI chat?",
    answer:
      "I run five that way. I type what I want in one chat app, with a thread for each subject. The system does the work and waits for my yes where it needs one. It gets things wrong too: on 22 December it blamed a budget change for lost sales, and took that back when I asked why.",
    next: { label: "Read that day, message by message", to: "#day" },
  },
  "/ai-product": {
    question: "How do you sell an AI product to strangers?",
    answer:
      "I picked something people already pay for, gave one finished piece of it away, and put a price behind it. My first stranger paid thirteen minutes after they got the free part. In 112 days, 180 people paid. In some of those weeks the ads cost more than the sales brought in.",
    next: { label: "The seven steps, and what you finish at each", to: "#chapters" },
  },
  "/reel-factory": {
    question: "Can you make a reel without filming or editing?",
    answer:
      "Yes. You type one line about the reel, look through a page of pictures, and your own computer draws the video with voice, music and captions. It is not instant: on a server without a graphics card, a 21 second reel took 27 to 45 minutes.",
    next: { label: "What your computer needs", to: "#needs" },
  },
  "/comment-to-customer": {
    question: "What do you send when somebody comments on your reel?",
    answer:
      "One message that gives everything the reel promised, then asks one easy question. Their answer opens 24 hours in which you can write back. If the message only says \"link below\", there is nothing to answer and the chat ends there.",
    next: { label: "The six steps, and where each one breaks", to: "#path" },
  },
  "/zero-to-50": {
    question: "How do you get your first clicks from Google without paying?",
    answer:
      "I built one small free tool for something people already searched for, put it at the top of its page, and asked for no signup. From 26 September to 23 December 2026 that page got 2,315 unpaid clicks. My 45 comparison pages got 28. One site, one year: yours will differ.",
    next: { label: "What I did, in eight parts", to: "#way" },
  },
  "/ads-with-claude": {
    question: "How do I find out what is wrong with my Facebook ads?",
    answer:
      "Start with money, not clicks. Take what last week's orders left you after costs, and subtract what the ads cost. If that is a loss, compare the week with the month before, step by step, from view to sale. Fix the step that got worse the most, and only that one.",
    next: { label: "Your first hour with the kit", to: "#order" },
  },
  "/live-call": {
    question: "What can you set up in Claude in one hour?",
    answer:
      "One job that works. You open a small starter setup on your computer, it learns what you sell, and it writes a reply to a real message you owe somebody. You correct it once, and we check in a new chat that the correction held.",
    next: { label: "How the hour goes", to: "#hour" },
  },
  "/ads-call": {
    question: "Can somebody go through my Facebook ads with me?",
    answer:
      "Yes, in one hour by video. You share your screen and do the clicking. We fill in what one sale leaves you, run the kit's check on your last 7 days, and open the one repair sheet it names. You leave with one thing to change next, or a date to look again.",
    next: { label: "How the hour goes", to: "#hour" },
  },
  "/courses": {
    question: "Is there a free AI course for beginners, without code?",
    answer:
      "This one is free and needs no code to start. AI Sight is 14 lectures on YouTube, 2 hours 18 minutes in all. It starts with what the AI words mean and ends with a tool that runs without you watching it.",
    next: { label: "Every lecture, with its length", to: "#lectures" },
    title: "AI Sight: a free AI course for beginners",
    description: "14 free lectures on YouTube, 2 hours 18 minutes, no code to start. From what the AI words mean to your own working AI systems. See every lecture.",
  },
  "/blog/hackathon-journey": {
    question: "How do you win a prize at a hackathon on short notice?",
    answer:
      "We got the invite late, built a working waste segregator web app in two days and took second prize. What I would do again: ask the volunteers and mentors for help, talk to the judges before the judging round, and get the presentation right.",
    next: { label: "All three days, from the first idea to the prize", to: "#story" },
    title: "How we won second prize at a hackathon in 2 days",
    description: "A late invite, two days and a working web app. What my team did on each day of the hackathon, and the three things I would do again to win a prize.",
  },
  "/blog/first-product-failure": {
    question: "Why did my first product fail?",
    answer:
      "It was an attendance tracker that went back to the database for every small thing, even sorting, which the browser could have done by itself. That slowed it down until it could not be used at scale. The design was fine. How I used the database was not.",
    next: { label: "What else shipped, and what the market turned down", to: "/achievements" },
    title: "Why my first product failed: a database mistake",
    description: "My attendance tracker looked good and still failed, because it asked the database for everything. What went wrong and what I took from it.",
  },
};
