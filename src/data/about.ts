// About section: three subsections, each a heading followed by one paragraph.
// The copy is used exactly as written. (Org chips live in Experience.)

export interface AboutBlock {
  heading: string;
  body: string;
}

export const about: AboutBlock[] = [
  {
    heading: 'Who am I?',
    body: "I'm an electrical engineering and computer science major at Oral Roberts University. I care about tackling unique problems while writing clean, efficient code.",
  },
  {
    heading: 'What do I do?',
    body: "I enjoy building at the intersection of machine learning and physical AI. Right now I'm doing linguistics research that compares pre- and post-LLM academic lexical structures to model how students learn. I'm also exploring chip design (digital logic, hardware description languages, and how ML workloads map onto silicon) and embedded systems. I'm actively looking for 2027 summer internships in AI/ML, software engineering, and hardware roles.",
  },
  {
    heading: 'Beyond code',
    body: 'I love playing soccer, binging a good series, and catching up on anime (Black Clover is my favorite). I also love DJ mixes and traveling with friends.',
  },
];
