import type { GrammarTopic } from '../types';
import {
  ENDS_QUESTION,
  HAS_NEGATION,
  NEGATIVE_NOT_QUESTION,
  NOT_NEGATIVE,
  NOT_QUESTION,
} from './rules';

const CONDITIONAL_USAGE =
  'Cause and effect and hypothetical situations: Zero (universal truths), First (real future possibility) and Second (unreal or hypothetical).';
const PASSIVE_USAGE =
  'Focus on the action or the object that receives it, rather than on who performs it.';
const PHRASAL_USAGE =
  'Verbs combined with a preposition or adverb that create a new meaning.';

const ADVANCED_TOPICS: GrammarTopic[] = [
  {
    id: 'conditionals',
    title: 'Conditionals (Zero, First, Second)',
    subtitle: 'If + Present Simple, will and would for real and hypothetical situations.',
    difficulty: 'advanced',
    cards: [
      {
        kind: 'positive',
        label: 'Positive',
        usage: CONDITIONAL_USAGE,
        keyRule:
          'Zero: If + Present Simple, Present Simple. First: If + Present Simple, will + base verb. Second: If + Past Simple, would + base verb.',
        formula: 'If + condition, result (will / would + base verb)',
        examples: [
          { en: 'If you heat ice, it melts.', es: 'Si calientas hielo, se derrite.' },
          {
            en: 'If you study, you will pass the exam.',
            es: 'Si estudias, aprobarás el examen.',
          },
          { en: 'If I had money, I would travel.', es: 'Si tuviera dinero, viajaría.' },
        ],
      },
      {
        kind: 'negative',
        label: 'Negative',
        usage: CONDITIONAL_USAGE,
        keyRule:
          "Put not in the condition (don't / doesn't) or in the result (won't / wouldn't).",
        formula: "If + subject + don't/doesn't + base verb, subject + won't + base verb",
        examples: [
          {
            en: "If you don't study, you won't pass the exam.",
            es: 'Si no estudias, no aprobarás el examen.',
          },
        ],
      },
      {
        kind: 'interrogative',
        label: 'Interrogative',
        usage: CONDITIONAL_USAGE,
        keyRule:
          'Start with Will / Would + subject + base verb, then if + the condition.',
        formula: 'Will/Would + subject + base verb + if + subject + present/past verb + ?',
        examples: [
          {
            en: 'Will you pass the exam if you study?',
            es: '¿Aprobarás el examen si estudias?',
          },
        ],
      },
    ],
    esEn: [
      {
        id: 'cond-1',
        es: 'Si calientas hielo, se derrite.',
        answers: ['If you heat ice, it melts'],
      },
      {
        id: 'cond-2',
        es: 'Si estudias, aprobarás el examen.',
        answers: ['If you study, you will pass the exam', "If you study, you'll pass the exam"],
      },
      {
        id: 'cond-3',
        es: 'Si no estudias, no aprobarás el examen.',
        answers: [
          "If you don't study, you won't pass the exam",
          'If you do not study, you will not pass the exam',
        ],
      },
      {
        id: 'cond-4',
        es: 'Si tuviera dinero, viajaría por el mundo.',
        answers: [
          'If I had money, I would travel around the world',
          "If I had money, I'd travel around the world",
          'If I had money, I would travel the world',
        ],
      },
      {
        id: 'cond-5',
        es: '¿Aprobarás el examen si estudias?',
        answers: ['Will you pass the exam if you study'],
      },
    ],
    enEs: [
      {
        id: 'cond-6',
        en: 'If it rains, I will stay home.',
        reference: 'Si llueve, me quedaré en casa.',
        keywords: ['si llueve', 'casa'],
      },
      {
        id: 'cond-7',
        en: 'If I had time, I would learn French.',
        reference: 'Si tuviera tiempo, aprendería francés.',
        keywords: ['tiempo', 'frances'],
      },
      {
        id: 'cond-8',
        en: 'If you mix red and blue, you get purple.',
        reference: 'Si mezclas rojo y azul, obtienes morado.',
        keywords: ['mezcl', 'azul'],
      },
      {
        id: 'cond-9',
        en: 'Would you travel abroad if you won the lottery?',
        reference: '¿Viajarías al extranjero si ganaras la lotería?',
        keywords: ['viajar', 'loter'],
      },
    ],
    freeProduction: {
      minWords: 10,
      positive: [
        NOT_NEGATIVE,
        NOT_QUESTION,
        { pattern: /\bif\b/i, message: 'use if to introduce the condition.' },
        {
          pattern: /\b(will|would)\b|,\s*[a-z]+\s+[a-z]+\b/i,
          message: 'add a result clause after the comma: will / would (First/Second) or Present Simple (Zero).',
        },
      ],
      negative: [
        HAS_NEGATION,
        NEGATIVE_NOT_QUESTION,
        { pattern: /\bif\b/i, message: 'use if to introduce the condition.' },
        {
          pattern: /\b(don't|doesn't|do not|does not|won't|will not|wouldn't|would not)\b/i,
          message: "negative conditionals need don't/doesn't or won't/wouldn't.",
        },
      ],
      interrogative: [
        ENDS_QUESTION,
        { pattern: /\bif\b/i, message: 'keep if in the question.' },
        {
          pattern: /^(will|would|do|does|can|could)\b/i,
          message: 'questions start with Will / Would / Do / Does.',
        },
      ],
    },
  },
  {
    id: 'passive-voice',
    title: 'Passive Voice',
    subtitle: 'Be + past participle to focus on the action or the object.',
    difficulty: 'advanced',
    cards: [
      {
        kind: 'positive',
        label: 'Positive',
        usage: PASSIVE_USAGE,
        keyRule:
          'Form the passive with the verb to be (conjugated in the needed tense) + past participle.',
        formula: 'Object + be + past participle (+ by agent)',
        examples: [
          {
            en: 'The book was written by Gabriel García Márquez.',
            es: 'El libro fue escrito por Gabriel García Márquez.',
          },
          { en: 'English is spoken here.', es: 'Aquí se habla inglés.' },
        ],
      },
      {
        kind: 'negative',
        label: 'Negative',
        usage: PASSIVE_USAGE,
        keyRule: 'Put not after the verb to be, then the past participle.',
        formula: 'Object + be + not + past participle',
        examples: [
          {
            en: "The email wasn't sent yesterday.",
            es: 'El correo no fue enviado ayer.',
          },
        ],
      },
      {
        kind: 'interrogative',
        label: 'Interrogative',
        usage: PASSIVE_USAGE,
        keyRule: 'Start with the verb to be, then the object and the past participle.',
        formula: 'Be + object + past participle + ?',
        examples: [{ en: 'Is this car made in Japan?', es: '¿Este auto está hecho en Japón?' }],
      },
    ],
    esEn: [
      {
        id: 'pass-1',
        es: 'El libro fue escrito por Gabriel García Márquez.',
        answers: [
          'The book was written by Gabriel Garcia Marquez',
          'The book was written by Gabriel García Márquez',
        ],
      },
      {
        id: 'pass-2',
        es: 'Aquí se habla inglés.',
        answers: ['English is spoken here'],
      },
      {
        id: 'pass-3',
        es: 'El correo no fue enviado ayer.',
        answers: ["The email wasn't sent yesterday", 'The email was not sent yesterday'],
      },
      {
        id: 'pass-4',
        es: '¿Este auto está hecho en Japón?',
        answers: ['Is this car made in Japan'],
      },
      {
        id: 'pass-5',
        es: 'Los libros se venden en línea.',
        answers: ['The books are sold online'],
      },
    ],
    enEs: [
      {
        id: 'pass-6',
        en: 'The email was sent yesterday.',
        reference: 'El correo fue enviado ayer.',
        keywords: ['enviad', 'ayer'],
      },
      {
        id: 'pass-7',
        en: 'English is spoken in many countries.',
        reference: 'El inglés se habla en muchos países.',
        keywords: ['ingles', 'habla', 'pais'],
      },
      {
        id: 'pass-8',
        en: "The car wasn't repaired last week.",
        reference: 'El auto no fue reparado la semana pasada.',
        keywords: ['no', 'reparad'],
      },
      {
        id: 'pass-9',
        en: 'Was this bridge built in 1990?',
        reference: '¿Este puente fue construido en 1990?',
        keywords: ['puente', '1990'],
      },
    ],
    freeProduction: {
      minWords: 10,
      positive: [
        NOT_NEGATIVE,
        NOT_QUESTION,
        {
          pattern: /\b(am|is|are|was|were)\b/i,
          message: 'use a form of be (is, are, was, were).',
        },
        {
          pattern:
            /\b(am|is|are|was|were)\s+\w+(ed|en)\b|\b(am|is|are|was|were)\s+(made|written|spoken|built|sent|eaten|given|taken|seen|done|known|sold|told|held|found|born)\b/i,
          message: 'use be + past participle (e.g. is made, was written).',
        },
      ],
      negative: [
        HAS_NEGATION,
        NEGATIVE_NOT_QUESTION,
        {
          pattern: /\b(is not|are not|was not|were not|isn't|aren't|wasn't|weren't)\b/i,
          message: "use be + not (isn't, aren't, wasn't, weren't) + past participle.",
        },
      ],
      interrogative: [
        ENDS_QUESTION,
        {
          pattern: /^(am|is|are|was|were)\b/i,
          message: 'start with Is / Are / Was / Were.',
        },
      ],
    },
  },
  {
    id: 'phrasal-verbs',
    title: 'Phrasal Verbs',
    subtitle: 'wake up, turn on/off, look for, give up and put off.',
    difficulty: 'advanced',
    cards: [
      {
        kind: 'positive',
        label: 'Positive',
        usage: PHRASAL_USAGE,
        keyRule:
          'Key phrasal verbs: wake up (despertarse), turn on / off (encender / apagar), look for (buscar), give up (rendirse / dejar un hábito), put off (posponer).',
        formula: 'Subject + phrasal verb + complement',
        examples: [
          { en: 'I wake up at 6:00 AM.', es: 'Me despierto a las 6:00 AM.' },
          { en: 'They put off the meeting.', es: 'Ellos pospusieron la reunión.' },
        ],
      },
      {
        kind: 'negative',
        label: 'Negative',
        usage: PHRASAL_USAGE,
        keyRule:
          "Use don't / didn't + the phrasal verb; the particle stays with the verb.",
        formula: "Subject + don't/didn't + phrasal verb + complement",
        examples: [
          {
            en: "She didn't give up on her dreams.",
            es: 'Ella no se rindió con sus sueños.',
          },
          { en: "Don't give up!", es: '¡No te rindas!' },
        ],
      },
      {
        kind: 'interrogative',
        label: 'Interrogative',
        usage: PHRASAL_USAGE,
        keyRule: 'Start with Do / Does / Did, then the subject and the phrasal verb.',
        formula: 'Do/Does/Did + subject + phrasal verb + ?',
        examples: [{ en: 'Did they give up?', es: '¿Se rindieron?' }],
      },
    ],
    esEn: [
      {
        id: 'phrasal-1',
        es: 'Me despierto a las 6:00 AM.',
        answers: ['I wake up at 6:00 AM', 'I wake up at 6 AM'],
      },
      {
        id: 'phrasal-2',
        es: 'Apaga las luces, por favor.',
        answers: [
          'Turn off the lights, please',
          'Turn off the lights please',
          'Turn the lights off, please',
          'Please turn off the lights',
        ],
      },
      {
        id: 'phrasal-3',
        es: 'Estoy buscando mi teléfono.',
        answers: ['I am looking for my phone', "I'm looking for my phone"],
      },
      {
        id: 'phrasal-4',
        es: 'No te rindas con tus sueños.',
        answers: ["Don't give up on your dreams", 'Do not give up on your dreams'],
      },
      {
        id: 'phrasal-5',
        es: 'Ellos pospusieron la reunión.',
        answers: ['They put off the meeting'],
      },
    ],
    enEs: [
      {
        id: 'phrasal-6',
        en: 'I wake up at 6:00 AM every day.',
        reference: 'Me despierto a las 6:00 AM todos los días.',
        keywords: ['despiert', 'dia'],
      },
      {
        id: 'phrasal-7',
        en: "Don't give up!",
        reference: '¡No te rindas!',
        keywords: ['no', 'rind'],
      },
      {
        id: 'phrasal-8',
        en: 'She is looking for a new job.',
        reference: 'Ella está buscando un nuevo trabajo.',
        keywords: ['busc', 'trabaj'],
      },
      {
        id: 'phrasal-9',
        en: 'We turned off the lights before leaving.',
        reference: 'Apagamos las luces antes de salir.',
        keywords: ['apag', 'luces'],
      },
    ],
    freeProduction: {
      minWords: 10,
      positive: [
        NOT_NEGATIVE,
        NOT_QUESTION,
        {
          pattern:
            /\b(wake up|wakes up|woke up|turn on|turns on|turned on|turn off|turns off|turned off|look for|looks for|looked for|give up|gives up|gave up|put off|puts off)\b/i,
          message: 'use a phrasal verb: wake up, turn on/off, look for, give up or put off.',
        },
      ],
      negative: [
        HAS_NEGATION,
        NEGATIVE_NOT_QUESTION,
        {
          pattern: /\b(wake up|turn on|turn off|look for|give up|put off)\b/i,
          message: 'use a phrasal verb: wake up, turn on/off, look for, give up or put off.',
        },
      ],
      interrogative: [
        ENDS_QUESTION,
        {
          pattern: /^(do|does|did)\b/i,
          message: 'phrasal verb questions start with Do / Does / Did.',
        },
        {
          pattern: /\b(wake up|turn on|turn off|look for|give up|put off)\b/i,
          message: 'include the phrasal verb: wake up, turn on/off, look for, give up or put off.',
        },
      ],
    },
  },
];

export { ADVANCED_TOPICS };
