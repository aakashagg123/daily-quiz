// Every warm line lives here. Lines in BABY show only when "Baby lines" is on.
// Do not use the words "wrong" or "incorrect". Do not promise anything about the baby.
export const BASE = {
  right: ["Yes! Sharp as a new leaf.", "Clean solve.", "That one did not stand a chance.", "Lovely. Take the bow.", "Correct, and with style."],
  yet: ["Not yet. “Yet” is doing great work here.", "A detour with good scenery. Here is the route.", "Your brain just grew a root.", "Good try. This is where learning happens.", "Roots first, fruit later."],
  skip: ["Saved for a braver snack break.", "Skipping is a strategy. Toppers use it.", "Parked. Have a look at the route."],
  done: ["You showed up. That is the hard part.", "Six questions met. One day grown.", "Watered and done.", "Small leaves make a big tree."],
  levelUp: ["You have outgrown this pot.", "New branch unlocked."],
  thought: [
    "A hard question is not a verdict. It is an invitation.",
    "Grit is mostly showing up again, quietly.",
    "You do not have to be quick. You have to stay.",
    "Every expert was once confused, then curious.",
    "Effort is the part of talent you can choose.",
    "One page a day still finishes the book.",
    "Mistakes are directions, not full stops.",
    "Rest is part of the work, not a break from it.",
    "What feels stiff today may feel easy next month.",
    "Progress is often invisible until it is obvious.",
    "Be as patient with yourself as you are with a seedling.",
    "Curiosity gets further than pressure.",
    "A wobbly start is still a start.",
    "Compare yourself with last week, not with anyone else.",
    "The tree does not hurry, and it still gets there.",
    "Try, read the reason, try again. That is the whole secret.",
    "Calm is a skill. Practise it with the sums.",
    "Perseverance is a long word for “one more”.",
    "You can find it hard and still be good at it.",
    "Done today beats perfect someday.",
    "Today’s puzzle only asks for today’s effort.",
  ],
};

export const BABY = {
  right: ["Yes! Mum’s still got it.", "Someone in there is taking notes. (Not scientifically.)", "Brilliant, Mum.", "Pregnancy brain? Never met her."],
  yet: ["Not yet, Mum. Even the bump is still learning to kick.", "Blame it on the craving. Then read the route.", "One of you is still learning everything. It is fine to learn one thing."],
  skip: ["Mum’s orders: skipped.", "Saved for after the nap."],
  done: ["Ten minutes just for you, Mum. Well spent.", "Done! Now put your feet up.", "You grew a leaf while growing a person. Show-off."],
  levelUp: ["Mum levels up. The bump pretends not to be impressed."],
  thought: [
    "Growing takes time. You know this better than anyone.",
    "Be gentle with yourself today. You are doing two jobs.",
    "Some days are for brilliance. Some are for showing up. Both count.",
    "Your worth today is not six out of six.",
    "A quiet cup, a few questions, a moment that is yours.",
  ],
};

export function line(kind, babyLines, seed) {
  const pool = babyLines ? [...BASE[kind], ...BABY[kind]] : BASE[kind];
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return pool[h % pool.length];
}

// Lines for bedtime. They are kind wishes, not promises about health or birth.
export const AFFIRM = {
  base: [
    "I did enough today.",
    "I can put the day down now.",
    "My mind is allowed to be quiet.",
    "I am patient with myself.",
    "Rest is something I deserve, not something I earn.",
    "I am learning, and learning is enough.",
    "Tomorrow gets a fresh start, and so do I.",
    "I breathe in calm. I breathe out hurry.",
    "I am stronger than I felt at my most tired.",
    "I welcome help, and I ask for it freely.",
    "Good things can grow slowly.",
    "I am loved on the ordinary days too.",
  ],
  baby: [
    "My body is working hard. I thank it.",
    "I do not need to be a perfect mother. I need to be a present one.",
    "Little one, we are resting now.",
    "I am growing into this, one day at a time.",
    "Whatever I feel tonight, there is room for it.",
    "I trust myself to learn what my baby needs.",
    "I am more than a mum-to-be. I am still me.",
    "Love does not have to be loud to be real.",
    "I give my worries to the morning. Tonight is for rest.",
    "We have time. Nothing needs solving at bedtime.",
    "I am building a calm corner for both of us.",
    "I meet my baby with curiosity, not a checklist.",
  ],
};
