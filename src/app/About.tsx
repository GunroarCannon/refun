// How Re:Fun helps: the psychology behind each part of the app, in plain words, with how sure we are.
// Tucked away under Settings, About. The sources are listed in docs/02-learning-science.md.
import { IconBack } from '../ui/icons';

interface Part { title: string; what: string; why: string; source: string }

const PARTS: Part[] = [
  {
    title: 'Questions come first',
    what: 'You answer before you are taught, and reviews hide the options so you try to remember first.',
    why: 'Pulling an answer out of your memory makes it easier to pull out next time. Across 222 studies with 48,478 students, quizzing raised classroom results by a medium amount. Recalling beats recognising from a list.',
    source: 'Yang and others, 2021; Rowland, 2014',
  },
  {
    title: 'What you miss comes back, days later',
    what: 'A missed skill returns after 1 day, then 3, 7, 14 and 28, squeezed closer together as the exam gets near.',
    why: 'Spreading practice out beats cramming it into one night. The best gap depends on how far away the test is, which is why the gaps shrink as March comes.',
    source: 'Cepeda and others, 2008',
  },
  {
    title: 'Every answer has a why',
    what: 'The split shows why the right answer is right, and why the one you picked is not.',
    why: 'Feedback helps on average, but only the kind that explains. Explaining your wrong option also stops multiple choice from teaching you the wrong thing by accident.',
    source: 'Wisniewski and others, 2020; Butler and Roediger, 2008',
  },
  {
    title: 'Calculations come mixed up',
    what: 'Physics and Chemistry sets mix topics, and Which Formula? is all about choosing the method. Word lists are learned in small groups first.',
    why: 'Mixing makes you practise the hard part: deciding which method fits. In one school study the benefit was even bigger a month later. For new words, mixing hurt, so we do not.',
    source: 'Rohrer and others, 2015; Brunmair and Richter, 2019',
  },
  {
    title: 'Worked examples that fade',
    what: 'A new kind of sum starts with an example. After two right answers in a row, you get the question alone.',
    why: 'Examples help beginners and get in the way of people who can already do it. So they come off once you can.',
    source: 'Sweller, 1988; Kalyuga and others, 2003',
  },
  {
    title: 'Sure or not sure',
    what: 'About half the time, the app asks how sure you are. A sure answer that was wrong goes to the front of the queue.',
    why: 'Mistakes you were confident about are surprisingly easy to fix once you notice them. Aunty Sure is there to help you notice.',
    source: 'Butterfield and Metcalfe, 2001',
  },
  {
    title: 'The Hall feels like the real thing',
    what: '180 questions, 120 minutes, the same keys as the exam computer.',
    why: 'In a study of UTME candidates in Osun State, those who had sat computer tests six or more times scored better. It shows a link, not proof, but practising the keys costs little.',
    source: 'Abdulkareem and Lennon, 2023',
  },
  {
    title: 'After ___, one session',
    what: 'Your cue from the first day ties studying to something you already do.',
    why: '"When this happens, I will do that" plans get followed more often than good intentions.',
    source: 'Gollwitzer and Sheeran, 2006',
  },
  {
    title: 'Teach Kiki',
    what: 'You explain a topic to a made-up student who knows nothing. Kiki answers a quiz using only the words you gave it, so its score shows what your explanation covered and what it left out.',
    why: 'This is called the protégé effect: people learn more when they study in order to teach, and more again when they actually explain without notes. Much of the gain seems to come from having to pull the ideas out of memory and put them in your own words, which is retrieval practice in another form. Students who taught a computer character also tried harder for it than for themselves. Kiki is not clever on purpose: it only matches your words, so a vague or wrong explanation shows up straight away.',
    source: 'Nestojko and others, 2014; Fiorella and Mayer, 2013; Koh, Lee and Lim, 2018; Chase and others, 2009',
  },
  {
    title: 'Rivals, games and the cast',
    what: 'Made-up rivals who get smarter each week, games that use the same questions, and characters who stand for common mistakes.',
    why: 'Games give a modest lift to learning and motivation. Leaderboards against real people can backfire, so your rivals are made up and never mock you. Each character is a real mistake, so the joke carries the lesson.',
    source: 'Sailer and Homner, 2020; Hanus and Fox, 2015',
  },
];

export function About() {
  return (
    <main class="screen bare about">
      <a class="btn quietbtn" href="#/settings" style={{ paddingLeft: 0 }}><IconBack /> Settings</a>
      <span class="kicker">ABOUT</span>
      <h1>How Re:Fun helps you learn</h1>
      <p>Every part of the app is there for a reason from the psychology of learning. Here is the reason, and how sure the research is. The numbers come from other students in other places, so they are a guide, not a promise.</p>

      {PARTS.map((p) => (
        <section key={p.title} class="card">
          <h3 style={{ marginTop: 0 }}>{p.title}</h3>
          <p><b>{p.what}</b></p>
          <p>{p.why}</p>
          <p class="ev">{p.source}</p>
        </section>
      ))}

      <h2>The placebo, said openly</h2>
      <p>Re:Fun uses a placebo, and tells you so. Before the first session of the day there is a short ready ritual: two slow breaths and one line. Before a mock, you can write down your worries first.</p>
      <section class="card">
        <h3 style={{ marginTop: 0 }}>Why a placebo you know about can still work</h3>
        <p>A placebo works through expectation. In one well-known study, people given pills they were told were placebos still felt better than people given nothing. That was for a stomach condition, not exams, so we do not know how much it helps studying.</p>
        <p class="ev">Kaptchuk and others, 2010</p>
      </section>
      <section class="card">
        <h3 style={{ marginTop: 0 }}>Nerves as energy</h3>
        <p>Students told that a racing heart before a test is the body getting ready, not a warning sign, did better on a maths test than students who were not told. That is why the ritual says butterflies are energy.</p>
        <p class="ev">Jamieson and others, 2010</p>
      </section>
      <section class="card">
        <h3 style={{ marginTop: 0 }}>Writing worries down</h3>
        <p>Ten minutes writing about worries just before an exam raised scores, mostly for anxious students. It is one team's result, so it stays optional. Nothing you write is saved.</p>
        <p class="ev">Ramirez and Beilock, 2011</p>
      </section>
      <p>What the placebo never does: fake a score, inflate your progress, or promise a result. The numbers you see are always real. The ritual costs twenty seconds, and you can turn it off in Settings.</p>

      <h2>What Re:Fun will not do</h2>
      <ul>
        <li>Show a "predicted JAMB score". JAMB does not publish its formula, so any number would be a guess.</li>
        <li>Punish a missed day. It counts the days you studied, never the days you did not.</li>
        <li>Keep you up. Late at night it suggests sleep once, because memories are filed while you sleep.</li>
        <li>Send anything about you anywhere. Everything stays on this phone.</li>
      </ul>
      <p class="quiet small">If worry is stopping you from sleeping or eating for more than a few days, talk to an adult you trust, a school counsellor or a doctor. An app is not the answer to that.</p>
    </main>
  );
}
