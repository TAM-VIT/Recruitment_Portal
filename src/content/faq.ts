// The questions and answers shown on the FAQ page (/desk/faq).
// To change the FAQ, edit this file only: add, remove or reword entries. Keep each answer short and plain text.
// Use a blank line (an empty "" line inside the answer is not needed: separate paragraphs with \n\n).
// Please review every answer so it matches how this year's recruitment really works.

export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqSection {
  title: string;
  items: FaqItem[];
}

export const FAQ_CONTACT_EMAIL = "mlai@vit.ac.in";

export const FAQ_SECTIONS: FaqSection[] = [
  {
    title: "Getting started",
    items: [
      {
        q: "Who can apply?",
        a: "Any student interested in AI, ML, technology, design, management or the club's activities can apply, irrespective of their branch or prior experience. ",
      },
      {
        q: "Do I need prior experience in AI/ML to join the club?",
        a: "No. Prior experience is not mandatory for every domain. We value curiosity, willingness to learn, consistency and enthusiasm.",
      },
      {
        q: "Can I apply to multiple domains?",
        a: "Yes! You are welcome to select as many domains as you are interested in. There is no limit on the number of domains you can apply for.",
      },
      {
        q: "How many recruitment rounds are there?",
        a: "There are two rounds in the recruitment process: Round 1 is an application form and Round 2 is a personal interview.",
      },
      {
        q: "What does Round 1 consist of?",
        a: "Round 1 consists of an application form where candidates provide information about themselves, their interests, skills, experiences and reasons for wanting to join the club.",
      },
      {
        q: "Can I edit my application after submitting it?",
        a: "Once submitted, applications cannot be edited unless the recruitment team specifically allows modifications. Make sure to review your responses before submission.",
      },
      {
        q: "What happens in Round 2?",
        a: "Round 2 consists of a personal interview where shortlisted candidates interact with the recruitment panel. The interview will assess their interests, domain-specific knowledge, problem-solving abilities and suitability for the club.",
      },
    ],
  },
  
];
