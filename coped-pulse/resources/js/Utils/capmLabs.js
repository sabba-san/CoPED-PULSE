import { VIBE_LABS } from './vibeLabs.js';

/**
 * Practice labs for the CAPM course (web-16), keyed by module id like schoolActivities.js.
 * Scenarios stay in English, like the CAPM lessons and the exam. Labels around them are translated.
 *
 * lab  = { id, parts }
 * part = { id, kind: 'choices' | 'match' | 'path' | 'sandbox' | 'task', figure?, items }
 * item = { id, text, options, answer, why, notes: { [wrong option]: why it is wrong }, tap? }
 *   tap: the options are points on the part's figure, not buttons.
 */

/** Activities of the critical path lab. Durations in days, all finish-to-start. */
export const NETWORK = [
  { id: 'A', days: 3, after: [] },
  { id: 'B', days: 4, after: ['A'] },
  { id: 'C', days: 2, after: ['A'] },
  { id: 'D', days: 5, after: ['B', 'C'] },
];

/** Forward and backward pass. Activities must be listed after the ones they depend on. */
export function computeNetwork(activities) {
  const nodes = {};
  for (const { id, days, after } of activities) {
    const es = Math.max(0, ...after.map((prev) => nodes[prev].ef));
    nodes[id] = { es, ef: es + days };
  }
  const duration = Math.max(...Object.values(nodes).map((node) => node.ef));
  for (const { id, days } of [...activities].reverse()) {
    const next = activities.filter((activity) => activity.after.includes(id));
    const lf = Math.min(duration, ...next.map((activity) => nodes[activity.id].ls));
    nodes[id] = { ...nodes[id], ls: lf - days, lf, tf: lf - nodes[id].ef };
  }
  return { duration, nodes, critical: activities.map((a) => a.id).filter((id) => nodes[id].tf === 0) };
}

/** Hours remaining at the end of each day. Index 0 is the start of the sprint. */
export const BURNDOWN = {
  ideal: [500, 400, 300, 200, 100, 0],
  actual: [500, 380, 290, 260, 260, 140],
};

export const EVM_PRESETS = [
  { id: 'campus', label: 'CampusGo, Week 8', values: { bac: 15000, pv: 9600, ev: 8160, ac: 8900 } },
  { id: 'fence', label: 'The Fence, Day 3', values: { bac: 4000, pv: 3000, ev: 2500, ac: 2800 } },
];

/** Ratios are null when they cannot be calculated yet (nothing planned, spent or earned). */
export function computeEvm({ bac, pv, ev, ac }) {
  const sv = ev - pv;
  const cv = ev - ac;
  const cpi = ac > 0 ? ev / ac : null;
  return {
    sv,
    cv,
    spi: pv > 0 ? ev / pv : null,
    cpi,
    eac: cpi ? bac / cpi : null,
    schedule: sv > 0 ? 'ahead' : sv < 0 ? 'behind' : 'on',
    cost: cv > 0 ? 'under' : cv < 0 ? 'over' : 'on',
  };
}

/** Gives every item in a group the same options and the same notes about them. */
const group = (notes, items) => items.map((item) => ({ options: Object.keys(notes), notes, ...item }));

const TRIAGE = group(
  {
    Risk: 'A risk is uncertain: it may or may not happen. Look for “may”, “might” or “could”.',
    Issue: 'An issue has already happened, or is happening now, and needs action.',
    Assumption: 'An assumption is accepted as true for planning, without proof. Look for “believe” or “expect”.',
    Constraint: 'A constraint is a fixed limit the team must work within.',
  },
  [
    { id: 'sdk-late', text: 'The QR SDK vendor may deliver 2 weeks late, threatening go-live.', answer: 'Risk', why: 'It is an uncertain future event. The key word is “may”.' },
    { id: 'api-down', text: 'The primary API gateway has been down for 6 hours, blocking Sprint 3 testing.', answer: 'Issue', why: 'It has already happened. Record it in the issue log and act on it now.' },
    { id: 'budget-fixed', text: 'The project budget is fixed at RM 15,000 and must launch on Tech Fest Day 1.', answer: 'Constraint', why: 'The budget and the date are fixed limits that the team cannot negotiate.' },
    { id: 'sandbox-approval', text: 'The team believes UUM IT will grant sandbox approval by Week 8.', answer: 'Assumption', why: 'The team accepts it as true for planning, but has no proof yet.' },
    { id: 'iso', text: 'The system must comply with ISO 27001 security standards.', answer: 'Constraint', why: 'It is a mandatory standard, so it limits how the work can be done.' },
    { id: 'exam-week', text: 'A senior developer might be unavailable during final exam week.', answer: 'Risk', why: 'It is a future possibility with a probability and an impact.' },
    { id: 'sign-off', text: 'Two stakeholders are currently refusing to sign off Sprint 1 deliverables.', answer: 'Issue', why: 'The problem is active now. The key word is “currently”.' },
    { id: 'devices', text: 'We expect all 50 beta testers to have Android 10+ or iOS 15+ devices.', answer: 'Assumption', why: 'It is a planning belief that nobody has confirmed.' },
  ]
);

const PATH = [
  {
    id: 'path',
    kind: 'path',
    answer: 'A,B,D',
    why: 'A-B-D takes 3 + 4 + 5 = 12 days. A-C-D takes 3 + 2 + 5 = 10 days. The longest path is the critical path, so A, B and D have no float.',
  },
];

const SCHEDULE = [
  {
    id: 'duration',
    text: 'What is the minimum project duration?',
    options: ['10 days', '12 days', '14 days'],
    answer: '12 days',
    why: 'The critical path A-B-D sets it: 3 + 4 + 5 = 12 days.',
    notes: {
      '10 days': 'That is path A-C-D. The project also has to wait for B.',
      '14 days': 'That adds all four activities. B and C run at the same time.',
    },
  },
  {
    id: 'float-c',
    text: 'What is the total float of Activity C?',
    options: ['0 days', '2 days', '5 days'],
    answer: '2 days',
    why: 'C can start on day 3 and must start by day 5. Float = LS − ES = 5 − 3 = 2 days.',
    notes: {
      '0 days': 'Zero float means critical. C is not on the critical path.',
      '5 days': 'That is the late start of C. Subtract its early start.',
    },
  },
  {
    id: 'float-drill',
    text: 'Exam drill: an activity has ES = 4, LS = 12, EF = 20 and LF = 28. What is its total float?',
    options: ['8 days', '16 days', '24 days'],
    answer: '8 days',
    why: 'Float = LS − ES = 12 − 4 = 8 days. LF − EF = 28 − 20 gives the same answer.',
    notes: {
      '16 days': 'That is the duration: EF − ES.',
      '24 days': 'That is LF − ES. Compare start with start, or finish with finish.',
    },
  },
  {
    id: 'compression',
    text: 'Activity B slips by 2 days. You have extra budget and add overtime developers to Activity B. Which technique is this?',
    options: ['Fast tracking', 'Crashing'],
    answer: 'Crashing',
    why: 'Crashing adds resources, so it usually costs more. It works here because B is on the critical path.',
    notes: {
      'Fast tracking': 'Fast tracking overlaps activities that were planned in sequence, which adds rework risk. Here you add people instead. Both only help on the critical path.',
    },
  },
];

const CHART = [
  {
    id: 'first-behind',
    text: 'Tap the day on the Actual line where the team first fell behind the ideal burndown.',
    options: ['D1', 'D2', 'D3', 'D4', 'D5'],
    tap: true,
    answer: 'D3',
    why: 'D3 is the first point above the ideal line: 260 hours remain, but only 200 were planned.',
    notes: {
      D1: 'On D1, 380 hours remain and 400 were planned. The team is ahead.',
      D2: 'On D2, 290 hours remain and 300 were planned. The team is still ahead.',
      D4: 'The team is behind on D4, but it fell behind earlier.',
      D5: 'The team is behind on D5, but it fell behind earlier.',
    },
  },
  {
    id: 'flat-line',
    text: 'Between D3 and D4 the Actual line is completely flat (260 to 260). What does this most likely signal?',
    options: ['The team finished early', 'An impediment is blocking progress', 'The sprint scope was reduced'],
    answer: 'An impediment is blocking progress',
    why: 'No work was burned down for a whole day. Ask about it at the Daily Scrum and help to remove the cause.',
    notes: {
      'The team finished early': 'Finished means zero hours remaining. Here 260 hours remain.',
      'The sprint scope was reduced': 'Less scope would make the line drop, not stay flat.',
    },
  },
];

const VELOCITY = [
  {
    id: 'velocity',
    text: 'The backlog has 110 story points. The team’s velocity is 20 points per sprint. How many full sprints are required?',
    options: ['5 sprints', '6 sprints', '7 sprints'],
    answer: '6 sprints',
    why: '110 ÷ 20 = 5.5. The last half still needs a sprint, so round up to 6.',
    notes: {
      '5 sprints': '5 × 20 = 100 points, so 10 points would be left.',
      '7 sprints': '6 × 20 = 120 points already covers the backlog.',
    },
  },
  {
    id: 'urgent-feature',
    text: 'Midway through a sprint at full capacity, the Product Owner brings an urgent client feature. What is BEST?',
    options: [
      'Add it to the current sprint and work overtime',
      'Add it to the Product Backlog for prioritization in a future sprint',
      'Reject it, because scope is fixed',
    ],
    answer: 'Add it to the Product Backlog for prioritization in a future sprint',
    why: 'The team is at full capacity. The backlog keeps the request visible, and the Product Owner can put it first in the next sprint.',
    notes: {
      'Add it to the current sprint and work overtime': 'This puts the Sprint Goal at risk, and overtime is not a sustainable pace.',
      'Reject it, because scope is fixed': 'Agile teams welcome change. The question is when to do the work.',
    },
  },
];

const STAKEHOLDERS = group(
  {
    'Manage Closely': 'This is for high power and high interest.',
    'Keep Satisfied': 'This is for high power and low interest.',
    'Keep Informed': 'This is for low power and high interest.',
    Monitor: 'This is for low power and low interest.',
  },
  [
    { id: 'sponsor', text: 'High power, high interest: Project Sponsor', answer: 'Manage Closely', why: 'They can change the project and care about it, so involve them often.' },
    { id: 'cfo', text: 'High power, low interest: Senior Executive or CFO', answer: 'Keep Satisfied', why: 'They can stop the project. Send short, relevant updates.' },
    { id: 'beta-users', text: 'Low power, high interest: Beta End Users', answer: 'Keep Informed', why: 'They care about the result, so share progress regularly.' },
    { id: 'peripheral', text: 'Low power, low interest: Peripheral Staff', answer: 'Monitor', why: 'Little effort is needed. Check whether their position changes.' },
  ]
);

const ARTIFACTS = group(
  {
    'Use Case Diagram': 'This shows how users (actors) and a system interact to reach a goal.',
    'Requirements Traceability Matrix (RTM)': 'This links each requirement to its business need, deliverable and test.',
    '8 new channels': 'This is a number of communication channels, not a document.',
    'Acceptance Criteria': 'These are the conditions a deliverable must meet to be accepted.',
  },
  [
    { id: 'rtm', text: 'Track whether every approved requirement is tested and delivered', answer: 'Requirements Traceability Matrix (RTM)', why: 'The RTM follows each requirement from its business need to its test.' },
    { id: 'use-case', text: 'Visualize system-user interactions to complete a goal', answer: 'Use Case Diagram', why: 'It shows the actors and what they do with the system.' },
    { id: 'acceptance', text: 'Define testable conditions that confirm a deliverable is ready', answer: 'Acceptance Criteria', why: 'Agree on them before the work starts, then test against them.' },
    { id: 'channels', text: 'A project grows from 8 to 9 stakeholders. How many NEW communication channels are added? Use n(n − 1) ÷ 2.', answer: '8 new channels', why: '9 people have 36 channels and 8 people have 28. 36 − 28 = 8.' },
  ]
);

const EVM_CHALLENGE = [
  {
    id: 'evm-values',
    text: 'AC = RM 4,000, PV = RM 5,000 and EV = RM 5,500. How is the project doing?',
    options: ['Behind schedule & over budget', 'Ahead of schedule & over budget', 'Ahead of schedule & under budget'],
    answer: 'Ahead of schedule & under budget',
    why: 'SV = 5,500 − 5,000 = +500, and CV = 5,500 − 4,000 = +1,500. Both are positive, so both are good.',
    notes: {
      'Behind schedule & over budget': 'Start with EV and subtract. SV = EV − PV and CV = EV − AC. Negative is bad.',
      'Ahead of schedule & over budget': 'The schedule is right. Now check the cost: CV = EV − AC.',
    },
  },
  {
    id: 'evm-indexes',
    text: 'SPI = 0.75 and CPI = 1.05. How is the project doing?',
    options: ['Behind schedule & under budget', 'Ahead of schedule & over budget', 'Behind schedule & over budget'],
    answer: 'Behind schedule & under budget',
    why: 'SPI is below 1, so the schedule is behind. CPI is above 1, so the cost is under budget.',
    notes: {
      'Ahead of schedule & over budget': 'It is the other way round. Above 1 is good and below 1 is bad.',
      'Behind schedule & over budget': 'The schedule is right. A CPI of 1.05 is above 1, which is good.',
    },
  },
  {
    id: 'evm-percent',
    text: 'A 12-month project is 5 months in, so 41.7% of the work was planned. 50% is completed. What is the SPI?',
    options: ['SPI = 0.83 (Behind schedule)', 'SPI = 1.00 (On schedule)', 'SPI = 1.20 (Ahead of schedule)'],
    answer: 'SPI = 1.20 (Ahead of schedule)',
    why: 'SPI = EV ÷ PV = 50 ÷ 41.7 = 1.20. Above 1 means ahead of schedule.',
    notes: {
      'SPI = 0.83 (Behind schedule)': 'That is PV ÷ EV. Put EV on top.',
      'SPI = 1.00 (On schedule)': 'That needs the completed work to equal the planned work.',
    },
  },
];

const RISK_RESPONSES = group(
  {
    Avoid: 'Avoid removes the threat completely, by changing the plan.',
    Mitigate: 'Mitigate lowers the probability or the impact, but the threat remains.',
    Transfer: 'Transfer moves the impact to someone else, such as through a contract or insurance.',
    Exploit: 'Exploit makes sure that an opportunity happens.',
    'Accept (Passive)': 'Passive acceptance means recording the risk and taking no action.',
  },
  [
    { id: 'custom-build', text: 'Switch from 3rd-party QR SDK to custom build to eliminate SDK delay', answer: 'Avoid', why: 'The plan changes, so the SDK can no longer cause a delay.' },
    { id: 'penalty', text: 'Add a vendor penalty clause for >4h API outage', answer: 'Transfer', why: 'The contract moves the cost of an outage to the vendor.' },
    { id: 'pre-audit', text: 'Run a pre-audit security demo in Week 7 to reduce IT rejection chance', answer: 'Mitigate', why: 'Rejection is still possible, but less likely.' },
    { id: 'strongest-dev', text: 'Assign your strongest API developer exclusively to guarantee early launch', answer: 'Exploit', why: 'An early launch is an opportunity, and “guarantee” means making sure that it happens.' },
    { id: 'minor-glitch', text: 'Log a minor UI glitch and take no proactive action', answer: 'Accept (Passive)', why: 'The risk is recorded, and nothing is done unless it happens.' },
  ]
);

export const CAPM_LABS = {
  ...VIBE_LABS,
  'm-capm-1': { id: 'triage', parts: [{ id: 'sort', kind: 'choices', items: TRIAGE }] },
  'm-capm-2': {
    id: 'schedule',
    parts: [
      { id: 'network', kind: 'path', figure: 'network', items: PATH },
      { id: 'float', kind: 'choices', items: SCHEDULE },
    ],
  },
  'm-capm-3': {
    id: 'agile',
    parts: [
      { id: 'burndown', kind: 'choices', figure: 'burndown', items: CHART },
      { id: 'velocity', kind: 'choices', items: VELOCITY },
    ],
  },
  'm-capm-4': {
    id: 'analysis',
    parts: [
      { id: 'stakeholders', kind: 'match', items: STAKEHOLDERS },
      { id: 'artifacts', kind: 'match', items: ARTIFACTS },
    ],
  },
  'm-capm-5': {
    id: 'exam',
    parts: [
      { id: 'sandbox', kind: 'sandbox', items: [] },
      { id: 'challenge', kind: 'choices', items: EVM_CHALLENGE },
      { id: 'responses', kind: 'match', items: RISK_RESPONSES },
    ],
  },
};

export const getLabItems = (lab) => lab.parts.flatMap((part) => part.items);

export function scoreLab(lab, answers = {}) {
  const items = getLabItems(lab);
  return { score: items.filter((item) => answers[item.id] === item.answer).length, total: items.length };
}

export function isLabSolved(lab, answers) {
  const { score, total } = scoreLab(lab, answers);
  return score === total;
}
