export const project = 'SAI Entertainment is a nonprofit graduation project developed by Public Relations and Advertising students at Çankaya University.';
export const description = 'SAI Entertainment is an independent global gaming editorial media platform exploring the connections between video games, creativity, industry and culture.';

export const about = [
  ['Why gaming?', 'Games bring writing, art, design, production and technology into the same work. The people who make, distribute and play them give those works a life beyond release day.'],
  ['Our name', 'SAI comes from the Korean word 사이, meaning the space, relationship or connection between things. Our first editorial concept explored Korean creative industries. Today we carry that interest in connections into a global gaming remit.'],
  ['Our editorial perspective', 'What happened? Why does it matter? What does it connect to? We use these questions to separate the verified development, its significance and the wider connections it brings into view.'],
  ['Our mission', 'To explore the global video game industry through the connections between creative storytelling, game development, business strategy, player communities and cultural impact, delivering accessible, reliable and independent English-language editorial content.'],
  ['Our vision', 'To become a distinctive global editorial platform for people who want to understand not only what is happening in gaming, but why it happens and what it means for the future of the medium.'],
  ['Our values', 'Accuracy and context ground our work. Editorial independence and transparency guide our decisions. Cultural awareness shapes how we report, while curiosity and selectivity guide what we pursue.'],
  ['Our team', 'Fatıma Betül Aydın, Emre Bulut and Seymen Değirmenci.'],
  ['About the project', project]
];

export const standards = [
  ['Accuracy and verification', 'Seek reliable sources and prioritize primary evidence. Attribute claims and identify what remains uncertain.'],
  ['News and opinion', 'Distinguish reported facts from editorial judgment. Label analysis, opinion and other editorial formats clearly.'],
  ['Source transparency', 'Link evidence and identify its origin so readers can verify material claims.'],
  ['Visual credits and copyright', 'Confirm usage rights and credit the source and creator. Attribution alone does not grant permission.'],
  ['Editorial independence', 'Editorial decisions remain independent of publisher, brand and community pressure.'],
  ['Cultural awareness', 'Describe regions, communities and players with specificity and avoid reducing them to stereotypes.'],
  ['Corrections', 'Correct material errors promptly. Explain significant changes and record the date.'],
  ['Transparency', 'Disclose our student project status and any verified relationship relevant to a story.']
];

export const campaigns = {
  'beyond-borders': {
    title: 'Beyond Borders', slogan: 'Stories travel further than borders.', status: 'Planned student campaign', date: 'May 21, 2027', occasion: 'World Day for Cultural Diversity for Dialogue and Development',
    sections: [['Games across cultures', 'Games can bring unfamiliar languages, settings and traditions into a shared experience. Beyond Borders asks players to reflect on a game that changed how they understood another culture.'], ['Share one story.', 'Start with a game and one thing it helped you discover. Try the Story Map to draft a reflection.']],
    links: ['story-map', 'the-invisible-border']
  },
  'story-map': {
    title: 'Story Map', slogan: 'Share one story.', status: 'Local prototype',
    sections: [['A game from … made me discover …', 'Draft a reflection about a game that introduced you to a place, language or tradition. The draft stays in this page and is cleared when you leave.']],
    links: ['beyond-borders']
  },
  'the-invisible-border': {
    title: 'The Invisible Border', slogan: 'Stories travel further than borders.', status: 'Installation concept',
    sections: [['A wall with an open passage', 'Two faces of a wall frame an open passage. Game art and accounts of shared play would lead visitors through it, turning the act of crossing into a reflection on how stories move across cultural boundaries.'], ['Proposed location', 'Southbank, London. The proposal is a graduation project concept. Venue, permissions and installation arrangements are unconfirmed.']],
    links: ['beyond-borders', 'story-map']
  },
  'behind-the-screen': {
    title: 'Behind the Screen', slogan: 'Your words reach real people.', status: 'Student campaign concept',
    sections: [['The problem', 'Toxic chat, harassment and discrimination can drive players, creators and developers out of shared spaces. Critique can be direct while respecting the person on the other side.'], ['Think before you post. Report abuse. Support others.', 'Pause before responding. Use the platform’s block, mute and report controls when appropriate. Follow its support guidance and check in with the people affected without resharing abusive material.']],
    links: ['rewrite-it', 'screen-allies']
  },
  'rewrite-it': {
    title: 'Rewrite It', slogan: 'Your words reach real people.', status: 'Local prototype',
    sections: [['Give feedback someone can act on', 'Describe a specific action, its effect and a possible improvement. Use the prompts below to turn a reaction into feedback. Entries stay in this page and are cleared when you leave.']],
    links: ['behind-the-screen', 'screen-allies']
  },
  'screen-allies': {
    title: 'Screen Allies', slogan: 'Support others.', status: 'Volunteer program concept',
    sections: [['Community principles', 'Set clear expectations, give respectful feedback, use safety tools when needed and check in with people affected by abuse.'], ['Volunteer concept', 'The proposed program would help volunteers model positive behavior and point players to platform resources. Applications are currently closed.']],
    links: ['behind-the-screen']
  }
};
