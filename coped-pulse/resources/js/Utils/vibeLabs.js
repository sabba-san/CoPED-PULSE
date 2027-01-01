/**
 * Labs for the Vibe Coding course (web-25), in the shape described in capmLabs.js.
 * Each module has two scenarios to judge, then its step of the club event page project.
 * part kind 'task' = { prompt, done }: a prompt to copy and a list to check the result against. It is not scored.
 */
export const VIBE_LABS = {
  'm-vibe-1': {
    id: 'vibeFirstPage',
    parts: [
      {
        id: 'vibeScenarios',
        kind: 'choices',
        items: [
          {
            id: 'vibe-1-prompt',
            text: 'Aina types: “Make a nice website for my club event.” What is the main problem?',
            options: ['It is too polite.', 'It does not give the event details.', 'It does not use coding words.'],
            answer: 'It does not give the event details.',
            why: 'AI must guess the name, date and place, so it may make them up.',
            notes: {
              'It is too polite.': 'Polite words do no harm. Missing facts do.',
              'It does not use coding words.': 'Plain words are fine. AI needs clear facts.',
            },
          },
          {
            id: 'vibe-1-result',
            text: 'Your page looks great. It also says “Only 50 seats left!” You never gave a number. What should you do?',
            options: ['Keep it, because it makes people hurry.', 'Change it to 30 seats.', 'Ask AI to remove it, then check for other extras.'],
            answer: 'Ask AI to remove it, then check for other extras.',
            why: 'You remove the false claim. One made-up detail means there may be more.',
            notes: {
              'Keep it, because it makes people hurry.': 'It may be false, and it could mislead students.',
              'Change it to 30 seats.': 'That is still a made-up number.',
            },
          },
        ],
      },
      {
        id: 'vibeTask',
        kind: 'task',
        items: [],
        prompt: `Make a simple one-page website for a student club event. Put the HTML and CSS in one file. Most readers will use a phone.

Club: Board Games Club
Event: Games Night
Date: Friday, 12 March 2027
Time: 8.00 pm to 10.00 pm
Place: Student Centre, Room 2
Cost: Free
Bring: your favourite game
Contact: To be confirmed

Use only these details. If something is missing, write "To be confirmed". Do not add a form, a login or photos.`,
        done: [
          'You can see your page.',
          'All eight details are correct.',
          'You found and removed any extras.',
          'You saved the chat or the index.html file.',
        ],
      },
    ],
  },
  'm-vibe-2': {
    id: 'vibePlanPage',
    parts: [
      {
        id: 'vibeScenarios',
        kind: 'choices',
        items: [
          {
            id: 'vibe-2-prompt',
            text: 'Hafiz wants the place to be easier to see. Which prompt is best?',
            options: [
              '“Fix the page.”',
              '“Make the place bigger. Do not change anything else.”',
              '“Make the place bigger, change the colours and add a menu.”',
            ],
            answer: '“Make the place bigger. Do not change anything else.”',
            why: 'It asks for one clear change and protects the rest.',
            notes: {
              '“Fix the page.”': 'AI does not know what to fix.',
              '“Make the place bigger, change the colours and add a menu.”': 'That is three changes. A mistake will be harder to find.',
            },
          },
          {
            id: 'vibe-2-result',
            text: 'You asked for a blue heading. The heading is blue, but the time now says 9.00 pm. What should you do?',
            options: [
              'Keep it. The heading is right.',
              'Start a new page.',
              'Ask AI to change the time back to 8.00 pm, then check all the facts.',
            ],
            answer: 'Ask AI to change the time back to 8.00 pm, then check all the facts.',
            why: 'AI can change things you did not ask for.',
            notes: {
              'Keep it. The heading is right.': 'Students would come at the wrong time.',
              'Start a new page.': 'You do not need to. One small fix is enough.',
            },
          },
        ],
      },
      {
        id: 'vibePlan',
        kind: 'task',
        items: [],
        prompt: `Here is the plan for my club event page.

Who:

What:

Must have:

Must not have:

Check:

Do not write code yet. First, ask me up to 3 questions about anything that is not clear.`,
        done: [
          'You filled in all five lines of the plan.',
          'Your page matches the plan.',
          'You made one small change.',
          'All event details are still correct.',
          'You or a friend can find the time and place in 10 seconds.',
        ],
      },
    ],
  },
  'm-vibe-3': {
    id: 'vibeFixPage',
    parts: [
      {
        id: 'vibeScenarios',
        kind: 'choices',
        items: [
          {
            id: 'vibe-3-report',
            text: 'On Siti’s phone, the date is cut off. Which message helps AI most?',
            options: [
              '“My page is broken. Fix it.”',
              '“Make a new page.”',
              '“On my phone, the date is cut off at the right side. I expected to see the full date. Fix only this.”',
            ],
            answer: '“On my phone, the date is cut off at the right side. I expected to see the full date. Fix only this.”',
            why: 'It says what happened, what she expected and what to fix.',
            notes: {
              '“My page is broken. Fix it.”': 'AI does not know what is wrong.',
              '“Make a new page.”': 'She could lose the parts that work.',
            },
          },
          {
            id: 'vibe-3-test',
            text: 'AI says, “The date is fixed.” You check your phone, and it is still cut off. What should you do?',
            options: [
              'Tell AI what you still see, and ask for one small fix.',
              'Trust AI and share the page.',
              'Ask AI to change the whole design.',
            ],
            answer: 'Tell AI what you still see, and ask for one small fix.',
            why: 'Your test is better proof than the AI’s message.',
            notes: {
              'Trust AI and share the page.': 'The problem is still there.',
              'Ask AI to change the whole design.': 'A big change can cause new problems.',
            },
          },
        ],
      },
      {
        id: 'vibeVersions',
        kind: 'choices',
        items: [
          {
            id: 'vibe-3-restore',
            text: 'Your page has four saved versions. Which one should you restore?',
            options: [
              'v1: First page. All facts correct.',
              'v2: Bigger date. All facts correct.',
              'v3: New colours. The place is missing.',
              'v4: Bigger title. The place is still missing.',
            ],
            answer: 'v2: Bigger date. All facts correct.',
            why: 'It is the newest version with all the facts.',
            notes: {
              'v1: First page. All facts correct.': 'It works, but you lose the bigger date.',
              'v3: New colours. The place is missing.': 'The place is already missing here.',
              'v4: Bigger title. The place is still missing.': 'It is the newest, but the place is still missing.',
            },
          },
          {
            id: 'vibe-3-name',
            text: 'You made the date bigger, and all the facts are correct. What is the best name for this save point?',
            options: ['“final”', '“new version”', '“Bigger date, all facts correct”'],
            answer: '“Bigger date, all facts correct”',
            why: 'It says what changed and that you checked it.',
            notes: {
              '“final”': 'You may change it again, and it does not say what is inside.',
              '“new version”': 'Every version is new at first.',
            },
          },
        ],
      },
      {
        id: 'vibeFix',
        kind: 'task',
        items: [],
        prompt: `There is a problem with my club event page.

What I did:

What I expected:

What happened:

Explain the cause in simple words. Fix only this problem. Do not change anything else. Give me the full page.`,
        done: [
          'You saved a good version before the change.',
          'You fixed one problem and tested it yourself.',
          'All event details are still correct.',
          'You restored an older version once.',
        ],
      },
    ],
  },
  'm-vibe-4': {
    id: 'vibeSharePage',
    parts: [
      {
        id: 'vibeScenarios',
        kind: 'choices',
        items: [
          {
            id: 'vibe-4-data',
            text: 'You want to show a sign-up list on your page. Which list is safe to use while testing?',
            options: [
              'Your classmates’ real names and phone numbers.',
              'Made-up names and student@example.com.',
              'Real names without phone numbers.',
            ],
            answer: 'Made-up names and student@example.com.',
            why: 'Nobody is harmed if others see it.',
            notes: {
              'Your classmates’ real names and phone numbers.': 'They did not agree to this.',
              'Real names without phone numbers.': 'A name can still identify someone.',
            },
          },
          {
            id: 'vibe-4-secret',
            text: 'You shared your project. Then you see a real password in the code. What should you do first?',
            options: ['Delete the file and say nothing.', 'Change the password.', 'Wait to see if anyone uses it.'],
            answer: 'Change the password.',
            why: 'The old one stops working, even if someone copied it.',
            notes: {
              'Delete the file and say nothing.': 'Older versions may still show it.',
              'Wait to see if anyone uses it.': 'That gives others time to use it.',
            },
          },
        ],
      },
      {
        id: 'vibeShare',
        kind: 'task',
        items: [],
        prompt: `Check my club event page before I share it.

List any private details, passwords, made-up facts, or parts that are hard to read on a phone.

Do not change the code yet. Explain each problem in simple words.`,
        done: [
          'You tested the page on a phone.',
          'All eight details are correct.',
          'The page has no private details or secrets.',
          'The top of the page says “Practice page - not a real event”.',
          'You opened the shared link yourself, or you know which step stopped you.',
        ],
      },
    ],
  },
};
