/** The search index (built into /search.json) and the matcher the page script uses. */
export interface Entry {
  kind: 'Topic' | 'State' | 'Chart' | 'Page'
  title: string
  /** Second line: subtitle, topic name or Hindi name. */
  detail: string
  href: string
  /** Lower-case words to match: title, detail and synonyms. */
  words: string
  /** A chart's topic slug: the topic's SYNONYMS match the chart too, ranked below its own words. */
  topic?: string
}

/** Words people type for each topic, in English, Hindi and Hinglish. */
export const SYNONYMS: Record<string, string> = {
  prices: 'inflation cpi mehngai mehangai महंगाई महँगाई कीमतें daam prices repo rbi',
  economy: 'gdp growth income iip industry rupee dollar exchange arthvyavastha अर्थव्यवस्था',
  trade: 'trade exports imports current account deficit remittances forex reserves foreign exchange gold balance of payments bop vyapar व्यापार niryat निर्यात aayat आयात',
  population: 'census people births deaths fertility tfr janasankhya जनसंख्या abadi आबादी',
  jobs: 'unemployment employment work labour plfs naukri नौकरी rozgar रोज़गार',
  'living-standards': 'living standards spending consumption mpce hces food internet water drinking cooking fuel lpg gini kharch खर्च jeevan star जीवन स्तर',
  health: 'infant mortality imr life expectancy nfhs stunting maternal swasthya स्वास्थ्य',
  education: 'school literacy college enrolment udise aishe shiksha शिक्षा padhai',
  'science-and-technology': 'science technology research r&d innovation invention inventions patent patents patent office ip india intellectual property researchers journal articles startup startups vigyan विज्ञान takneek prodyogiki प्रौद्योगिकी avishkar आविष्कार',
  elections: 'vote voting turnout lok sabha mp eci chunav चुनाव matdan मतदान',
  'crime-and-justice': 'crime justice murder police prison prisons jail undertrial undertrials court courts pendency ncrb fir ipc bns conviction chargesheet apradh अपराध nyay न्याय jail जेल',
  defence: 'defence defense military army navy air force armed forces soldiers budget spending exports production dpsu raksha रक्षा sena सेना suraksha सुरक्षा',
  transport: 'transport road accidents road deaths accident crash helmet seat belt seatbelt commute travel bus train rail two-wheeler two wheeler bike scooter pedestrian morth nhts parivahan परिवहन sadak durghatna सड़क दुर्घटना yatra यात्रा',
  agriculture: 'agriculture agricultural farm farms farmer farmers farming kisan किसान krishi कृषि kheti खेती crop crops land holding holdings loan loans debt moneylender moneylenders income nss',
  climate: 'monsoon rain rainfall temperature renewable solar coal power mausam मौसम jalvayu जलवायु',
  'religion-and-culture': 'religion language mother tongue hindu muslim census dharm धर्म bhasha भाषा',
  'ai-in-india': 'artificial intelligence generative ai github machine learning llm developers agents microsoft openalex indiaai gpu pytorch tensorflow langchain ollama mcp rag nlp coding assistants sarvam ai4bharat hugging face wikipedia wikimedia ai adoption firms it services एआई कृत्रिम बुद्धिमत्ता',
  'household-finance': 'digital payments upi unified payments interface cash atm withdrawals debit credit cards qr codes bank account accounts transactions household savings borrowing debt loans deposits investments mutual funds financial assets liabilities rbi bis findex bhugtan भुगतान nakad नकद bachat बचत udhar उधार karz कर्ज़ कर्ज rin ऋण nivesh निवेश',
}

const VITAL = 'crude birth rate cbr crude death rate cdr janm dar जन्म दर mrityu dar मृत्यु दर'
const IMR = 'infant death rate imr shishu mrityu dar शिशु मृत्यु दर'
const FACILITY = 'institutional births institutional delivery deliveries hospital births'
const COLLEGE = 'college sex ratio gender gap gender parity index gpi women men higher education ger gross enrolment ratio university'
const VOTERS = 'voters number of voters registered voters electoral roll matdata मतदाता'

/** Words people type for one chart, beside its topic's words. */
export const CHART_SYNONYMS: Record<string, string> = {
  'birth-death-rates-india': VITAL,
  'birth-death-rates-by-state': VITAL,
  'birth-death-rates-by-state-projected': VITAL,
  'infant-mortality': IMR,
  'infant-mortality-by-state': IMR,
  'births-in-health-facilities': FACILITY,
  'facility-births-by-state': FACILITY,
  'college-enrolment-ratio': COLLEGE,
  'college-enrolment-ratio-by-state': COLLEGE,
  'college-gender-parity-index': COLLEGE,
  'college-gender-parity-index-by-state': COLLEGE,
  'lok-sabha-electors': VOTERS,
}

export function normalise(s: string): string {
  return s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}\p{M}\s]/gu, ' ')
}

const ORDER: Record<Entry['kind'], number> = { Topic: 0, State: 1, Chart: 2, Page: 3 }

/** A plural reads as its singular ("rates" finds "rate"); words of three letters or fewer stay as typed. */
const singular = (t: string): string => (t.length > 3 && t.endsWith('s') && !t.endsWith('ss') ? t.slice(0, -1) : t)

/** Linking words a query can hold that a title often does not ("birth rate in Bihar"). */
const SKIP = new Set(['in', 'of', 'for', 'the', 'a', 'an', 'across', 'per', 'all'])

/** Entries that contain every word of the query, topics and states first, then entries that match on their own words. */
export function match(index: readonly Entry[], query: string, limit = Infinity): Entry[] {
  const terms = normalise(query).split(/\s+/).filter((t) => t && !SKIP.has(t)).map(singular)
  if (terms.length === 0) return []
  const topicWords = (e: Entry) => (e.topic ? normalise(SYNONYMS[e.topic] ?? '') : '')
  return index
    .filter((e) => terms.every((t) => e.words.includes(t) || topicWords(e).includes(t)))
    .map((e) => ({
      e,
      score: ORDER[e.kind] * 10 + (normalise(e.title).startsWith(terms[0]!) ? 0 : 5) + (terms.every((t) => e.words.includes(t)) ? 0 : 2),
    }))
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map((x) => x.e)
}
