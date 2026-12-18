// Content schema for MCAT Quest.

export type Question = {
  id: string;            // unique, e.g. "1a-l1-c1"
  stem: string;          // the question text
  choices: string[];     // exactly 4
  answer: number;        // index 0..3 of the correct choice
  explain: string;       // 1-2 sentence explanation shown after answering
  skill: 1 | 2 | 3 | 4;  // AAMC scientific reasoning skill
};

// One "video" frame. The lesson player animates these in order with narration.
export type Scene = {
  narration: string;     // spoken + shown as captions (1-3 short sentences)
  heading?: string;      // big text on the board
  bullets?: string[];    // up to 4 short points, revealed one by one
  icon?: string;         // one emoji used as the scene's illustration
  formula?: string;      // optional formula/equation line, e.g. "Km = [S] at ½Vmax"
};

export type Lesson = {
  id: string;
  title: string;
  scenes: Scene[];
  // Mid-video checks: shown after scene index `after` (0-based). Must answer right to continue.
  checks: { after: number; q: Question }[];
  // If set, the lesson plays these videos in order instead of the narrated scenes.
  videos?: Video[];
};

export type ChapterNode =
  | { kind: 'lesson'; lesson: Lesson }
  | { kind: 'quiz'; id: string; title: string; questions: Question[] }
  | { kind: 'boss'; id: string; title: string; questions: Question[] };

export type Chapter = {
  id: string;     // "1A"
  title: string;
  nodes: ChapterNode[];
};

// A real teaching video (YouTube or a direct video file) with timed checks.
export type Video = {
  src: string;          // "yt:VIDEO_ID" for YouTube, or a direct https .mp4/.webm URL
  title: string;        // the video's real title
  credit: string;       // creator / channel, e.g. "Khan Academy"
  start?: number;       // optional start second
  end?: number;         // optional end second
  // Pause at `at` seconds and ask q. Must answer right to continue.
  checks: { at: number; q: Question }[];
};
