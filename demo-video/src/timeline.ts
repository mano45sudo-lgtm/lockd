// The voiceover drives the video. Times are where each sentence starts in vo.mp3 (measured from
// its pauses with ffmpeg silencedetect), shifted by VO_OFFSET frames so the first word lands after frame 0.
export const FPS = 30;
export const VO_OFFSET = 6;
export const at = (seconds: number) => Math.round(seconds * FPS) + VO_OFFSET;
export const DURATION = at(90.7) + 45; // last word + a short hold on the end card

/** Every spoken sentence, in order. The on-screen subtitle shows exactly this text, from `from` to the next line. */
export const LINES: { from: number; text: string; sub: boolean }[] = [
  { from: at(0), text: "Meet Lockd.", sub: false },
  { from: at(1.84), text: "Freelancers in India find most of their clients on WhatsApp and Instagram.", sub: true },
  { from: at(6.2), text: "They do the work, send it over…", sub: true },
  { from: at(8.29), text: "and then the client goes quiet.", sub: true },
  { from: at(10.39), text: "Lockd fixes that.", sub: false },
  { from: at(12.2), text: "Quote. Lock. Invoice.", sub: false },
  { from: at(14.67), text: "It starts with a proper quote.", sub: true },
  { from: at(16.82), text: "The freelancer adds the client, the scope, line items, GST and terms,", sub: true },
  { from: at(22.09), text: "and a live preview shows exactly what the client will see.", sub: true },
  { from: at(25.54), text: "Here, a café menu and ten Instagram posts, for ten thousand rupees.", sub: true },
  { from: at(30.25), text: "Lockd turns it into a single link.", sub: true },
  { from: at(32.65), text: "Copy it, or send it straight on WhatsApp.", sub: true },
  { from: at(35.43), text: "The client opens it on their phone.", sub: true },
  { from: at(37.42), text: "No app, no sign-up.", sub: true },
  { from: at(39.26), text: "And it tells them clearly: your money is held by Lockd, not sent to the freelancer.", sub: true },
  { from: at(44.78), text: "They accept, and the quote is sealed so nobody can change it later.", sub: true },
  { from: at(48.82), text: "Then they lock ten thousand rupees by UPI.", sub: true },
  { from: at(51.86), text: "Lockd holds it.", sub: true },
  { from: at(53.39), text: "The money is locked.", sub: true },
  { from: at(54.94), text: "Now the freelancer can start, knowing the payment is already there.", sub: true },
  { from: at(58.79), text: "Big jobs can be split into milestones, each locked before it starts.", sub: true },
  { from: at(63.18), text: "If something goes wrong, either side can freeze the money,", sub: true },
  { from: at(66.46), text: "and a Lockd reviewer decides.", sub: true },
  { from: at(68.6), text: "Every deal, protected for both sides.", sub: false },
  { from: at(71.46), text: "The client never pays for work that doesn't arrive, and the freelancer never chases a payment again.", sub: false },
  { from: at(77.46), text: "The work arrives as watermarked previews.", sub: true },
  { from: at(80.1), text: "Once it's approved, or after seven days of silence,", sub: true },
  { from: at(83.1), text: "the money is released, the files unlock, and the invoice is made.", sub: true },
  { from: at(87.39), text: "Lockd. Quote, lock, invoice.", sub: false },
];

/** Scene boundaries (each = the sentence that opens it). */
export const S = {
  intro: at(0),
  problem: at(1.84),
  fix: at(10.39),
  words: at(12.2),
  quote: at(14.67),
  client: at(16.82),
  preview: at(22.09),
  total: at(25.54),
  link: at(30.25),
  whatsapp: at(32.65),
  phone: at(35.43),
  noApp: at(37.42),
  held: at(39.26),
  accept: at(44.78),
  upi: at(48.82),
  holds: at(51.86),
  locked: at(53.39),
  start: at(54.94),
  milestones: at(58.79),
  dispute: at(63.18),
  reviewer: at(66.46),
  protected: at(68.6),
  both: at(71.46),
  deliver: at(77.46),
  approve: at(80.1),
  released: at(83.1),
  end: at(87.39),
  endQuote: at(88.42),
  endLock: at(89.1),
  endInvoice: at(89.83),
};
