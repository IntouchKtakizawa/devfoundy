/*
 * Every journal post, newest first. The journal page, the head and title block
 * of each post, the RSS feed and the sitemap are all written from this list by
 * scripts/build-journal.mjs. The words of a post live in blog/<slug>.html.
 *
 * To publish a post
 *   1. Copy an existing blog/*.html, empty its article body and write there.
 *   2. Add an entry at the top of POSTS.
 *   3. Run node scripts/build.mjs.
 *   4. For Japanese, add the title and dek to assets/i18n/journal.json and the
 *      text to assets/i18n/blog/<slug>.json. Dates and reading times are added
 *      by the build.
 *
 * Fields
 *   dek          the summary on the journal page, in the feed and in search results
 *   intro        the line under the title when it differs from the dek; '' for none
 *   description  the search description when it differs from the dek
 *   pageTitle    the browser title when it differs from "<title> — The DevFoundy Journal"
 *   related      two hand-picked posts. Without it, the newest others in the same
 *                category are used. Posts in the same series are listed separately.
 *   product      a slug from products.mjs, only when the post is really about
 *                that product and not for passing mentions
 */
export const OLD_NOTEBOOK = 'Old notebook';

export const POSTS = [
  {
    slug: 'the-future-of-software-engineering-beyond-writing-code', date: '2026-12-15', category: 'Development',
    title: 'The Future of Software Engineering: Beyond Writing Code',
    dek: 'How AI is changing software engineering, and why technical knowledge, product thinking and human judgment still matter.',
    related: ['ai-is-changing-programming-what-does-it-mean-to-be-a-developer', 'keep-ai-generated-code-understandable']
  },
  {
    slug: 'three-hours-one-song-practice-makes-perfect', date: '2026-12-08', category: 'Music',
    title: 'Three Hours, One Song: Practice Makes Perfect',
    dek: 'What three hours of band practice taught me about repetition, teamwork, and how quickly progress can happen.',
    related: ['what-ive-been-listening-to-lately', 'a-creative-constraint-can-be-a-good-starting-point']
  },
  {
    slug: 'the-hidden-cost-of-building-everything', date: '2026-12-06', category: 'Personal',
    title: 'The Hidden Cost of Building Everything',
    dek: 'A reflection on the financial costs, technical limitations, time, and decisions behind building DevFoundy.',
    intro: '',
    related: ['a-mind-full-of-ideas-but-never-enough-time', 'build-a-smaller-first-version']
  },
  {
    slug: 'rebuilding-devfoundy-academy-a-new-chapter-in-learning', date: '2026-12-05', category: 'Projects',
    title: 'Rebuilding DevFoundy Academy: A New Chapter in Learning',
    dek: 'DevFoundy Academy has been revamped with over 50 courses and a vision for a more structured, practical learning experience.',
    intro: '',
    related: ['what-i-wish-a-free-programming-course-included', 'learning-to-code-when-you-already-have-an-idea'],
    product: 'academy'
  },
  {
    slug: 'the-moments-we-dont-plan-for', date: '2026-12-04', category: 'Personal',
    title: "The Moments We Don't Plan For",
    dek: 'A reflection on a school residential, the people around me, and the ordinary moments that become memories.',
    intro: '',
    related: ['does-school-actually-prepare-us-for-the-real-world', 'things-i-have-strong-opinions-about-for-no-reason']
  },
  {
    slug: 'beyond-development-learning-the-business-of-making-games', date: '2026-11-30', category: 'Projects',
    title: 'Beyond Development: Learning the Business of Making Games',
    dek: 'Developing Frontlines has recently introduced me to an entirely different side of game development: the business behind it.',
    intro: '',
    related: ['why-i-want-to-try-game-development-again', 'what-makes-me-curious-about-an-indie-game']
  },
  {
    slug: 'foundycanvas-building-a-workspace-id-actually-use', date: '2026-11-30', category: 'Projects',
    title: "FoundyCanvas: Building a Workspace I'd Actually Use",
    dek: 'A visual workspace for brainstorming, mind mapping, and planning projects, designed around how I actually work.',
    intro: '',
    related: ['a-mind-full-of-ideas-but-never-enough-time', 'build-a-smaller-first-version'],
    product: 'foundycanvas'
  },
  {
    slug: 'beyond-personal-projects-building-something-bigger', date: '2026-11-29', category: 'Projects',
    title: 'Beyond Personal Projects: Building Something Bigger',
    dek: "I'm excited to share that I've been collaborating with a company to develop a real-time strategy (RTS) game, currently targeting a release sometime in 2027.",
    intro: '',
    related: ['from-playing-games-to-designing-one', 'why-i-want-to-try-game-development-again']
  },
  {
    slug: 'why-i-build-things-nobody-asked-for', date: '2026-11-20', category: 'Projects',
    title: 'Why I Build Things Nobody Asked For',
    dek: 'Why I build software for myself, share it as open source, and value the experience of creating more than popularity or profit.',
    related: ['please-let-me-see-the-price-before-i-get-invested', 'i-want-my-work-to-be-able-to-leave-an-app'],
    product: 'sleeve'
  },
  {
    slug: 'why-im-slowing-down-on-blogging-but-not-stopping', date: '2026-11-14', category: 'Projects',
    title: "Why I'm Slowing Down on Blogging (But Not Stopping)",
    dek: 'Why I’m choosing to publish less often, write about what genuinely interests me, and keep blogging as a place to express myself.',
    related: ['a-note-doesn-t-need-to-become-a-finished-article', 'i-don-t-want-a-streak-to-decide-whether-i-enjoy-something']
  },
  {
    slug: 'why-im-starting-to-enjoy-writing-research-papers', date: '2026-11-13', category: 'Personal',
    title: 'Why I’m Starting to Enjoy Writing Research Papers',
    dek: 'Writing my AI attraction paper is helping me understand the subject as I go, and giving my curiosity somewhere more structured to develop.',
    related: ['why-im-researching-romantic-attraction-to-ai', 'inside-paper-one-ai-attachment-and-attraction']
  },
  {
    slug: 'why-im-researching-romantic-attraction-to-ai', date: '2026-11-13', category: 'Research',
    title: 'Why I’m Researching Romantic Attraction to AI',
    dek: 'An upcoming research project about the human side of AI: why a conversation with something artificial can still feel personal.',
    related: ['why-im-starting-to-enjoy-writing-research-papers', 'the-future-of-software-engineering-beyond-writing-code']
  },
  {
    slug: 'inside-paper-one-ai-attachment-and-attraction', date: '2026-11-13', category: 'Research',
    title: 'Inside Paper I: Attachment, Attraction, and the Questions Between Them',
    dek: 'How I’m organising the first paper around five distinct concepts, five hypotheses, and explanations that still need testing.',
    related: ['why-im-starting-to-enjoy-writing-research-papers', 'ai-is-changing-programming-what-does-it-mean-to-be-a-developer']
  },
  {
    slug: 'planning-paper-two-from-hypotheses-to-data', date: '2026-11-13', category: 'Research',
    title: 'Planning Paper II: From Hypotheses to Participant Data',
    dek: 'The next stage of my AI attraction project: a planned survey, careful measurement, and a clearer view of what the results could tell me.',
    related: ['why-im-starting-to-enjoy-writing-research-papers', 'does-school-actually-prepare-us-for-the-real-world']
  },
  {
    slug: 'a-mind-full-of-ideas-but-never-enough-time', date: '2026-11-13', category: 'Projects',
    title: 'A Mind Full of Ideas, but Never Enough Time',
    dek: 'On capturing personal concepts, building beyond my current skills, refining ideas with AI, and why having more ideas than time is still a blessing.',
    related: ['build-a-smaller-first-version', 'foundycanvas-building-a-workspace-id-actually-use']
  },
  {
    slug: 'does-school-actually-prepare-us-for-the-real-world', date: '2026-11-11', category: 'Projects',
    title: 'Does School Actually Prepare Us for the Real World?',
    dek: 'A student’s view of exams, subject choice, and why schools should make more room for practical projects and independent research.',
    related: ['learning-to-code-when-you-already-have-an-idea', 'why-im-starting-to-enjoy-writing-research-papers']
  },
  {
    slug: 'from-playing-games-to-designing-one', date: '2026-11-09', category: 'Development',
    title: 'From Playing Games to Designing One',
    dek: 'From Scratch and early game ideas to web design and AI-assisted development — how my interest in creating things has changed over time.',
    related: ['why-i-want-to-try-game-development-again', 'learning-to-code-when-you-already-have-an-idea'],
    product: 'kineticform'
  },
  {
    slug: 'things-i-have-strong-opinions-about-for-no-reason', date: '2026-11-08', category: 'Personal',
    title: 'Things I Have Strong Opinions About for No Reason',
    dek: 'Seven ordinary things I apparently have a lot to say about, from cafés and cinemas to group projects and rainy days.',
    related: ['what-ive-been-listening-to-lately', 'the-moments-we-dont-plan-for']
  },
  {
    slug: 'what-ive-been-listening-to-lately', date: '2026-11-08', category: 'Music',
    title: 'What I’ve Been Listening To Lately',
    dek: 'A little about the artists and songs I keep coming back to, how my music taste has changed, and why Glass Eyes stands out to me.',
    related: ['three-hours-one-song-practice-makes-perfect', 'making-space-for-musical-ideas']
  },
  {
    slug: 'learning-to-code-when-you-already-have-an-idea', date: '2026-11-06', category: 'Development',
    title: 'Learning to Code When You Already Have an Idea',
    dek: "Having an idea makes me want to start building immediately. I'm still figuring out how to balance that excitement with learning the things I need to understand.",
    related: ['from-playing-games-to-designing-one', 'keep-ai-generated-code-understandable'],
    product: 'kineticform'
  },
  {
    slug: 'what-i-want-a-website-to-feel-like', date: '2026-11-06', category: 'Development',
    title: 'What I Want a Website to Feel Like',
    dek: 'I enjoy clean interfaces, but appearance is only part of it. I want people to feel comfortable using the things I build.',
    related: ['choosing-colours-beyond-the-first-screenshot', 'test-the-task-not-just-the-page']
  },
  {
    slug: 'why-i-want-to-try-game-development-again', date: '2026-11-06', category: 'Projects',
    title: 'Why I Want to Try Game Development Again',
    dek: 'I stopped experimenting with Unity and Blender because I found them too complicated. But I still like the idea of making a game of my own.',
    related: ['from-playing-games-to-designing-one', 'what-makes-me-curious-about-an-indie-game']
  },
  {
    slug: 'chess-video-games-and-the-art-of-thinking-ahead', date: '2026-11-06', category: 'Projects',
    title: 'Chess, Video Games, and the Art of Thinking Ahead',
    dek: 'How chess, video games, and early attempts at game development shaped the way I think about patience, creativity, and enjoying the process.',
    related: ['from-playing-games-to-designing-one', 'why-driving-games-appeal-to-me']
  },
  {
    slug: 'ai-is-changing-programming-what-does-it-mean-to-be-a-developer', date: '2026-11-06', category: 'Development',
    title: 'AI Is Changing Programming, But What Does It Really Mean to Be a Developer?',
    dek: 'My perspective on AI-assisted development, why understanding code still matters, and what it means to take responsibility for the software we build.',
    related: ['the-future-of-software-engineering-beyond-writing-code', 'keep-ai-generated-code-understandable']
  },
  {
    slug: 'why-i-love-computer-science-ui-ux-and-web-design', date: '2026-11-05', category: 'Development',
    title: 'Why I Love Computer Science, UI/UX, and Web Design',
    dek: 'From experimenting with AI to building my own projects — my journey into software development and why I believe technology should be accessible to everyone.',
    related: ['from-playing-games-to-designing-one', 'what-i-want-a-website-to-feel-like']
  },
  {
    slug: '7-signs-your-website-needs-an-upgrade', date: '2026-11-04', category: 'Development',
    title: '7 Signs Your Website Needs an Upgrade',
    dek: 'Seven practical checks for a website that feels slow, awkward on mobile, or unclear about what visitors should do next.',
    intro: 'A useful website should make the next step easier. Here’s how to spot what’s getting in the way.',
    related: ['test-the-task-not-just-the-page', 'what-i-want-a-website-to-feel-like']
  },
  {
    slug: 'test-the-task-not-just-the-page', date: '2026-11-03', category: 'Development',
    title: 'Test the Task, Not Just the Page',
    dek: 'A practical check for whether visitors can finish what they came to do, beyond a good-looking screenshot.',
    intro: 'A page can look finished while the useful part still needs work.',
    related: ['7-signs-your-website-needs-an-upgrade', 'a-website-should-let-me-use-the-keyboard-too']
  },
  {
    slug: 'keep-ai-generated-code-understandable', date: '2026-11-03', category: 'Development',
    title: 'Keep AI-Generated Code Understandable',
    dek: 'Smaller changes, specific questions, and checking the behaviour behind a convincing explanation.',
    intro: 'The code still needs to make sense when the conversation is over.',
    related: ['ai-is-changing-programming-what-does-it-mean-to-be-a-developer', 'when-code-is-worth-reusing']
  },
  {
    slug: 'making-space-for-musical-ideas', date: '2026-11-02', category: 'Music',
    title: 'Making Space for Musical Ideas',
    dek: 'Notes on StageWrite Studio, the value of small edits, and building a songwriting workspace that leaves room for your own decisions.',
    intro: 'A songwriting tool should help you stay with an idea long enough to hear where it goes.',
    related: ['a-creative-constraint-can-be-a-good-starting-point', 'undo-makes-me-more-willing-to-experiment'],
    product: 'stagewrite'
  },
  {
    slug: 'build-a-smaller-first-version', date: '2026-11-02', category: 'Projects',
    title: 'Your First Version Probably Needs Less',
    dek: 'A practical way to narrow an idea, finish its main task, and decide which features can wait.',
    intro: 'One useful task, from beginning to end. That’s a good place to start.',
    related: ['a-demo-tells-me-more-than-a-feature-list', 'foundycanvas-building-a-workspace-id-actually-use']
  },
  {
    slug: 'when-code-is-worth-reusing', date: '2026-11-02', category: 'Development',
    title: 'When Is Code Actually Worth Reusing?',
    dek: 'How I want to judge DevFoundy resources: clear purpose, visible assumptions, and less work for the next person.',
    intro: 'A component earns its place when it makes the next project easier to understand and build.',
    related: ['a-readme-is-my-first-conversation-with-a-project', 'keep-ai-generated-code-understandable']
  },
  {
    slug: 'why-i-started-devfoundy', date: '2026-11-01', category: 'Projects',
    title: 'Stop Rebuilding the Same Stuff: Why I Started DevFoundy',
    dek: 'Why I’m building a home for practical developer resources, useful tools, and honest notes from the work in between.',
    intro: 'Less time on the same foundations. More time building the part that made you start the project.',
    description: 'Why I started DevFoundy: useful components, templates, tools, and honest notes on building software without rebuilding the same foundations.',
    pageTitle: 'Why I Started DevFoundy — The DevFoundy Journal',
    related: ['when-code-is-worth-reusing', 'build-a-smaller-first-version']
  },
  {
    slug: 'a-note-doesn-t-need-to-become-a-finished-article', date: '2026-10-31', category: 'Personal',
    title: "A Note Doesn't Need to Become a Finished Article",
    dek: 'I like the idea of having somewhere for unfinished questions, without expecting every thought to become something worth publishing.',
    related: ['why-im-slowing-down-on-blogging-but-not-stopping', 'i-m-comfortable-having-more-than-one-interest']
  },
  {
    slug: 'i-d-like-some-choice-about-when-software-updates', date: '2026-10-30', category: 'Development',
    title: "I'd Like Some Choice About When Software Updates",
    dek: "A useful update is easier to appreciate when it doesn't arrive in the middle of something I'm trying to finish.",
    related: ['tell-me-what-s-changed-in-words-i-can-use', 'when-notifications-become-background-noise']
  },
  {
    slug: 'choosing-colours-beyond-the-first-screenshot', date: '2026-10-29', category: 'Development',
    title: 'Choosing Colours Beyond the First Screenshot',
    dek: "I like an appealing palette, but I'd also want to see how it behaves across the rest of an interface.",
    related: ['what-i-want-a-website-to-feel-like', 'naming-things-is-part-of-designing-them']
  },
  {
    slug: 'where-is-my-work-actually-being-saved', date: '2026-10-28', category: 'Projects',
    title: 'Where Is My Work Actually Being Saved?',
    dek: '“Saved” should help me understand where my work is and what I can expect when I return.',
    related: ['i-want-my-work-to-be-able-to-leave-an-app', 'undo-makes-me-more-willing-to-experiment']
  },
  {
    slug: 'a-website-should-let-me-use-the-keyboard-too', date: '2026-10-27', category: 'Development',
    title: 'A Website Should Let Me Use the Keyboard Too',
    dek: "Buttons and forms are more useful when they don't assume everyone will interact with them in exactly the same way.",
    related: ['test-the-task-not-just-the-page', 'i-d-like-to-turn-subtitles-on-before-the-story-starts']
  },
  {
    slug: 'when-i-don-t-understand-a-technical-word', date: '2026-10-26', category: 'Development',
    title: "When I Don't Understand a Technical Word",
    dek: "I'd rather ask what a term means than let it stand in for an explanation I haven't understood.",
    related: ['a-readme-is-my-first-conversation-with-a-project', 'learning-to-code-when-you-already-have-an-idea']
  },
  {
    slug: 'tell-me-what-s-changed-in-words-i-can-use', date: '2026-10-25', category: 'Development',
    title: "Tell Me What's Changed, in Words I Can Use",
    dek: 'An update note is more helpful when it explains the difference someone might actually notice.',
    related: ['i-d-like-some-choice-about-when-software-updates', 'naming-things-is-part-of-designing-them']
  },
  {
    slug: 'describe-the-bug-before-trying-to-fix-it', date: '2026-10-24', category: 'Development',
    title: 'Describe the Bug Before Trying to Fix It',
    dek: "“It doesn't work” is a starting reaction. A more specific description gives me something I can investigate.",
    related: ['an-error-message-should-give-me-a-next-step', 'keep-ai-generated-code-understandable']
  },
  {
    slug: 'the-part-of-apis-that-interests-me', date: '2026-10-23', category: 'Development',
    title: 'The Part of APIs That Interests Me',
    dek: "I'm curious about how separate pieces of software can work together, even though I still have plenty to learn about building those connections.",
    related: ['i-want-my-work-to-be-able-to-leave-an-app', 'when-i-don-t-understand-a-technical-word']
  },
  {
    slug: 'a-readme-is-my-first-conversation-with-a-project', date: '2026-10-22', category: 'Development',
    title: 'A README Is My First Conversation With a Project',
    dek: 'Before I understand the code, I need to understand what the project is and how to begin.',
    related: ['when-code-is-worth-reusing', 'when-i-don-t-understand-a-technical-word']
  },
  {
    slug: 'i-m-comfortable-having-more-than-one-interest', date: '2026-10-21', category: 'Personal',
    title: "I'm Comfortable Having More Than One Interest",
    dek: "Programming, design, games, and music don't all need to fit into one neatly defined category.",
    related: ['why-i-love-computer-science-ui-ux-and-web-design', 'a-mind-full-of-ideas-but-never-enough-time']
  },
  {
    slug: 'the-technology-behind-a-performance-interests-me-too', date: '2026-10-20', category: 'Development',
    title: 'The Technology Behind a Performance Interests Me Too',
    dek: 'A performance is a reminder that technology can contribute to something people experience together.',
    related: ['three-hours-one-song-practice-makes-perfect', 'making-space-for-musical-ideas']
  },
  {
    slug: 'a-creative-constraint-can-be-a-good-starting-point', date: '2026-10-19', category: 'Music',
    title: 'A Creative Constraint Can Be a Good Starting Point',
    dek: 'Having fewer options can sometimes make it easier to decide what to try.',
    related: ['making-space-for-musical-ideas', 'build-a-smaller-first-version']
  },
  {
    slug: 'i-don-t-want-a-streak-to-decide-whether-i-enjoy-something', date: '2026-10-18', category: 'Personal',
    title: "I Don't Want a Streak to Decide Whether I Enjoy Something",
    dek: "A daily counter can be encouraging, but I'd like the freedom to miss a day without feeling that the whole activity has gone backwards.",
    related: ['when-notifications-become-background-noise', 'a-note-doesn-t-need-to-become-a-finished-article']
  },
  {
    slug: 'sometimes-the-menu-is-the-hardest-part-of-starting-a-game', date: '2026-10-17', category: 'Games',
    title: 'Sometimes the Menu Is the Hardest Part of Starting a Game',
    dek: "Before the first level, there's another experience: working out how to get into it.",
    related: ['the-first-screen-of-an-empty-app', 'naming-things-is-part-of-designing-them']
  },
  {
    slug: 'what-makes-me-curious-about-an-indie-game', date: '2026-10-16', category: 'Games',
    title: 'What Makes Me Curious About an Indie Game',
    dek: "I don't need a game to promise everything. A distinctive idea can be enough to make me interested.",
    related: ['why-i-want-to-try-game-development-again', 'chess-video-games-and-the-art-of-thinking-ahead']
  },
  {
    slug: 'the-option-to-pause', date: '2026-10-15', category: 'Games',
    title: 'The Option to Pause',
    dek: 'I appreciate games that make it easy to step away when the kind of game allows it.',
    related: ['i-don-t-want-a-streak-to-decide-whether-i-enjoy-something', 'i-d-like-some-choice-about-when-software-updates']
  },
  {
    slug: 'i-d-like-to-turn-subtitles-on-before-the-story-starts', date: '2026-10-14', category: 'Games',
    title: "I'd Like to Turn Subtitles On Before the Story Starts",
    dek: 'If the opening scene matters, the settings that help people follow it should be available first.',
    related: ['a-website-should-let-me-use-the-keyboard-too', 'the-technology-behind-a-performance-interests-me-too']
  },
  {
    slug: 'a-game-s-sound-settings-deserve-their-own-attention', date: '2026-10-13', category: 'Games',
    title: "A Game's Sound Settings Deserve Their Own Attention",
    dek: "Music, effects, and dialogue don't all need to be controlled by the same slider.",
    related: ['the-technology-behind-a-performance-interests-me-too', 'a-website-should-let-me-use-the-keyboard-too']
  },
  {
    slug: 'why-driving-games-appeal-to-me', date: '2026-10-12', category: 'Games',
    title: 'Why Driving Games Appeal to Me',
    dek: 'Sometimes the enjoyable part of a game is simply moving through it.',
    related: ['chess-video-games-and-the-art-of-thinking-ahead', 'things-i-have-strong-opinions-about-for-no-reason']
  },
  {
    slug: 'why-i-want-to-try-a-tool-before-making-an-account', date: '2026-10-11', category: 'Projects',
    title: 'Why I Want to Try a Tool Before Making an Account',
    dek: 'If a tool can show me what it does before asking me to sign up, I appreciate the chance to explore.',
    related: ['a-demo-tells-me-more-than-a-feature-list', 'please-let-me-see-the-price-before-i-get-invested']
  },
  {
    slug: 'when-notifications-become-background-noise', date: '2026-10-10', category: 'Personal',
    title: 'When Notifications Become Background Noise',
    dek: 'A notification gets my attention. I think an app should have a good reason to ask for it.',
    related: ['i-d-like-some-choice-about-when-software-updates', 'i-don-t-want-a-streak-to-decide-whether-i-enjoy-something']
  },
  {
    slug: 'please-let-me-see-the-price-before-i-get-invested', date: '2026-10-09', category: 'Projects',
    title: 'Please Let Me See the Price Before I Get Invested',
    dek: "I'd rather understand the cost of a tool while I'm deciding whether it fits what I need.",
    related: ['why-i-want-to-try-a-tool-before-making-an-account', 'why-i-build-things-nobody-asked-for']
  },
  {
    slug: 'undo-makes-me-more-willing-to-experiment', date: '2026-10-08', category: 'Development',
    title: 'Undo Makes Me More Willing to Experiment',
    dek: "It's easier to try an unfamiliar option when I know how to get back to where I started.",
    related: ['where-is-my-work-actually-being-saved', 'i-want-my-work-to-be-able-to-leave-an-app']
  },
  {
    slug: 'i-want-my-work-to-be-able-to-leave-an-app', date: '2026-10-07', category: 'Development',
    title: 'I Want My Work to Be Able to Leave an App',
    dek: "If I make something in a tool, I'd like a practical way to keep using it elsewhere.",
    related: ['where-is-my-work-actually-being-saved', 'the-part-of-apis-that-interests-me']
  },
  {
    slug: 'the-first-screen-of-an-empty-app', date: '2026-10-06', category: 'Development',
    title: 'The First Screen of an Empty App',
    dek: 'An app without any projects yet still needs to feel like somewhere you can begin.',
    related: ['an-error-message-should-give-me-a-next-step', 'sometimes-the-menu-is-the-hardest-part-of-starting-a-game']
  },
  {
    slug: 'an-error-message-should-give-me-a-next-step', date: '2026-10-05', category: 'Development',
    title: 'An Error Message Should Give Me a Next Step',
    dek: 'Knowing that something failed is useful. Understanding what I can do about it is better.',
    related: ['describe-the-bug-before-trying-to-fix-it', 'the-first-screen-of-an-empty-app']
  },
  {
    slug: 'naming-things-is-part-of-designing-them', date: '2026-10-04', category: 'Development',
    title: 'Naming Things Is Part of Designing Them',
    dek: 'A clever name can be fun. A clear label helps someone know what happens next.',
    related: ['tell-me-what-s-changed-in-words-i-can-use', 'a-readme-is-my-first-conversation-with-a-project']
  },
  {
    slug: 'a-demo-tells-me-more-than-a-feature-list', date: '2026-10-03', category: 'Development',
    title: 'A Demo Tells Me More Than a Feature List',
    dek: 'Before I read every feature, I want to see what using the thing actually looks like.',
    related: ['why-i-want-to-try-a-tool-before-making-an-account', 'the-first-screen-of-an-empty-app']
  },
  {
    slug: 'what-i-wish-a-free-programming-course-included', date: '2026-10-02', category: 'Development',
    title: 'What I Wish a Free Programming Course Included',
    dek: 'Free access matters to me, but so does what happens after someone opens the first lesson.',
    related: ['learning-to-code-when-you-already-have-an-idea', 'rebuilding-devfoundy-academy-a-new-chapter-in-learning']
  },
  {
    slug: 'do-i-even-need-a-logo-yet', date: '2025-11-04', category: 'Old notebook',
    title: 'do i even need a logo yet',
    dek: 'A small branding question with a fairly unfinished answer.',
    related: ['naming-things-is-part-of-designing-them', 'random-colours-probably-too-random']
  },
  {
    slug: 'the-learn-everything-plan', date: '2025-09-21', category: 'Old notebook',
    title: 'the learn-everything plan',
    dek: "An old approach I wouldn't use as a plan now: learn all the tools first, somehow.",
    related: ['learning-to-code-when-you-already-have-an-idea', 'maybe-just-put-everything-on-one-website']
  },
  {
    slug: 'random-colours-probably-too-random', date: '2025-08-13', category: 'Old notebook',
    title: 'random colours, probably too random',
    dek: 'A very loose colour-tool idea with one fairly obvious missing part.',
    related: ['choosing-colours-beyond-the-first-screenshot', 'do-i-even-need-a-logo-yet']
  },
  {
    slug: 'is-this-an-app-or-just-a-list-of-links', date: '2025-07-26', category: 'Old notebook',
    title: 'is this an app or just a list of links',
    dek: 'A resource-organising idea that might not need building at all.',
    related: ['maybe-just-put-everything-on-one-website', 'when-code-is-worth-reusing']
  },
  {
    slug: 'a-game-idea-without-much-of-a-game', date: '2025-06-09', category: 'Old notebook',
    title: 'a game idea without much of a game',
    dek: "Mostly a setting. The actual thing you'd do is still missing.",
    related: ['why-i-want-to-try-game-development-again', 'from-playing-games-to-designing-one']
  },
  {
    slug: 'maybe-just-put-everything-on-one-website', date: '2025-05-17', category: 'Old notebook',
    title: 'maybe just put everything on one website',
    dek: "An old all-in-one website idea. This isn't the current plan.",
    related: ['is-this-an-app-or-just-a-list-of-links', 'why-i-started-devfoundy']
  }
];

export const START_HERE = [
  { slug: 'why-i-build-things-nobody-asked-for', reason: 'Why the projects exist' },
  { slug: 'ai-is-changing-programming-what-does-it-mean-to-be-a-developer', reason: 'On AI and writing code' },
  { slug: 'chess-video-games-and-the-art-of-thinking-ahead', reason: 'Away from the editor' }
];

/* Reading order, oldest first. */
export const SERIES = [
  {
    name: 'AI attraction research',
    about: 'Why the project began, what the first paper covers, and the survey planned next.',
    slugs: [
      'why-im-researching-romantic-attraction-to-ai',
      'inside-paper-one-ai-attachment-and-attraction',
      'planning-paper-two-from-hypotheses-to-data'
    ]
  },
  {
    name: 'Building DevFoundy',
    about: 'How the studio started, what it makes, and what it costs to keep going.',
    slugs: [
      'why-i-started-devfoundy',
      'why-i-build-things-nobody-asked-for',
      'rebuilding-devfoundy-academy-a-new-chapter-in-learning',
      'the-hidden-cost-of-building-everything'
    ]
  },
  {
    name: 'Games I think about',
    about: 'Short notes on the small decisions that make a game easier to enjoy.',
    slugs: [
      'why-driving-games-appeal-to-me',
      'a-game-s-sound-settings-deserve-their-own-attention',
      'i-d-like-to-turn-subtitles-on-before-the-story-starts',
      'the-option-to-pause',
      'what-makes-me-curious-about-an-indie-game',
      'sometimes-the-menu-is-the-hardest-part-of-starting-a-game'
    ]
  }
];
