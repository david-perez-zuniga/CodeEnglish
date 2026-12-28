import type { GrammarTopic } from '../types';
import {
  ENDS_QUESTION,
  HAS_NEGATION,
  NEGATIVE_NOT_QUESTION,
  NOT_NEGATIVE,
  NOT_QUESTION,
} from './rules';

const PRESENT_SIMPLE_USAGE = 'Habits, routines, facts and general truths.';
const CONTINUOUS_USAGE = 'Actions happening right now or temporary situations.';
const PAST_SIMPLE_USAGE = 'Actions that started and finished at a specific moment in the past.';
const PRESENT_PERFECT_USAGE =
  'Life experiences, actions that started in the past and continue now, or past actions with a visible result.';
const FUTURE_USAGE =
  'Spontaneous decisions, promises, predictions (will) and previous plans or visible evidence (going to).';

const BASIC_TOPICS: GrammarTopic[] = [
  {
    id: 'present-simple',
    title: 'Present Simple',
    subtitle: 'Habits, routines, facts and general truths.',
    difficulty: 'basic',
    cards: [
      {
        kind: 'positive',
        label: 'Positive',
        usage: PRESENT_SIMPLE_USAGE,
        keyRule:
          'Third person singular (he, she, it): add -s / -es / -ies to the verb (plays, watches, studies).',
        formula: 'Subject + verb (base / -s, -es) + complement',
        examples: [
          { en: 'I play tennis every weekend.', es: 'Yo juego tenis todos los fines de semana.' },
          { en: 'He plays tennis.', es: 'Él juega tenis.' },
        ],
      },
      {
        kind: 'negative',
        label: 'Negative',
        usage: PRESENT_SIMPLE_USAGE,
        keyRule: 'Use do/does + not; the main verb goes back to its base form (it loses the -s).',
        formula: "Subject + do/does + not (don't / doesn't) + base verb + complement",
        examples: [
          { en: "I don't play tennis.", es: 'Yo no juego tenis.' },
          { en: "She doesn't play tennis.", es: 'Ella no juega tenis.' },
        ],
      },
      {
        kind: 'interrogative',
        label: 'Interrogative',
        usage: PRESENT_SIMPLE_USAGE,
        keyRule: 'Start with Do/Does and keep the main verb in base form.',
        formula: 'Do/Does + subject + base verb + complement + ?',
        examples: [
          { en: 'Do you play tennis?', es: '¿Juegas tenis?' },
          { en: 'Does he play tennis?', es: '¿Él juega tenis?' },
        ],
      },
    ],
    esEn: [
      {
        id: 'ps-1',
        es: 'Yo juego tenis todos los fines de semana.',
        answers: ['I play tennis every weekend', 'Every weekend I play tennis'],
      },
      {
        id: 'ps-2',
        es: 'Ella trabaja en una oficina.',
        answers: ['She works in an office'],
      },
      {
        id: 'ps-3',
        es: 'Nosotros no vivimos en Brasil.',
        answers: ["We don't live in Brazil", 'We do not live in Brazil'],
      },
      {
        id: 'ps-4',
        es: '¿Él estudia inglés los lunes?',
        answers: ['Does he study English on Mondays'],
      },
    ],
    enEs: [
      {
        id: 'ps-5',
        en: 'She always wakes up early.',
        reference: 'Ella siempre se despierta temprano.',
        keywords: ['despiert', 'temprano'],
      },
      {
        id: 'ps-6',
        en: "We don't watch television at night.",
        reference: 'Nosotros no vemos televisión por la noche.',
        keywords: ['vemos', 'televis', 'noche'],
      },
      {
        id: 'ps-7',
        en: 'Does your brother speak Spanish?',
        reference: '¿Tu hermano habla español?',
        keywords: ['hermano', 'habla', 'espanol'],
      },
      {
        id: 'ps-8',
        en: 'Water boils at 100 degrees Celsius.',
        reference: 'El agua hierve a 100 grados Celsius.',
        keywords: ['agua', 'hierve'],
      },
    ],
    freeProduction: {
      minWords: 6,
      positive: [NOT_NEGATIVE, NOT_QUESTION],
      negative: [
        HAS_NEGATION,
        NEGATIVE_NOT_QUESTION,
        {
          pattern: /\b(do not|does not|don't|doesn't)\b/i,
          message: "Present Simple negatives need do/does + not (don't / doesn't).",
        },
      ],
      interrogative: [
        ENDS_QUESTION,
        {
          pattern: /^(do|does)\b/i,
          message: 'Present Simple questions start with Do or Does.',
        },
      ],
    },
  },
  {
    id: 'present-continuous',
    title: 'Present Continuous',
    subtitle: 'Actions happening now or temporary situations.',
    difficulty: 'basic',
    cards: [
      {
        kind: 'positive',
        label: 'Positive',
        usage: CONTINUOUS_USAGE,
        keyRule: 'Use the verb to be (am / is / are) + the main verb ending in -ing.',
        formula: 'Subject + am/is/are + verb (-ing) + complement',
        examples: [
          { en: 'I am studying English right now.', es: 'Estoy estudiando inglés ahora mismo.' },
          { en: 'They are working.', es: 'Ellos están trabajando.' },
        ],
      },
      {
        kind: 'negative',
        label: 'Negative',
        usage: CONTINUOUS_USAGE,
        keyRule: 'Put not after am / is / are; the main verb keeps -ing.',
        formula: 'Subject + am/is/are + not + verb (-ing) + complement',
        examples: [
          { en: 'I am not studying.', es: 'No estoy estudiando.' },
          { en: "She isn't working.", es: 'Ella no está trabajando.' },
        ],
      },
      {
        kind: 'interrogative',
        label: 'Interrogative',
        usage: CONTINUOUS_USAGE,
        keyRule: 'Start with Am/Is/Are, then the subject and the -ing verb.',
        formula: 'Am/Is/Are + subject + verb (-ing) + complement + ?',
        examples: [
          { en: 'Are you studying English?', es: '¿Estás estudiando inglés?' },
          { en: 'Is he sleeping?', es: '¿Él está durmiendo?' },
        ],
      },
    ],
    esEn: [
      {
        id: 'pc-1',
        es: 'Estoy estudiando inglés ahora mismo.',
        answers: [
          'I am studying English right now',
          "I'm studying English right now",
          'Right now I am studying English',
        ],
      },
      {
        id: 'pc-2',
        es: 'Ellos están trabajando en Canadá.',
        answers: ['They are working in Canada', "They're working in Canada"],
      },
      {
        id: 'pc-3',
        es: 'Ella no está durmiendo.',
        answers: ["She isn't sleeping", 'She is not sleeping'],
      },
      {
        id: 'pc-4',
        es: '¿Estás escuchando al profesor?',
        answers: ['Are you listening to the teacher'],
      },
    ],
    enEs: [
      {
        id: 'pc-5',
        en: 'We are traveling to Japan next month.',
        reference: 'Estamos viajando a Japón el próximo mes.',
        keywords: ['viaj', 'japon'],
      },
      {
        id: 'pc-6',
        en: "She isn't working today because she is sick.",
        reference: 'Ella no está trabajando hoy porque está enferma.',
        keywords: ['trabaj', 'hoy', 'enferm'],
      },
      {
        id: 'pc-7',
        en: 'Are they looking for a new house?',
        reference: '¿Están buscando una casa nueva?',
        keywords: ['busc', 'casa'],
      },
      {
        id: 'pc-8',
        en: 'It is raining right now.',
        reference: 'Está lloviendo ahora mismo.',
        keywords: ['llov', 'ahora'],
      },
    ],
    freeProduction: {
      minWords: 6,
      positive: [
        NOT_NEGATIVE,
        NOT_QUESTION,
        { pattern: /\b(am|is|are)\b/i, message: 'use am / is / are.' },
        { pattern: /\b\w+ing\b/i, message: 'use an -ing verb after am / is / are.' },
      ],
      negative: [
        HAS_NEGATION,
        NEGATIVE_NOT_QUESTION,
        {
          pattern: /\b(am not|is not|are not|isn't|aren't)\b/i,
          message: "use am/is/are + not (isn't / aren't) + -ing verb.",
        },
        { pattern: /\b\w+ing\b/i, message: 'keep the -ing verb.' },
      ],
      interrogative: [
        ENDS_QUESTION,
        { pattern: /^(am|is|are)\b/i, message: 'start with Am / Is / Are.' },
        { pattern: /\b\w+ing\b/i, message: 'use an -ing verb.' },
      ],
    },
  },
  {
    id: 'past-simple',
    title: 'Past Simple',
    subtitle: 'Finished actions at a specific moment in the past.',
    difficulty: 'basic',
    cards: [
      {
        kind: 'positive',
        label: 'Positive',
        usage: PAST_SIMPLE_USAGE,
        keyRule: 'Regular verbs add -ed (played, worked); irregular verbs change form (went, ate).',
        formula: 'Subject + past verb + complement',
        examples: [
          { en: 'I visited Paris last year.', es: 'Visité París el año pasado.' },
          {
            en: 'She went to the cinema and ate popcorn.',
            es: 'Ella fue al cine y comió palomitas.',
          },
        ],
      },
      {
        kind: 'negative',
        label: 'Negative',
        usage: PAST_SIMPLE_USAGE,
        keyRule: 'Use did + not and return the main verb to its base form.',
        formula: "Subject + did + not (didn't) + base verb + complement",
        examples: [
          { en: "I didn't visit Paris.", es: 'No visité París.' },
          { en: "She didn't go to the cinema.", es: 'Ella no fue al cine.' },
        ],
      },
      {
        kind: 'interrogative',
        label: 'Interrogative',
        usage: PAST_SIMPLE_USAGE,
        keyRule: 'Start with Did and keep the main verb in base form.',
        formula: 'Did + subject + base verb + complement + ?',
        examples: [
          { en: 'Did you visit Paris?', es: '¿Visitaste París?' },
          { en: 'Did she eat popcorn?', es: '¿Ella comió palomitas?' },
        ],
      },
    ],
    esEn: [
      {
        id: 'past-1',
        es: 'Visité París el año pasado.',
        answers: ['I visited Paris last year', 'Last year I visited Paris'],
      },
      {
        id: 'past-2',
        es: 'Ella fue al cine y comió palomitas.',
        answers: ['She went to the cinema and ate popcorn'],
      },
      {
        id: 'past-3',
        es: 'No visité Nicaragua.',
        answers: ["I didn't visit Nicaragua", 'I did not visit Nicaragua'],
      },
      {
        id: 'past-4',
        es: '¿Compraste los libros ayer?',
        answers: ['Did you buy the books yesterday'],
      },
    ],
    enEs: [
      {
        id: 'past-5',
        en: 'They worked abroad last summer.',
        reference: 'Ellos trabajaron en el extranjero el verano pasado.',
        keywords: ['trabaj', 'extranjer'],
      },
      {
        id: 'past-6',
        en: "She didn't go to the cinema yesterday.",
        reference: 'Ella no fue al cine ayer.',
        keywords: ['fue', 'cine', 'ayer'],
      },
      {
        id: 'past-7',
        en: 'Did they eat popcorn at the party?',
        reference: '¿Ellos comieron palomitas en la fiesta?',
        keywords: ['com', 'palomitas', 'fiesta'],
      },
      {
        id: 'past-8',
        en: 'I saw a beautiful country last year.',
        reference: 'Vi un país hermoso el año pasado.',
        keywords: ['vi', 'pais'],
      },
    ],
    freeProduction: {
      minWords: 6,
      positive: [
        NOT_NEGATIVE,
        NOT_QUESTION,
        {
          pattern:
            /\b\w+ed\b|\b(went|ate|saw|had|made|took|came|got|gave|bought|wrote|spoke|woke|put|was|were|did)\b/i,
          message: 'use a past verb (-ed or an irregular past like went, ate, saw).',
        },
      ],
      negative: [
        HAS_NEGATION,
        NEGATIVE_NOT_QUESTION,
        {
          pattern: /\b(did not|didn't)\b/i,
          message: "Past Simple negatives need did + not (didn't) + base verb.",
        },
      ],
      interrogative: [
        ENDS_QUESTION,
        { pattern: /^did\b/i, message: 'Past Simple questions start with Did.' },
      ],
    },
  },
  {
    id: 'present-perfect',
    title: 'Present Perfect',
    subtitle: 'Experiences and past actions connected to the present.',
    difficulty: 'basic',
    cards: [
      {
        kind: 'positive',
        label: 'Positive',
        usage: PRESENT_PERFECT_USAGE,
        keyRule:
          'Use have / has + past participle (third column of irregular verbs or -ed for regular ones).',
        formula: 'Subject + have/has + past participle + complement',
        examples: [
          { en: 'I have lived here for five years.', es: 'He vivido aquí durante cinco años.' },
          { en: 'He has finished his homework.', es: 'Él ha terminado su tarea.' },
        ],
      },
      {
        kind: 'negative',
        label: 'Negative',
        usage: PRESENT_PERFECT_USAGE,
        keyRule: 'Put not after have / has (haven\'t / hasn\'t) and keep the past participle.',
        formula: "Subject + have/has + not (haven't/hasn't) + past participle + complement",
        examples: [
          { en: "I haven't seen that movie.", es: 'No he visto esa película.' },
          { en: "She hasn't finished yet.", es: 'Ella no ha terminado aún.' },
        ],
      },
      {
        kind: 'interrogative',
        label: 'Interrogative',
        usage: PRESENT_PERFECT_USAGE,
        keyRule: 'Start with Have/Has, then the subject and the past participle.',
        formula: 'Have/Has + subject + past participle + complement + ?',
        examples: [
          { en: 'Have you ever been to London?', es: '¿Alguna vez has estado en Londres?' },
          { en: 'Has he arrived?', es: '¿Él ha llegado?' },
        ],
      },
    ],
    esEn: [
      {
        id: 'pp-1',
        es: 'He vivido aquí durante cinco años.',
        answers: ['I have lived here for five years', "I've lived here for five years"],
      },
      {
        id: 'pp-2',
        es: 'Él ha terminado su tarea.',
        answers: ['He has finished his homework', "He's finished his homework"],
      },
      {
        id: 'pp-3',
        es: 'No he visto esa película.',
        answers: ["I haven't seen that movie", 'I have not seen that movie'],
      },
      {
        id: 'pp-4',
        es: '¿Alguna vez has estado en Londres?',
        answers: ['Have you ever been to London'],
      },
    ],
    enEs: [
      {
        id: 'pp-5',
        en: 'She has already finished her work.',
        reference: 'Ella ya ha terminado su trabajo.',
        keywords: ['ya', 'termin', 'trabaj'],
      },
      {
        id: 'pp-6',
        en: "We haven't seen that movie yet.",
        reference: 'Todavía no hemos visto esa película.',
        keywords: ['visto', 'pelicula'],
      },
      {
        id: 'pp-7',
        en: 'Have you ever been to Brazil?',
        reference: '¿Alguna vez has estado en Brasil?',
        keywords: ['estad', 'brasil'],
      },
      {
        id: 'pp-8',
        en: 'It has rained a lot this week.',
        reference: 'Ha llovido mucho esta semana.',
        keywords: ['llov', 'much', 'semana'],
      },
    ],
    freeProduction: {
      minWords: 6,
      positive: [
        NOT_NEGATIVE,
        NOT_QUESTION,
        { pattern: /\b(have|has)\b/i, message: 'use have / has.' },
        {
          pattern:
            /\b\w+(ed|en)\b|\b(been|gone|seen|done|eaten|written|spoken|given|taken|made|had|bought|put|won|lost|woken)\b/i,
          message: 'use a past participle (finished, seen, been, written...).',
        },
      ],
      negative: [
        HAS_NEGATION,
        NEGATIVE_NOT_QUESTION,
        {
          pattern: /\b(have not|has not|haven't|hasn't)\b/i,
          message: "use have/has + not (haven't / hasn't) + past participle.",
        },
      ],
      interrogative: [
        ENDS_QUESTION,
        { pattern: /^(have|has)\b/i, message: 'Present Perfect questions start with Have or Has.' },
      ],
    },
  },
  {
    id: 'future-will-going-to',
    title: 'Future: Will & Going to',
    subtitle: 'Spontaneous decisions, promises, plans and predictions.',
    difficulty: 'basic',
    cards: [
      {
        kind: 'positive',
        label: 'Positive',
        usage: FUTURE_USAGE,
        keyRule:
          "Will ('ll) + base verb for spontaneous decisions and promises; am/is/are + going to + base verb for previous plans.",
        formula: "Subject + will ('ll) + base verb + complement / Subject + am/is/are + going to + base verb + complement",
        examples: [
          { en: "I'm thirsty. I will buy some water.", es: 'Tengo sed. Compraré agua.' },
          { en: 'We are going to travel next month.', es: 'Vamos a viajar el próximo mes.' },
        ],
      },
      {
        kind: 'negative',
        label: 'Negative',
        usage: FUTURE_USAGE,
        keyRule: "Use will not (won't) or am/is/are + not + going to; the main verb stays in base form.",
        formula: "Subject + will not (won't) + base verb + complement",
        examples: [
          { en: "I won't forget your birthday.", es: 'No olvidaré tu cumpleaños.' },
          { en: "She isn't going to buy that car.", es: 'Ella no va a comprar ese auto.' },
        ],
      },
      {
        kind: 'interrogative',
        label: 'Interrogative',
        usage: FUTURE_USAGE,
        keyRule: 'Start with Will, or with Am/Is/Are + subject + going to.',
        formula: 'Will + subject + base verb + complement + ?',
        examples: [
          { en: 'Will it rain tomorrow?', es: '¿Lloverá mañana?' },
          { en: 'Are you going to study tonight?', es: '¿Vas a estudiar esta noche?' },
        ],
      },
    ],
    esEn: [
      {
        id: 'fut-1',
        es: 'Tengo sed. Compraré agua.',
        answers: [
          "I'm thirsty. I will buy some water",
          'I am thirsty. I will buy some water',
          "I'm thirsty. I'll buy some water",
        ],
      },
      {
        id: 'fut-2',
        es: 'No olvidaré tu cumpleaños.',
        answers: ["I won't forget your birthday", 'I will not forget your birthday'],
      },
      {
        id: 'fut-3',
        es: '¿Lloverá mañana?',
        answers: ['Will it rain tomorrow'],
      },
      {
        id: 'fut-4',
        es: 'Vamos a viajar el próximo mes.',
        answers: ['We are going to travel next month', "We're going to travel next month"],
      },
    ],
    enEs: [
      {
        id: 'fut-5',
        en: 'Look at those dark clouds! It is going to rain.',
        reference: '¡Mira esas nubes oscuras! Va a llover.',
        keywords: ['nubes', 'llover'],
      },
      {
        id: 'fut-6',
        en: "She won't arrive late tomorrow.",
        reference: 'Ella no llegará tarde mañana.',
        keywords: ['lleg', 'tarde', 'manana'],
      },
      {
        id: 'fut-7',
        en: 'Are you going to study tonight?',
        reference: '¿Vas a estudiar esta noche?',
        keywords: ['estudiar', 'noche'],
      },
      {
        id: 'fut-8',
        en: "She isn't going to buy that car.",
        reference: 'Ella no va a comprar ese auto.',
        keywords: ['no va a comprar'],
      },
    ],
    freeProduction: {
      minWords: 6,
      positive: [
        NOT_NEGATIVE,
        NOT_QUESTION,
        {
          pattern: /\b(will|going to)\b|'ll\b/i,
          message: "use will ('ll) or am/is/are going to.",
        },
      ],
      negative: [
        HAS_NEGATION,
        NEGATIVE_NOT_QUESTION,
        {
          pattern: /\b(will not|won't|is not going to|are not going to|isn't going to|aren't going to|am not going to)\b/i,
          message: "use won't / will not or am/is/are + not + going to.",
        },
      ],
      interrogative: [
        ENDS_QUESTION,
        {
          pattern: /^(will|am|is|are)\b/i,
          message: 'start with Will or Am / Is / Are (going to).',
        },
      ],
    },
  },
];

export { BASIC_TOPICS };
