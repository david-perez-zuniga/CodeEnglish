import type { GrammarTopic } from '../types';
import {
  ENDS_QUESTION,
  HAS_NEGATION,
  NEGATIVE_NOT_QUESTION,
  NOT_NEGATIVE,
  NOT_QUESTION,
} from './rules';

const MODAL_USAGE = 'Ability, permission, advice, obligation and polite requests.';
const QUANTITY_USAGE = 'Talking about quantities of countable and uncountable nouns.';
const PREPOSITION_USAGE = 'Talking about time (in, on, at) and place (in, on, at).';

const INTERMEDIATE_TOPICS: GrammarTopic[] = [
  {
    id: 'modal-verbs',
    title: 'Modal Verbs (can, should, must, would)',
    subtitle: 'Ability, permission, advice, obligation and polite requests.',
    difficulty: 'intermediate',
    cards: [
      {
        kind: 'positive',
        label: 'Positive',
        usage: MODAL_USAGE,
        keyRule:
          'Modals never take -s in third person (he, she, it) and are always followed by a base verb (without to).',
        formula: 'Subject + modal (can / should / must / would) + base verb + complement',
        examples: [
          { en: 'She can speak three languages.', es: 'Ella puede hablar tres idiomas.' },
          { en: 'You should see a doctor.', es: 'Deberías ver a un médico.' },
          { en: 'We must wear a uniform.', es: 'Debemos usar uniforme.' },
          { en: 'I would like a coffee.', es: 'Me gustaría un café.' },
        ],
      },
      {
        kind: 'negative',
        label: 'Negative',
        usage: MODAL_USAGE,
        keyRule:
          "Add not after the modal: cannot (can't), shouldn't, mustn't, wouldn't; the main verb stays in base form.",
        formula: 'Subject + modal + not + base verb + complement',
        examples: [
          { en: "He cannot (can't) swim.", es: 'Él no sabe nadar.' },
          { en: "You shouldn't eat so much sugar.", es: 'No deberías comer tanta azúcar.' },
          { en: "You mustn't smoke here.", es: 'No debes fumar aquí.' },
          { en: "They wouldn't do that.", es: 'Ellos no harían eso.' },
        ],
      },
      {
        kind: 'interrogative',
        label: 'Interrogative',
        usage: MODAL_USAGE,
        keyRule: 'Put the modal before the subject and keep the main verb in base form.',
        formula: 'Modal + subject + base verb + complement + ?',
        examples: [
          { en: 'Can you help me?', es: '¿Puedes ayudarme?' },
          { en: 'Should I call him?', es: '¿Debería llamarlo?' },
          { en: 'Must we leave now?', es: '¿Debemos irnos ahora?' },
          { en: 'Would you like some tea?', es: '¿Te gustaría un poco de té?' },
        ],
      },
    ],
    esEn: [
      {
        id: 'modal-1',
        es: 'Ella puede hablar tres idiomas.',
        answers: ['She can speak three languages'],
      },
      {
        id: 'modal-2',
        es: 'Deberías ver a un médico.',
        answers: ['You should see a doctor'],
      },
      {
        id: 'modal-3',
        es: 'No deberías comer tanta azúcar.',
        answers: ["You shouldn't eat so much sugar", 'You should not eat so much sugar'],
      },
      {
        id: 'modal-4',
        es: 'Debemos usar uniforme.',
        answers: ['We must wear a uniform'],
      },
      {
        id: 'modal-5',
        es: '¿Te gustaría un poco de té?',
        answers: ['Would you like some tea'],
      },
    ],
    enEs: [
      {
        id: 'modal-6',
        en: 'He cannot swim.',
        reference: 'Él no sabe nadar.',
        keywords: ['no', 'nadar'],
      },
      {
        id: 'modal-7',
        en: "You mustn't smoke here.",
        reference: 'No debes fumar aquí.',
        keywords: ['fumar', 'aqui'],
      },
      {
        id: 'modal-8',
        en: 'Should I call him?',
        reference: '¿Debería llamarlo?',
        keywords: ['deberia', 'llamar'],
      },
      {
        id: 'modal-9',
        en: "They wouldn't do that.",
        reference: 'Ellos no harían eso.',
        keywords: ['no', 'har'],
      },
    ],
    freeProduction: {
      minWords: 8,
      positive: [
        NOT_NEGATIVE,
        NOT_QUESTION,
        {
          pattern: /\b(can|should|must|would)\b/i,
          message: 'use a modal verb: can, should, must or would.',
        },
        {
          pattern: /\b(can|should|must|would)\s+[a-z]+\b/i,
          message: 'follow the modal with a base verb (no to): can speak, should study.',
        },
      ],
      negative: [
        HAS_NEGATION,
        NEGATIVE_NOT_QUESTION,
        {
          pattern: /\b(cannot|can not|can't|should not|shouldn't|must not|mustn't|would not|wouldn't)\b/i,
          message: "use modal + not: can't, shouldn't, mustn't, wouldn't.",
        },
      ],
      interrogative: [
        ENDS_QUESTION,
        {
          pattern: /^(can|should|must|would)\b/i,
          message: 'start with the modal: Can / Should / Must / Would.',
        },
        {
          pattern: /\b(can|should|must|would)\s+[a-z]+\b/i,
          message: 'follow the modal with a base verb.',
        },
      ],
    },
  },
  {
    id: 'countable-uncountable',
    title: 'Countable & Uncountable Nouns',
    subtitle: 'How many / how much, many / much and a lot of.',
    difficulty: 'intermediate',
    cards: [
      {
        kind: 'positive',
        label: 'Positive',
        usage: QUANTITY_USAGE,
        keyRule:
          'Countable nouns (apples, chairs, books) use many / how many; uncountable nouns (water, money, sugar) use much / how much. A lot of works with both, mainly in affirmative sentences.',
        formula: 'There is/are + a lot of + noun',
        examples: [
          {
            en: 'There are a lot of apples in the basket.',
            es: 'Hay muchas manzanas en la canasta.',
          },
          {
            en: 'There is a lot of water in the bottle.',
            es: 'Hay mucha agua en la botella.',
          },
        ],
      },
      {
        kind: 'negative',
        label: 'Negative',
        usage: QUANTITY_USAGE,
        keyRule: 'Use many with countable nouns and much with uncountable nouns.',
        formula: "Subject + don't/doesn't + have + many/much + noun",
        examples: [
          {
            en: "I don't have many friends in this city.",
            es: 'No tengo muchos amigos en esta ciudad.',
          },
          { en: "We don't have much time.", es: 'No tenemos mucho tiempo.' },
        ],
      },
      {
        kind: 'interrogative',
        label: 'Interrogative',
        usage: QUANTITY_USAGE,
        keyRule: 'Start with How many for countable nouns and How much for uncountable nouns.',
        formula: 'How many/much + noun + auxiliary + subject + verb + ?',
        examples: [
          { en: 'How many books did you buy?', es: '¿Cuántos libros compraste?' },
          { en: 'How much sugar do you want?', es: '¿Cuánta azúcar quieres?' },
        ],
      },
    ],
    esEn: [
      {
        id: 'quant-1',
        es: 'Hay muchas manzanas en la canasta.',
        answers: [
          'There are a lot of apples in the basket',
          'There are many apples in the basket',
        ],
      },
      {
        id: 'quant-2',
        es: 'Hay mucha agua en la botella.',
        answers: [
          'There is a lot of water in the bottle',
          'There is much water in the bottle',
        ],
      },
      {
        id: 'quant-3',
        es: 'No tenemos mucho tiempo.',
        answers: ["We don't have much time", 'We do not have much time'],
      },
      {
        id: 'quant-4',
        es: '¿Cuántos libros compraste?',
        answers: ['How many books did you buy'],
      },
      {
        id: 'quant-5',
        es: 'No tengo muchos amigos en esta ciudad.',
        answers: [
          "I don't have many friends in this city",
          'I do not have many friends in this city',
        ],
      },
    ],
    enEs: [
      {
        id: 'quant-6',
        en: 'There is a lot of sugar in this coffee.',
        reference: 'Hay mucha azúcar en este café.',
        keywords: ['azucar', 'cafe'],
      },
      {
        id: 'quant-7',
        en: 'How much money do you need?',
        reference: '¿Cuánto dinero necesitas?',
        keywords: ['cuanto', 'dinero'],
      },
      {
        id: 'quant-8',
        en: "We don't have many chairs in the classroom.",
        reference: 'No tenemos muchas sillas en el aula.',
        keywords: ['no', 'much', 'silla'],
      },
      {
        id: 'quant-9',
        en: 'How many countries did you visit?',
        reference: '¿Cuántos países visitaste?',
        keywords: ['pais'],
      },
    ],
    freeProduction: {
      minWords: 8,
      positive: [
        NOT_NEGATIVE,
        NOT_QUESTION,
        {
          pattern: /\b(a lot of|lots of|some|many|much|a few|a little)\b/i,
          message: 'use a quantity marker: a lot of / some / many / much.',
        },
      ],
      negative: [
        HAS_NEGATION,
        NEGATIVE_NOT_QUESTION,
        {
          pattern: /\b(many|much)\b/i,
          message: 'negative sentences need many (countable) or much (uncountable).',
        },
      ],
      interrogative: [
        ENDS_QUESTION,
        {
          pattern: /^(how many|how much)\b/i,
          message: 'questions start with How many (countable) or How much (uncountable).',
        },
      ],
    },
  },
  {
    id: 'prepositions-in-on-at',
    title: 'Prepositions: in, on, at',
    subtitle: 'Time and place prepositions from the most general to the most specific.',
    difficulty: 'intermediate',
    cards: [
      {
        kind: 'positive',
        label: 'Positive',
        usage: PREPOSITION_USAGE,
        keyRule:
          'Go from the most general (in) to the most specific (at). Time: in July / in 2026 / in the morning, on Monday / on July 4th, at 8:00 AM / at night. Place: in Managua / in the box, on the table / on the bus, at the door / at the party.',
        formula: 'in (months, years, seasons, cities, countries) · on (days, dates, surfaces) · at (exact times, exact points)',
        examples: [
          {
            en: 'The meeting is at 3:00 PM on Tuesday in the main office.',
            es: 'La reunión es a las 3:00 PM el martes en la oficina principal.',
          },
          { en: 'My keys are on the table.', es: 'Mis llaves están sobre la mesa.' },
        ],
      },
      {
        kind: 'negative',
        label: 'Negative',
        usage: PREPOSITION_USAGE,
        keyRule: 'Keep the same preposition rules with a negative verb.',
        formula: 'Subject + be + not + in/on/at + place/time',
        examples: [
          { en: "He isn't at home in the morning.", es: 'Él no está en casa por la mañana.' },
        ],
      },
      {
        kind: 'interrogative',
        label: 'Interrogative',
        usage: PREPOSITION_USAGE,
        keyRule:
          'Start with the verb to be or an auxiliary, then the subject and the prepositional phrase.',
        formula: 'Be/Do + subject + in/on/at + place/time + ?',
        examples: [
          { en: 'Are my keys on the table?', es: '¿Mis llaves están sobre la mesa?' },
          {
            en: 'Is the meeting at 3:00 PM on Tuesday?',
            es: '¿La reunión es a las 3:00 PM el martes?',
          },
        ],
      },
    ],
    esEn: [
      {
        id: 'prep-1',
        es: 'La reunión es a las 3:00 PM el martes en la oficina principal.',
        answers: [
          'The meeting is at 3:00 PM on Tuesday in the main office',
          'The meeting is at 3 PM on Tuesday in the main office',
        ],
      },
      {
        id: 'prep-2',
        es: 'Él no está en casa por la mañana.',
        answers: ["He isn't at home in the morning", 'He is not at home in the morning'],
      },
      {
        id: 'prep-3',
        es: '¿Mis llaves están sobre la mesa?',
        answers: ['Are my keys on the table'],
      },
      {
        id: 'prep-4',
        es: 'Nací en julio de 2001.',
        answers: ['I was born in July 2001', 'I was born in July of 2001'],
      },
      {
        id: 'prep-5',
        es: 'Ella vive en Nicaragua y trabaja en Managua.',
        answers: ['She lives in Nicaragua and works in Managua'],
      },
    ],
    enEs: [
      {
        id: 'prep-6',
        en: 'The party is at 8:00 PM on Friday.',
        reference: 'La fiesta es a las 8:00 PM el viernes.',
        keywords: ['fiesta', 'viernes'],
      },
      {
        id: 'prep-7',
        en: 'My books are on the table in the living room.',
        reference: 'Mis libros están sobre la mesa en la sala.',
        keywords: ['libros', 'mesa'],
      },
      {
        id: 'prep-8',
        en: "She isn't at home in the morning.",
        reference: 'Ella no está en casa por la mañana.',
        keywords: ['casa', 'manana'],
      },
      {
        id: 'prep-9',
        en: 'We always travel in summer.',
        reference: 'Siempre viajamos en verano.',
        keywords: ['viaj', 'verano'],
      },
    ],
    freeProduction: {
      minWords: 8,
      positive: [
        NOT_NEGATIVE,
        NOT_QUESTION,
        {
          pattern: /\b(in|on|at)\b/i,
          message: 'include a preposition of time or place: in, on or at.',
        },
      ],
      negative: [
        HAS_NEGATION,
        NEGATIVE_NOT_QUESTION,
        { pattern: /\b(in|on|at)\b/i, message: 'keep a preposition: in, on or at.' },
      ],
      interrogative: [
        ENDS_QUESTION,
        {
          pattern: /^(is|are|was|were|do|does|did|where|when|what)\b/i,
          message: 'start with Is/Are/Do/Does or Where/When.',
        },
        { pattern: /\b(in|on|at)\b/i, message: 'include a preposition: in, on or at.' },
      ],
    },
  },
];

export { INTERMEDIATE_TOPICS };
