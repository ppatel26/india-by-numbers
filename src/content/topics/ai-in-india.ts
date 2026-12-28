import type { Chart, Color, Part, Series, Source, Topic } from '../types'

const github: Source = {
  publisher: 'GitHub', release: 'Innovation Graph, developers by repository topic, through April–June 2026',
  released: '2026-10-28', url: 'https://github.com/github/innovationgraph/blob/8d31adc0dd85e8580c2e4659a3c5ddc888abdc44/data/topics.csv',
}
const microsoft: Source = {
  publisher: 'Microsoft AI Economy Institute', release: 'AI Diffusion Report, Q2 2026, country estimates',
  released: '2026-09-21', url: 'https://github.com/microsoft/ai-diffusion-report/blob/507c31611c2af77abf44de43036f3ea1d599c248/data/AI_Diffusion_Q22026_Update.csv',
}
const works = 'https://api.openalex.org/works?filter=institutions.country_code:IN'
const openAlex: Source[] = [
  { publisher: 'OpenAlex', release: 'Works with an Indian affiliation, by publication year', released: 'not stated', url: `${works}&group_by=publication_year` },
  { publisher: 'OpenAlex', release: 'Works with an Indian affiliation, primary subfield Artificial Intelligence (1702)', released: 'not stated', url: `${works},primary_topic.subfield.id:1702&group_by=publication_year` },
]
const worldwide: Source[] = [
  { publisher: 'OpenAlex', release: 'Works worldwide with a known country, by publication year', released: 'not stated', url: 'https://api.openalex.org/works?filter=countries_distinct_count:%3E0&group_by=publication_year' },
  { publisher: 'OpenAlex', release: 'Works worldwide with a known country, primary subfield Artificial Intelligence (1702)', released: 'not stated', url: 'https://api.openalex.org/works?filter=countries_distinct_count:%3E0,primary_topic.subfield.id:1702&group_by=publication_year' },
]
const wikipedia: Source[] = [
  { publisher: 'Wikimedia Foundation', release: 'Wikipedia pageviews by country, all devices, January 2022–November 2026', released: 'not stated', url: 'https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/reference/page-views.html' },
  { publisher: 'Wikimedia Foundation', release: 'The New Era of Wikimedia Traffic: Thinking Beyond Pageviews', released: '2026-11-19', url: 'https://diff.wikimedia.org/2026/11/19/the-new-era-of-wikimedia-traffic-thinking-beyond-pageviews/' },
]
const survey = (figure: number): Source => ({
  publisher: 'World Bank', release: `Adopting AI for Growth, South Asia Economic Update, figure 2.${figure} (CC BY 3.0 IGO)`,
  released: '2026-10', url: `https://thedocs.worldbank.org/en/doc/8ad688ae83bb2966f2ae7f2316431df3-0310012026/related/SAEU-October-2026-Charts-Chapter-2-Fig2-${figure}.xlsx`,
})
const expectations: Source = {
  publisher: 'World Bank', release: 'Adopting AI for Growth, South Asia Economic Update, p. 55 (CC BY 3.0 IGO)',
  released: '2026-10', url: 'https://thedocs.worldbank.org/en/doc/8ad688ae83bb2966f2ae7f2316431df3-0310012026/original/SAEU-Oct-2026.pdf#page=75',
}
const accounts: Source = {
  publisher: 'FastNus Group Research', release: 'Indian IT hiring and headcount, five companies, combined and by firm (CC BY 4.0)',
  released: '2026-12-02', url: 'https://fastnusgroup.com/research/indian-it-hiring-headcount/#data',
}
const pib = (id: number, released: string, release: string): Source => ({
  publisher: `${id === 2245233 ? 'Ministry of Science and Technology' : 'Ministry of Electronics and Information Technology'} via PIB`,
  released, release, url: `https://www.pib.gov.in/PressReleasePage.aspx?PRID=${id}`,
})
const projects = pib(2245069, '2026-03-25', 'IndiaAI Mission, approved projects by recipient')
const plan = pib(2245233, '2026-03-25', 'IndiaAI Mission, five-year allocation by component')
const teams = pib(2227612, '2026-02-13', 'IndiaAI Mission, support for foundation models, Annexure I')
const capacity = pib(2298108, '2026-08-12', 'Installed data centre capacity, Rajya Sabha reply of 7 August 2026')
const anthropic: Source = {
  publisher: 'Anthropic', release: 'Anthropic Economic Index, release-2026-10, v1.0, Claude chat and Cowork (CC BY)',
  released: '2026-12', url: 'https://huggingface.co/datasets/Anthropic/EconomicIndex/tree/f2c8dc763ffb71835f6d1a05b76cd4e67351c2a9/v1.0',
}
const jobs: Source = {
  publisher: 'World Bank', release: 'Jobs, AI, and Trade, South Asia Development Update, figure 2.4C (CC BY 3.0 IGO)',
  released: '2025-10', url: 'https://openknowledge.worldbank.org/bitstreams/353110f0-35bb-4b28-b003-cef1cdba8787/download',
}
const iea: Source = {
  publisher: 'International Energy Agency', release: 'Energy and AI, IEA, Paris, pp. 57–58 (CC BY 4.0)',
  released: '2025-04-10', url: 'https://www.iea.org/reports/energy-and-ai',
}
const trade: Source = {
  publisher: 'UN Comtrade', release: 'Indian imports and exports by product, HS 2022, current US dollars, 2022–2025',
  released: 'not stated', url: 'https://comtradeplus.un.org/TradeFlow',
}

const graph = (file: string, measure: string): Source => ({
  ...github, release: `Innovation Graph, ${measure}, through April–June 2026`, url: github.url.replace('topics.csv', `${file}.csv`),
})
const languageSource = graph('languages', 'developers by repository language')
const measures = { repositories: 'Repositories', developers: 'Developer accounts', git_pushes: 'Pushes', organizations: 'Organisations' }
const platform = Object.entries(measures).map(([key, label]) => graph(key, label.toLowerCase()))
const titles = { 'titles-robotics': 'Robotics', 'titles-rl': 'Reinforcement learning', 'titles-llm': 'Large language model', 'titles-quantum': 'Quantum computing', 'titles-speech': 'Speech recognition' }
const query = (name: string, filter: string): Source => ({
  publisher: 'OpenAlex', release: `Works with an Indian affiliation, ${name}`, released: 'not stated',
  url: `${works},${filter}&group_by=publication_year`,
})
const fields = [query('computer science', 'primary_topic.field.id:17'), query('mathematics', 'primary_topic.field.id:26'), query('neuroscience', 'primary_topic.field.id:28')]
const subfields = [query('computer vision and pattern recognition', 'primary_topic.subfield.id:1707'), query('hardware and architecture', 'primary_topic.subfield.id:1708'), query('control and systems engineering', 'primary_topic.subfield.id:2207')]
const access = [query('open access AI works', 'primary_topic.subfield.id:1702,is_oa:true'), query('AI works with multiple countries', 'primary_topic.subfield.id:1702,countries_distinct_count:%3E1')]
const titleSources = Object.values(titles).map(label => query(`title search for “${label.toLowerCase()}”`, `title.search:${encodeURIComponent(`"${label.toLowerCase()}"`)}`))
const hubGroups = { 'models-ai4bharat': 'AI4Bharat models', 'datasets-ai4bharat': 'AI4Bharat datasets', 'models-sarvamai': 'Sarvam AI models' }
const hub = Object.entries(hubGroups).map(([key, label]): Source => {
  const [kind, author] = key.split('-')
  return { publisher: 'Hugging Face', release: `Hub public repositories, ${label}`, released: 'not stated', url: `https://huggingface.co/api/${kind}?author=${author}&limit=1000&expand%5B%5D=createdAt` }
})

const checked = '2026-12-23'
const count = { scale: 'none', decimals: 0 } as const
const enterprise = {
  checked, geography: 'India and the United States', status: ['Survey estimate'],
  punches: { office: 'World Bank', unit: '% of covered firms', period: '2026' },
  format: { unit: '%', decimals: 1 },
  know: [
    'The World Bank surveyed 1,355 formal establishments in India and 401 in the US. It covered selected sectors and workplaces with at least five employees. The interviews took place in different months.',
    'Adapted from World Bank, Adopting AI for Growth, October 2026, doi:10.1596/978-1-4648-2365-7, CC BY 3.0 IGO. The authors alone are responsible for this adaptation. The World Bank does not endorse it.',
  ],
} as const
const countryPair = (name: string): Series[] => ['India', 'United States'].map(country => ({
  key: country === 'India' ? 'in' : 'us', label: country === 'India' ? 'India' : 'US',
  file: `ai-in-india/${name}.csv`, where: { country }, color: country === 'India' ? 'ink' : 's7',
}))
const quarters = ['2025-Q2', '2025-Q3', '2025-Q4', '2026-Q1', '2026-Q2']
const recent = ['2025-Q1', ...quarters]
const contributors = (tag: string, geography: 'india' | 'US', period?: string[]): Series => ({
  file: 'ai-in-india/github.csv', where: { tag, geography, ...(period && { period }) }, key: `${tag}-${geography}`,
  label: geography === 'india' ? 'India' : 'US', color: geography === 'india' ? 'ink' : 's7',
})
const activity = {
  checked, sources: [github], format: count, coverage: 'Jan 2025–Jun 2026',
  punches: { office: 'GitHub', unit: 'developers per quarter', period: 'Jan 2025–Jun 2026' },
  know: [
    'GitHub estimates location from IP addresses. A change to documentation can count. Private projects do not appear.',
    'Project owners choose tags and can change them. GitHub withholds counts below 100.',
  ],
  processing: ['Take the published developer count for each tag and calendar quarter. A developer counts once per tag in a quarter and can appear in several quarters.'],
}

const countries = ['india', 'US'] as const
const tags = {
  'machine-learning': 'Machine learning', llm: 'LLM', 'ai-agents': 'AI agents', 'deep-learning': 'Deep learning',
  'computer-vision': 'Computer vision', nlp: 'NLP', tensorflow: 'TensorFlow', pytorch: 'PyTorch',
  rag: 'RAG', mcp: 'MCP', langchain: 'LangChain', ollama: 'Ollama', 'generative-ai': 'Generative AI',
  transformers: 'Transformers', chatbot: 'Chatbot', docker: 'Docker', automation: 'Automation',
}
const tools = { 'claude-code': 'Claude Code', codex: 'Codex', cursor: 'Cursor', copilot: 'Copilot', 'gemini-cli': 'Gemini CLI' }
const languages = ['Python', 'Jupyter Notebook', 'JavaScript', 'TypeScript', 'C++', 'Rust']
const comparison = 'India and the United States'
const histories = (slug: string, keys: (keyof typeof tags)[], max: number, step: number, start = '2020-Q1'): Chart => {
  const [year, quarter] = start.split('-Q')
  const coverage = `${['Jan', 'Apr', 'Jul', 'Oct'][Number(quarter) - 1]} ${year}–Jun 2026`
  return {
    ...activity, kind: 'line', slug, geography: comparison, coverage,
    title: `GitHub contributors in India and the US: ${keys.map(k => tags[k]).join(', ')}`,
    subtitle: 'Developers who contributed to public GitHub projects with each tag, by quarter.',
    punches: { ...activity.punches, period: coverage }, y: { min: 0, max, step },
    panels: keys.map(k => ({ label: tags[k], series: countries.map(c => `${k}-${c}`) })),
    series: keys.flatMap(k => countries.map(c => contributors(k, c))),
  }
}
const lines = (file: string, column: string, labels: Record<string, string>, colors: Record<string, Color> = {}): Series[] =>
  Object.entries(labels).map(([key, label], i) => ({
    key, label, file: `ai-in-india/${file}.csv`, where: { [column]: key }, color: colors[key] ?? (['ink', 's2', 's1', 's3', 's4'] as const)[i]!,
  }))
const papers = {
  checked, format: count, punches: { office: 'OpenAlex', unit: 'works', period: '2010–2025' },
  know: ['OpenAlex includes articles, conference papers and preprints. It can add records and revise classifications.'],
  processing: ['Count each work once if at least one author lists an Indian institution. Group by publication year and primary topic. Exclude the incomplete year 2026.'],
}

const claude = {
  checked, sources: [anthropic], format: { unit: '%', decimals: 2 },
  punches: { office: 'Anthropic', unit: '% of sample', period: 'Oct 2026' },
  know: [
    'Anthropic samples active conversations each hour on Free, Pro and Max plans. The sample gives quiet hours extra weight. A long conversation can appear in several hours.',
    'Claude classifies conversations. Anthropic estimates location from IP addresses and withholds small samples. These figures cover Claude chat and Cowork together from October 2026. They exclude Claude Code and API calls.',
  ],
} as const
const requests = {
  'Content Creation & Copywriting': 'Content and copywriting', 'Other / Unclear': 'Other or unclear',
  'Document Processing & Extraction': 'Document processing', 'Business Process & Operations': 'Business operations',
  'Conversation & Meeting Intelligence': 'Meeting analysis', 'Sales & Revenue Operations': 'Sales operations',
  'Education & Learning': 'Education and learning', 'Customer Support & Service Operations': 'Customer support',
  'Knowledge Retrieval & Enterprise Search': 'Information retrieval', 'Trust & Safety / Platform Integrity': 'Trust and safety',
  'Personal AI Assistant': 'Personal assistance', 'Companionship & General Conversation': 'Companionship and chat',
  'Data Analysis & Business Intelligence': 'Data analysis', 'DevOps & Infrastructure Operations': 'IT operations',
  'Research & Intelligence': 'Research and analysis', 'Cybersecurity & Threat Detection': 'Cybersecurity',
  'Existential, Relational, and Emotional Support': 'Emotional support', 'Software Development': 'Software development',
  'Hobbies & Lifestyle': 'Hobbies and lifestyle', 'Compliance & Regulatory': 'Regulatory compliance',
}
const usage: Part = {
  title: 'What do people in India ask Claude to do?',
  lede: 'Anthropic samples conversations on individual plans. A student asking for help with a program could count as coursework by purpose and software development by topic.',
  blocks: [{ chart: {
    ...claude, kind: 'line', slug: 'claude-chat-history', checked: '2026-12-28',
    title: 'Claude chats in India by purpose over time',
    subtitle: 'Monthly shares of sampled Claude chats on individual plans in India.',
    punches: { ...claude.punches, period: 'Jun 2024–Mar 2026' },
    series: lines('claude-history', 'purpose', { Work: 'Work', Personal: 'Personal', Coursework: 'Coursework' }, { Work: 'ink', Personal: 's4', Coursework: 's6' }),
    y: { min: 0, max: 70, step: 10 },
    know: [claude.know[0], 'Claude classifies chats by purpose. Anthropic estimates country from IP addresses. Shares measure the mix of activity, not how many people used Claude.'],
    processing: ['Use the Indian monthly sample from June 2024, after early location gaps, through March 2026. Anthropic changed sampling and classification inputs in April 2026.'],
  } }, { text: 'In October 2026 Anthropic began sampling chat and Cowork together. We can compare countries within this new sample.' }, { chart: {
    ...claude, kind: 'bars', slug: 'claude-use-by-purpose', geography: comparison,
    title: 'Claude conversations by purpose in India and the US',
    subtitle: 'Share of sampled Claude conversations on individual plans in each country.',
    by: 'purpose', rowHead: 'Purpose', series: countryPair('claude-purpose'),
    processing: ['Use the three overall purpose shares for each country. Check that each set adds to 100%.'],
  } }, { chart: {
    ...claude, kind: 'bars', slug: 'claude-request-topics', geography: comparison,
    title: 'What people ask Claude about in India and the US',
    subtitle: 'Share of sampled Claude conversations on individual plans in each country, by main request.',
    by: 'request', rowHead: 'Request', labels: requests, series: countryPair('claude-requests'),
    note: 'Privacy safeguards and unclassified requests can leave totals below 100%.',
    processing: ['Match all 20 major request groups at level 2. Shorten the labels and keep the published shares.'],
  } }, { text: 'A request to write a program differs from a request to explain how it works. Anthropic calls direct instructions and feedback loops automation. It counts learning, checking and working through a task together as assistance.' }, { chart: {
    ...claude, kind: 'bars', slug: 'claude-task-automation',
    title: 'Automation in common Claude requests from India',
    subtitle: 'Share of classified Claude interactions that Anthropic calls automation, by request type in India.',
    punches: { ...claude.punches, unit: '% of classified interactions' },
    by: 'request', rowHead: 'Request', labels: requests,
    series: [{ key: 'auto', label: 'Automation', color: 's3', file: 'ai-in-india/claude-automation.csv' }],
    note: 'Each topic made up at least 5% of the Indian sample. Automation here describes a conversation, not a job.',
    processing: ['Keep major request groups with at least 5% of sampled conversations in India. Use the automation share within each group, excluding interactions without a collaboration classification.'],
  } }, { chart: {
    ...claude, kind: 'states', slug: 'claude-use-by-state', short: 'Share of Claude activity in India',
    title: 'Where Claude conversations in India came from', open: 'chart', scale: 'seq', bins: [1, 2, 4, 8, 10], noRank: true,
    subtitle: 'Share of India’s sampled Claude conversations by approximate IP location. This does not measure the share of residents who use Claude.',
    punches: { ...claude.punches, unit: '% of Indian sample' },
    data: { file: 'ai-in-india/claude-states.csv', x: 'geography' },
    note: 'Anthropic published estimates for 24 states and union territories. Blank estimates do not mean zero.',
    processing: ['Use the published subregion share of the Indian sample. Match IN-TS to Telangana. Keep unreported places missing and do not rescale the available estimates.'],
  } }],
}

const opening: Part = {
      title: 'Where did India gain ground on GitHub?',
      lede: 'GitHub projects carry tags that describe what developers build. Of the 17 tags in Paras Chopra’s index, eight have counts for India and the US in every quarter since 2020. We compared those eight with the other 90 tags with equally long records.',
      blocks: [
        { chart: {
          kind: 'line', slug: 'github-long-term-benchmark', checked: '2026-12-28', sources: [github], geography: comparison,
          title: 'GitHub contributors in India relative to the US on continuously reported tags since 2020',
          subtitle: 'Median number of contributors in India per 100 in the US, across tags in each group.',
          punches: { office: 'GitHub', unit: 'contributors per 100 in the US', period: 'Jan 2020–Jun 2026' },
          format: { decimals: 1 }, y: { min: 0, max: 150, step: 25 },
          refs: [{ y: 100, label: 'Equal counts', align: 'start' }],
          series: lines('long-benchmark', 'group', { Selected: '8 selected tags', Other: '90 other tags' }, { Selected: 's1', Other: 'slate' }),
          know: [...activity.know, 'The eight are machine learning, deep learning, computer vision, natural language processing, TensorFlow, PyTorch, Docker and automation. Neither group separates AI from other projects.'],
          processing: ['Keep tags with both counts in all 26 quarters. Divide the Indian count by the US count and multiply by 100 for each tag. Take the median within each group each quarter.'],
        } },
        { text: 'What changes if we include newer tags such as AI agents? Starting in April 2025 expands the comparison from 8 to 17 selected tags and from 90 to 311 others. In that larger group of other tags, India still trails the US.' },
        { chart: {
          kind: 'line', slug: 'github-tag-benchmark', checked, sources: [github], geography: comparison,
          title: 'GitHub contributors in India relative to the US by group of tags',
          subtitle: 'Median number of contributors in India per 100 in the US, across tags in each group.',
          punches: { office: 'GitHub', unit: 'contributors per 100 in the US', period: 'Apr 2025–Jun 2026' },
          format: { decimals: 1 }, y: { min: 0, max: 150, step: 25 },
          refs: [{ y: 100, label: 'Equal counts', align: 'start' }],
          series: lines('benchmark', 'group', { Selected: '17 selected tags', Other: '311 other tags' }, { Selected: 's1', Other: 'slate' }),
          know: [...activity.know, 'The selected tags include Docker and automation. Other tags can also involve AI. A developer can contribute under several tags.'],
          processing: ['Keep tags with published counts in both countries in all five quarters. For each tag divide the Indian count by the US count and multiply by 100. Take the median within each group each quarter, weighting each tag equally.'],
        } },
        { text: 'A project can carry several tags. A developer who fixes a typo counts as much as one who writes a model. Here is where the balance shifted.' },
        { chart: {
          ...activity, kind: 'bars', slug: 'github-project-tags', geography: comparison,
          title: 'GitHub contributors in India and the US across 17 project tags',
          subtitle: 'Distinct contributors to public projects by tag and quarter. Tags overlap.',
          by: 'tag', rowHead: 'Project tag', labels: tags, coverage: 'Apr 2025–Jun 2026',
          punches: { ...activity.punches, period: 'Apr 2025–Jun 2026' },
          series: quarters.flatMap(period => countries.map((geography): Series => ({
            ...contributors('', geography), key: `${period}-${geography}`, hidden: period !== quarters.at(-1),
            label: `${geography === 'india' ? 'India' : 'US'} ${period.replace('-', ' ')}`,
            where: { geography, period, tag: Object.keys(tags) },
          }))),
          processing: [...activity.processing, 'Compare both countries in every quarter with published counts for all 17 tags. Count the tags with more contributors in India. Do not add developers across tags.'],
        } },
        { text: 'Machine learning includes a wide range of projects. Large language models (LLMs) account for a more specific tag. The two groups overlap.' },
        { chart: {
          ...activity, kind: 'line', slug: 'github-ai-contributors', coverage: 'Apr 2023–Jun 2026',
          punches: { ...activity.punches, period: 'Apr 2023–Jun 2026' },
          title: 'GitHub contributors to machine learning and large language model projects in India and the US',
          subtitle: 'Developers who contributed to public GitHub projects tagged “machine-learning” or “llm” each quarter.',
          geography: 'India and the United States', y: { min: 0, max: 12000, step: 3000 },
          panels: [
            { label: 'Machine learning', series: ['machine-learning-india', 'machine-learning-US'] },
            { label: 'Large language models', series: ['llm-india', 'llm-US'] },
          ],
          series: ['machine-learning', 'llm'].flatMap(tag => countries.map(c => contributors(tag, c, ['2023-Q2', '2023-Q3', '2023-Q4', '2024-Q1', '2024-Q2', '2024-Q3', '2024-Q4', ...recent]))),
        } },
        { text: 'Counting contributors tells us who took part. Counting updates to all GitHub projects gives a different picture.' },
        { chart: {
          kind: 'line', slug: 'github-india-us-activity', checked, sources: platform, geography: comparison,
          title: 'India’s GitHub accounts, projects and activity relative to the US',
          subtitle: 'India per 100 in the US. Git pushes count updates to repositories during a quarter. The other counts are totals at quarter end.',
          punches: { office: 'GitHub', unit: 'per 100 in the US', period: 'Jan 2020–Jun 2026' }, format: { decimals: 1 },
          y: { min: 0, max: 120, step: 20 }, series: lines('platform', 'measure', measures,
            { git_pushes: 's1', repositories: 's6', developers: 's4', organizations: 'slate' }),
          know: ['Accounts, organisations and repositories can be inactive. GitHub assigns repositories to the most common location among members with triage access or above.'],
          processing: ['Divide each Indian count by its US counterpart in the same quarter and multiply by 100. One push can contain many changes.'],
        } },
      ],
}

const developers: Part[] = [
    {
      title: 'What are developers building with language models?',
      lede: 'A chatbot can answer a question. An AI agent can also carry out a series of tasks, such as finding a software error and testing a fix.',
      blocks: [
        { chart: {
          ...activity, kind: 'columns', slug: 'github-ai-agents',
          title: 'Contributors to AI agent projects in India and the US on GitHub',
          subtitle: 'Developers who contributed to public GitHub projects tagged “ai-agents” each quarter.',
          geography: 'India and the United States',
          series: countries.map(c => contributors('ai-agents', c, recent)), y: { min: 0 },
        } },
        { text: 'Retrieval-augmented generation (RAG) brings documents into an answer. The Model Context Protocol (MCP) connects AI applications to tools and data.' },
        { chart: histories('github-rag-and-mcp', ['rag', 'mcp'], 8000, 2000, '2023-Q4') },
        { chart: {
          ...activity, kind: 'line', slug: 'github-coding-assistants', geography: comparison, checked: '2026-12-28',
          title: 'GitHub contributors to projects tagged with coding assistants in India and the US',
          subtitle: 'Contributors to public projects tagged with each tool’s name. This does not count people who use the tool.',
          coverage: 'Oct 2024–Jun 2026', punches: { ...activity.punches, period: 'Oct 2024–Jun 2026' },
          panels: Object.entries(tools).map(([tag, label]) => ({ label, series: countries.map(c => `${tag}-${c}`) })),
          series: Object.keys(tools).flatMap(tag => countries.map(c => contributors(tag, c))),
        } },
      ],
    },
    {
      title: 'Does the pattern hold across programming languages?',
      lede: 'A project can contain Python code without its owner tagging it “python”. GitHub detects the languages in a project separately. That gives us a wider view of who contributes.',
      blocks: [
        { chart: {
          kind: 'line', slug: 'github-programming-languages', checked, sources: [languageSource], geography: comparison,
          title: 'GitHub contributors by programming language in India and the US',
          subtitle: 'Developers who contributed to public projects containing each language. The same project can contain several.',
          punches: { ...activity.punches, period: 'Jan 2020–Jun 2026' }, format: count,
          panels: languages.map(label => ({ label, own: true, series: countries.map(c => `${label}-${c}`) })),
          series: languages.flatMap(language => countries.map(geography => ({ ...contributors(language, geography), file: 'ai-in-india/languages.csv', where: { language, geography } }))),
          know: ['A developer can change documentation or another file without writing code in that language. GitHub infers location from IP addresses.'],
          processing: ['Use GitHub’s language classification. Count a developer once per language in each quarter.'],
        } },
        { text: 'Natural language processing (NLP) deals with text and speech. Computer vision deals with images. Both can use deep learning.' },
        { chart: histories('github-language-and-vision', ['nlp', 'computer-vision', 'deep-learning'], 3200, 800) },
      ],
    },
]

const topic: Topic = {
  slug: 'ai-in-india', name: 'AI in India', hindi: 'भारत में एआई',
  inspiration: { label: 'Paras Chopra’s Singularity Index India', href: 'https://paraschopra.github.io/singularity-index-india/' },
  question: 'How is India’s role in AI changing?',
  standfirst: 'In early 2026, more developers in India than in the US contributed to machine learning projects on GitHub. On large language model projects, the US lead widened. How far does India’s growth extend beyond code?',
  figures: [
    { chart: 'github-ai-contributors', series: 'machine-learning-india', x: '2025-Q2', label: 'Machine learning contributors in India', period: 'Apr–Jun 2025' },
    { chart: 'github-ai-contributors', series: 'machine-learning-india', x: '2026-Q2', label: 'On the same GitHub tag a year later', period: 'Apr–Jun 2026' },
    { chart: 'github-ai-contributors', series: 'machine-learning-US', x: '2026-Q2', label: 'US contributors on the same tag', period: 'Apr–Jun 2026' },
  ],
  nextRelease: 'Next GitHub update: not announced',
  parts: [
    opening,
    {
      title: 'How many people use generative AI?',
      lede: 'Microsoft estimates use from activity on devices. It adjusts for internet access and the mix of devices in each country.',
      blocks: [{ chart: {
        kind: 'dots', slug: 'generative-ai-use', checked, sources: [microsoft],
        title: 'Generative AI use in India, six other Asian countries and the US',
        subtitle: 'Estimated share of working-age people who used a generative AI product during each quarter.',
        geography: 'India, Bangladesh, China, Indonesia, Nepal, Pakistan, Sri Lanka and the US',
        punches: { office: 'Microsoft', unit: '% of working-age population', period: 'Jan–Jun 2026' },
        status: ['Modelled estimate'], format: { unit: '%', decimals: 1 }, coverage: 'Jan–Jun 2026',
        by: 'country', rowHead: 'Economy', sortBy: 'q2', hollow: ['q1'],
        tableCopy: { subtitle: 'Share of working-age people using generative AI. The median covers all 147 economies in the report.' },
        series: [
          { key: 'q1', label: 'Jan–Mar 2026', color: 'slate', file: 'ai-in-india/use.csv', where: { period: '2026-Q1' } },
          { key: 'q2', label: 'Apr–Jun 2026', color: 'ink', file: 'ai-in-india/use.csv', where: { period: '2026-Q2' } },
        ],
        know: ['The comparison includes four South Asian neighbours, China, Indonesia and the US. The median covers all 147 economies in the report.', 'The estimates describe use during a quarter. They do not measure daily use, paid subscriptions or gains in productivity.'],
        processing: ['Use one release for both quarters. For each median, sort all 147 estimates and take the middle one. Each economy counts once.'],
      } },
      { text: 'Did people turn to chatbots instead of Wikipedia? We can date the fall in Wikipedia traffic from India, but neither source follows people from one service to another.' },
      { chart: {
        kind: 'line', slug: 'wikipedia-pageviews-from-india', checked: '2026-12-28', sources: wikipedia,
        title: 'Wikipedia pageviews from India by language edition',
        subtitle: 'Monthly pageviews from India. Wikimedia changed its bot filters in March 2025 and June 2026.',
        punches: { office: 'Wikimedia', unit: 'pageviews', period: 'Jan 2022–Nov 2026' },
        status: ['Method break'], format: count,
        series: lines('wikipedia', 'edition', { Hindi: 'Hindi', Tamil: 'Tamil', Marathi: 'Marathi', English: 'English' }).map(s => ({ ...s, note: 'note' })),
        panels: ['Hindi', 'Tamil', 'Marathi', 'English'].map(label => ({ label, own: true, series: [label] })),
        note: 'Pageviews cannot tell us whether readers switched to AI.',
        know: ['Wikimedia rounds country counts up to the next thousand. One person can view many pages. The language of an edition does not tell us a reader’s nationality.'],
        processing: ['Select IN and the rounded all-device count for each month and edition. Compare each month with the same month a year earlier, stopping before the March 2025 change. Compare ten-month totals from May to February.'],
      } }],
    },
    usage,
    {
      title: 'Which firms use AI at work?',
      lede: 'The World Bank asked about any kind of AI, including tools that forecast demand. It surveyed formal businesses in selected industries with at least five employees.',
      blocks: [
        { chart: {
          ...enterprise, kind: 'bars', slug: 'ai-use-at-work', sources: [survey(4)],
          title: 'Use of AI and payment for AI by firms in India and the US',
          subtitle: 'Share of formal firms with at least five employees in the sectors surveyed.',
          by: 'measure', rowHead: 'AI at work', labels: { 'Uses any AI': 'Use AI', 'Pay for AI': 'Pay for AI' },
          series: countryPair('firms'), processing: ['Take the weighted shares from panels A and B. Both use all covered firms as the denominator.'],
        } },
        { chart: {
          ...enterprise, kind: 'bars', slug: 'barriers-to-ai-use', sources: [survey(7)], geography: 'India',
          title: 'Main barriers to starting or expanding AI use in India',
          subtitle: 'Non-users named their main barrier to starting. AI users named their main barrier to using it more.',
          punches: { office: 'World Bank', unit: '% of firms in each group', period: 'Mar–Apr 2026' },
          by: 'barrier', rowHead: 'Main barrier', labels: { Knowledge: 'Lack of knowledge', Skills: 'Lack of skilled staff', Data: 'Lack of data', 'Below expectations': 'Poor results' },
          order: ['Cost', 'Security or privacy', 'Knowledge', 'Regulations', 'Skills', 'Data', 'Below expectations'],
          series: [{ key: 'start', label: 'Non-users', color: 'slate', file: 'ai-in-india/barriers.csv', where: { group: 'Non-users' } },
            { key: 'expand', label: 'AI users', color: 's4', file: 'ai-in-india/barriers.csv', where: { group: 'Users' } }],
          note: 'The seven published answers do not cover every response.',
          processing: ['Match the two India rows by answer, not by column position. Keep the weighted percentage of each group without rescaling.'],
        } },
        { text: 'What would help firms use AI more? The same survey asked about six changes, from better internet access to training for current staff.' },
        { chart: {
          ...enterprise, kind: 'dots', slug: 'ai-policy-priorities', sources: [survey(16)],
          title: 'Policies that firms say could increase AI use in India and the US',
          subtitle: 'Share of firms that said each change could increase their use of AI. Firms could choose several.',
          by: 'policy', rowHead: 'Policy', series: countryPair('policies'),
          labels: { Infrastructure: 'Better digital infrastructure', 'General education': 'Better skills among graduates', Training: 'Training for current staff', Subsidies: 'Subsidies', Regulations: 'Changes to AI rules', Loans: 'Easier access to loans' },
          processing: ['Match the answers by policy name. The two country tables list the policies in different orders.'],
        } },
        { chart: {
          ...enterprise, kind: 'dots', slug: 'ai-sales-expectations', sources: [survey(6), expectations], geography: 'India',
          title: 'Expected gains in sales per worker from faster AI development in India',
          subtitle: 'Firms compared three years of sales growth per worker under faster and slower AI development, with staffing fixed.',
          by: 'sector', rowHead: 'Sector', labels: { All: 'All covered firms' },
          punches: { office: 'World Bank', unit: 'percentage points', period: 'Mar–Apr 2026' }, format: { unit: 'pp', decimals: 1 },
          series: [{ key: 'gap', label: 'Expected growth gap', color: 's4', file: 'ai-in-india/expectations.csv' }],
          processing: ['Use the weighted mean difference between two growth rates, faster minus slower. The all-firm estimate weights firms, not sectors equally.'],
        } },
      ],
    },
    {
      title: 'Which jobs could AI change?',
      lede: 'The World Bank compared the skills each occupation needs with what AI can do. It also scored how much the work depends on human contact and responsibility.',
      blocks: [{ chart: {
        kind: 'bars', slug: 'jobs-exposed-to-ai', checked, sources: [jobs], status: ['Modelled estimate'],
        title: 'Jobs in India by exposure to AI and need for human input',
        subtitle: 'Share of jobs by occupation. High exposure means that more of the skills needed overlap with what AI can do.',
        punches: { office: 'World Bank', unit: '% of jobs', period: '2023' }, format: { unit: '%', decimals: 2 },
        by: 'group', rowHead: 'Occupation group', labels: { Complementary: 'High exposure, more human input', Substitutable: 'High exposure, less human input' },
        series: [{ key: 'share', label: 'Share of jobs', color: 'slate', file: 'ai-in-india/exposure.csv' }],
        note: 'Exposure does not predict job losses.',
        know: ['The World Bank uses the Global Labor Database and occupation measures from Felten, Raj and Seamans and Pizzinelli and colleagues. The US task descriptions may differ from work in India.', 'Adapted from World Bank, Jobs, AI, and Trade, October 2025, doi:10.1596/978-1-4648-2291-9, CC BY 3.0 IGO. The authors alone are responsible for this adaptation. The World Bank does not endorse it.'],
        processing: ['Take the India row in figure 2.4C. The Bank uses occupation medians to separate high and low exposure and complementarity. Add the two high-exposure groups to calculate their share of jobs.'],
      } },
      { text: 'Five Indian IT firms report actual staff numbers worldwide. Their accounts cannot tell us how many jobs AI created or displaced in India.' },
      { chart: {
        kind: 'columns', slug: 'it-services-staff-and-revenue', checked, sources: [accounts],
        title: 'Revenue and workforce growth at five Indian IT companies',
        subtitle: 'Annual change in combined revenue in current US dollars and worldwide staff at the end of March.',
        geography: 'Worldwide operations of five Indian IT companies', format: { unit: '%', decimals: 2 },
        y: { min: -10, max: 25, step: 5 },
        punches: { office: 'FastNus', unit: '% change from previous year', period: '2020–21 to 2025–26' },
        series: [
          { key: 'sales', label: 'Revenue', color: 's4', file: 'ai-in-india/it-growth.csv', where: { measure: 'Revenue' } },
          { key: 'staff', label: 'Staff', color: 'ink', file: 'ai-in-india/it-growth.csv', where: { measure: 'Staff' } },
        ],
        know: ['Wipro reports IT services revenue here. Exchange rates and prices can change dollar revenue even when the volume of work stays the same.', 'FastNus uses company releases and press reports. It derived revenue for HCLTech in 2022–23 and Tech Mahindra in 2019–20 and 2022–23.'],
        processing: ['Sum the five companies separately for each measure. Check against the published totals, then calculate each percentage change from the previous financial year.'],
      } },
      { text: 'The combined figures hide a change in which companies cut staff. Compare the two years when the total fell.' },
      { chart: {
        kind: 'line', slug: 'it-staff-by-company', checked, sources: [accounts],
        title: 'Annual change in worldwide staff at five Indian IT companies',
        subtitle: 'Change in worldwide employees from one March to the next. A fall can include people leaving voluntarily.',
        geography: 'Worldwide operations of five Indian IT companies', format: { ...count, signed: true },
        punches: { office: 'FastNus', unit: 'change in employees', period: '2020–21 to 2025–26' },
        series: lines('staff', 'company', { TCS: 'TCS', Infosys: 'Infosys', HCLTech: 'HCLTech', Wipro: 'Wipro', TechM: 'Tech Mahindra' }),
        know: ['Year-end totals do not separate hiring, departures and changes to company ownership. They cannot identify the effect of AI.'],
        processing: ['Subtract the previous March’s employee count for each company. Reconcile the changes with the combined workforce.'],
      } }],
    },
    ...developers,
    {
      title: 'How much of India’s research focuses on AI?',
      lede: 'The number of publications has grown across many fields. To see whether AI kept pace, compare its share of all works with at least one author at an Indian institution.',
      blocks: [{ chart: {
        kind: 'line', slug: 'ai-research-share', checked, sources: openAlex,
        title: 'AI as a share of research with an Indian affiliation',
        subtitle: 'Share of works with an Indian affiliation that OpenAlex classifies primarily under artificial intelligence.',
        punches: { office: 'OpenAlex', unit: '% of India-affiliated works', period: '2010–2025' },
        format: { unit: '%', decimals: 2 }, y: { min: 0, max: 4, step: 1 },
        series: [{ file: 'ai-in-india/research.csv', key: 'ai', label: 'AI', color: 's3' }],
        know: ['OpenAlex includes conference papers, preprints and other works as well as journal articles. A work can have affiliations in several countries.'],
        processing: ['For each publication year, divide the count with AI as the primary subfield by all works with an Indian affiliation. Multiply by 100 and round to two decimal places. Exclude the incomplete year 2026.'],
      } },
      { text: 'Now reverse the question. Of all the AI research in the world with a known country, how much has an Indian affiliation?' },
      { chart: {
        kind: 'line', slug: 'india-share-of-world-ai-research', checked, sources: [...openAlex, ...worldwide],
        title: 'India’s share of worldwide research in AI and across all fields',
        subtitle: 'Share of works with a known country that list at least one Indian institution, by field.',
        geography: 'India and the world', punches: { office: 'OpenAlex', unit: '% of works with a known country', period: '2010–2025' },
        format: { unit: '%', decimals: 2 }, y: { min: 0, max: 12, step: 2 },
        series: [
          { key: 'ai', label: 'AI', color: 's3', file: 'ai-in-india/world-share.csv', where: { field: 'AI' } },
          { key: 'all', label: 'All fields', color: 'slate', file: 'ai-in-india/world-share.csv', where: { field: 'All fields' } },
        ],
        know: ['All fields includes AI. International collaborations count for each country involved. OpenAlex can add works and revise the classification of earlier records.'],
        processing: ['Divide India-affiliated works by worldwide works with at least one recorded country in the same category and year. For AI use primary subfield 1702 in both counts. Omit the incomplete year 2026.'],
      } },
      { text: 'OpenAlex puts computer vision in its own category, even when the authors use AI. It assigns each publication to one primary subfield.' },
      { chart: {
        ...papers, kind: 'line', slug: 'ai-and-computer-vision-research', sources: [openAlex[1]!, ...subfields],
        title: 'Indian research in AI, computer vision, control systems and hardware',
        subtitle: 'Works with an Indian affiliation, by primary subfield. Computer vision includes pattern recognition.',
        series: lines('fields', 'field', { ai: 'AI', vision: 'Computer vision', control: 'Control systems', hardware: 'Hardware' },
          { ai: 's3', vision: 's8', control: 's4', hardware: 'slate' }),
        y: { min: 0, max: 24000, step: 6000 },
      } },
      { text: 'A title search cuts across these categories. A paper about robotics can also mention reinforcement learning, a way to train a system using rewards.' },
      { chart: {
        ...papers, kind: 'line', slug: 'ai-research-title-searches', sources: titleSources,
        title: 'Five research terms in titles of works with an Indian affiliation',
        subtitle: 'OpenAlex matches word variants in titles across all fields. One work can match several searches.',
        punches: { ...papers.punches, period: '2021–2025' }, series: lines('titles', 'query', titles),
        processing: ['Search for each quoted phrase in titles of works with an Indian affiliation. Count matches by publication year. OpenAlex matches related word forms.'],
      } },
      { chart: {
        ...papers, kind: 'line', slug: 'computer-science-and-related-fields', sources: fields,
        title: 'Computer science, mathematics and neuroscience research with an Indian affiliation',
        subtitle: 'Works by primary field. Computer science includes both AI and computer vision.',
        series: lines('fields', 'field', { cs: 'Computer science', math: 'Mathematics', neuro: 'Neuroscience' }),
        y: { min: 0, max: 80000, step: 20000 },
      } }],
    },
    {
      title: 'Who can read and reuse the work?',
      lede: 'Researchers can collaborate across borders without making the paper free to read. OpenAlex tracks both features separately.',
      blocks: [{ chart: {
        ...papers, kind: 'line', slug: 'ai-research-access-and-collaboration', sources: [openAlex[1]!, ...access],
        title: 'Open access and international collaboration in Indian AI research',
        subtitle: 'Share of AI works with an Indian affiliation. A work can be free to read and include institutions abroad.',
        punches: { ...papers.punches, unit: '% of India-affiliated AI works' }, format: { unit: '%', decimals: 2 },
        series: lines('access', 'group', { oa: 'Open access', intl: 'International' }, { oa: 's4', intl: 'slate' }),
        y: { min: 0, max: 50, step: 10 },
        processing: ['Divide each count by all India-affiliated AI works in that publication year. International means affiliations in at least two countries. Open access reflects availability on the check date.'],
      } },
      { text: 'AI4Bharat at IIT Madras and Sarvam AI also share models for Indian languages. A public listing on Hugging Face can cover one version of a model. Each project sets its own terms for reuse.' },
      { chart: {
        kind: 'line', slug: 'indian-language-model-repositories', checked, sources: hub, status: ['Snapshot'],
        title: 'AI4Bharat and Sarvam AI repositories on Hugging Face',
        subtitle: 'Public repositories still listed in December 2026, grouped by the quarter they were created. Counts are cumulative.',
        punches: { office: 'Hugging Face', unit: 'public repositories', period: 'Jan 2022–Sep 2026' },
        series: lines('hub', 'group', hubGroups, { 'models-ai4bharat': 'ink', 'datasets-ai4bharat': 'other', 'models-sarvamai': 's6' }), format: count, y: { min: 0, max: 160, step: 40 },
        know: ['Deleted and private repositories are absent. A project can become public after its creation date. Variants count separately.'],
        processing: ['List model repositories from both organisations and dataset repositories from AI4Bharat. Count distinct repository IDs created by the end of each completed quarter in UTC.'],
      } },
      ],
    },
    {
      title: 'Where does the IndiaAI budget go?',
      lede: 'Training a model can require thousands of specialised chips. The IndiaAI Mission helps pay for access to computing power. It also funds models, training and startups.',
      blocks: [{ chart: {
        kind: 'bars', slug: 'indiaai-five-year-plan', checked, sources: [plan],
        title: 'IndiaAI’s five-year allocation by programme', subtitle: 'Planned allocations for five years, as reported in March 2026. Actual spending may differ.',
        punches: { office: 'PIB', unit: '₹ crore', period: '25 Mar 2026' }, format: { unit: '₹', multiply: 1e7, scale: 'crore', decimals: 2 },
        by: 'component', rowHead: 'Programme', labels: {
          'IndiaAI Compute Capacity': 'Computing capacity', 'IndiaAI Foundation Models': 'Foundation models', 'IndiaAI Datasets Platform': 'Data platform',
          'IndiaAI Application Development Initiative': 'Applications', 'IndiaAI FutureSkills': 'Skills', 'IndiaAI Startup Financing': 'Startup financing',
          'Safe & Trusted AI': 'Safety and trust', 'IndiaAI Overheads and Contingency @1%': 'Overheads and contingency',
        },
        series: [{ key: 'plan', label: 'Allocation', color: 'slate', file: 'ai-in-india/outlay.csv' }],
        know: ['The ministry describes a five-year allocation. The table heading says expenditure, but its total equals the approved outlay.'],
        processing: ['Check the seven programme lines plus overheads against the approved total of ₹10,371.92 crore.'],
      } }, { chart: {
        kind: 'bars', slug: 'indiaai-project-approvals', checked, sources: [projects],
        title: 'IndiaAI project approvals by recipient', subtitle: 'Projects approved under the IndiaAI Mission, as reported to Parliament.',
        punches: { office: 'PIB', unit: 'approved projects', period: '25 Mar 2026' },
        format: count, by: 'group', rowHead: 'Recipient',
        labels: { 'early-stage startups': 'Early-stage startups', 'early-stage researchers': 'Early-stage researchers', students: 'Students' },
        series: [{ key: 'approvals', label: 'Approved projects', color: 'other', file: 'ai-in-india/compute.csv' }],
        know: ['MSMEs are micro, small and medium enterprises. A recipient may have several projects.'],
        processing: ['Check all six categories against the 190 projects in the March reply. Keep project approvals separate from counts of end users.'],
      } }, { text: 'A separate February reply listed the support for twelve teams building foundation models. The ministry gave a value for computing services and a separate amount for other costs. It did not say which budget lines paid for them.' }, { chart: {
        kind: 'bars', slug: 'indiaai-model-support', checked, sources: [teams],
        title: 'IndiaAI support for twelve foundation model teams', subtitle: 'Value of computing support and other costs listed in February. The ministry did not report payments here.',
        punches: { office: 'PIB', unit: '₹ crore', period: '13 Feb 2026' }, format: { unit: '₹', multiply: 1e7, scale: 'crore', decimals: 2 },
        by: 'team', rowHead: 'Team', labels: { Bharatgen: 'BharatGen' },
        series: lines('support', 'kind', { Computing: 'Computing', Other: 'Other costs' }, { Computing: 's8', Other: 'slate' }),
        know: ['BharatGen is a consortium led by IIT Bombay. The list covers the February announcement only.'],
        processing: ['Check the sum of the two costs against each team total in Annexure I. Compare computing support alone across the twelve teams.'],
      } }],
    },
    {
      title: 'What does it take to run a data centre?',
      lede: 'Servers run AI models alongside other services. A data centre needs power for the servers and for cooling. Neither the electricity figures nor the trade figures separate AI from other uses.',
      blocks: [{ chart: {
        kind: 'bars', slug: 'data-centre-capacity', checked, sources: [capacity],
        title: 'Installed data centre capacity in India', subtitle: 'Installed power for all workloads. The ministry gave an approximate figure for August 2026.',
        punches: { office: 'PIB', unit: 'megawatts', period: '2020–Aug 2026' }, coverage: '2020, Aug 2026', format: count,
        by: 'period', rowHead: 'Period', order: ['2020', '2026-08'], labels: { '2026-08': 'Aug 2026' },
        series: [{ key: 'capacity', label: 'Capacity in MW', color: 's8', file: 'ai-in-india/capacity.csv' }],
        know: ['The ministry did not specify whether the figures include cooling equipment.'],
        processing: ['Use the two observations in the same ministerial reply. Exclude future demand estimates.'],
      } }, { chart: {
        kind: 'bars', slug: 'data-centre-electricity', checked, sources: [iea], status: ['Modelled estimate'],
        title: 'Electricity used by data centres in India, China and the US', subtitle: 'Estimated annual consumption across all workloads, including cooling.',
        geography: 'India, China and the United States', punches: { office: 'IEA', unit: 'terawatt-hours', period: '2024' }, format: count,
        by: 'country', rowHead: 'Country', series: [{ key: 'power', label: 'Electricity in TWh', color: 'other', file: 'ai-in-india/electricity.csv' }],
        know: ['This is a work derived by India by Numbers from IEA material and India by Numbers is solely liable and responsible for this derived work. The derived work is not endorsed by the IEA or its Member countries in any manner.'],
        processing: ['Use the three rounded country estimates in the IEA discussion of 2024. Do not convert installed capacity into consumption.'],
      } }],
    },
    {
      title: 'What computing equipment does India trade?',
      lede: 'Customs records cover all uses of computing equipment. An imported chip can leave India inside a finished device. Customs then counts the device, so chip trade alone cannot tell us how many India uses.',
      blocks: [{ chart: {
        kind: 'bars', slug: 'computing-equipment-trade', checked, sources: [trade],
        title: 'Indian computer equipment exports for every US$100 of imports', subtitle: 'Export value divided by import value for each product, in current US dollars.',
        punches: { office: 'UN Comtrade', unit: 'US$ exported per US$100 imported', period: '2022–2025' }, format: { decimals: 2 },
        by: 'hs', rowHead: 'Product', labels: { '847150': 'Processing units', '847170': 'Storage units', '847950': 'Industrial robots', '848620': 'Chipmaking machinery', '851762': 'Network equipment', '854231': 'Processor and controller chips', '854232': 'Memory chips' },
        series: ['2022', '2023', '2024', '2025'].map((period, i) => ({ key: period, label: period, color: (['year1', 'year2', 'year3', 'year4'] as const)[i]!, file: 'ai-in-india/export-coverage.csv', where: { period } })),
        know: ['Industrial robots exclude those classified elsewhere. Network equipment covers data transmission and switching. The categories do not identify purchases for AI.'],
        processing: ['India by Numbers divided exports by imports for India with all partners, then multiplied by 100. HS 2022 codes: 847150, 847170, 847950, 848620, 851762, 854231 and 854232.'],
      } }, { chart: {
        kind: 'line', slug: 'processing-units-and-network-equipment', checked, sources: [trade],
        title: 'India’s trade in processing units relative to network equipment', subtitle: 'Value of computer processing units per US$100 of data transmission and switching equipment, in each trade flow.',
        punches: { office: 'UN Comtrade', unit: 'US$ per US$100 of network equipment', period: '2022–2025' }, format: { decimals: 2 },
        y: { min: 0, max: 140, step: 20 }, series: lines('processing', 'flow', { M: 'Imports', X: 'Exports' }, { M: 's8', X: 's4' }),
        refs: [{ y: 100, label: 'Equal value', align: 'start' }],
        know: ['A value above 100 means processing units were worth more than network equipment in that flow. Both categories cover uses beyond AI.'],
        processing: ['India by Numbers divided HS 847150 by HS 851762 in current US dollars and multiplied by 100, separately for imports and exports.'],
      } },
      { text: 'In 2025 India imported more than it exported in all seven equipment categories. Customs records cannot tell us how much went into AI.' }],
    },
    {
      title: 'GitHub reference: individual tools and project tags',
      lede: 'The first reported quarter varies by tag and country. GitHub withholds counts below 100. A blank at the start does not mean zero contributors.',
      blocks: [
        { text: 'PyTorch and TensorFlow are tools for training models. A project can carry either tag without contributing to the tool itself.' },
        { chart: histories('github-pytorch-tensorflow', ['tensorflow', 'pytorch'], 2500, 500) },
        { text: 'LangChain helps developers build applications around models. Ollama lets them run models on their own machines.' },
        { chart: histories('github-langchain-and-ollama', ['langchain', 'ollama'], 2400, 600, '2023-Q2') },
        { text: 'Tags can describe an application, such as a chatbot, or the design of the model behind it, such as a transformer.' },
        { chart: histories('github-generative-ai-projects', ['generative-ai', 'chatbot', 'transformers'], 2000, 500) },
        { text: 'Docker helps package software so it runs in different places. Both Docker and automation appear on projects outside AI.' },
        { chart: histories('github-docker-and-automation', ['docker', 'automation'], 5000, 1000) },
      ],
    },
  ],
  about: {
    intro: 'Each source counts a different thing. A conversation, a contributor and a firm cannot be added together.',
    publisher: [
      ['Anthropic', 'Claude chat and Cowork activity on individual plans.'],
      ['GitHub', 'Public project contributors, languages, accounts and activity.'],
      ['Hugging Face', 'Public model and dataset repositories from two organisations.'],
      ['Microsoft', 'Estimates of generative AI use.'],
      ['Wikimedia', 'Pageviews from India by Wikipedia edition.'],
      ['World Bank', 'Enterprise Surveys AI module and occupational exposure estimates.'],
      ['FastNus Group Research', 'Company accounts and worldwide staff numbers.'],
      ['OpenAlex', 'Research by primary topic and institutional affiliation.'],
      ['PIB', 'Press Information Bureau, IndiaAI funding, project approvals and data centre capacity.'],
      ['IEA', 'International Energy Agency, data centre electricity use.'],
      ['UN Comtrade', 'Equipment trade by customs code.'],
    ],
    frequency: ['GitHub and Microsoft publish quarterly figures. Wikimedia counts views monthly. The companies report annual results. OpenAlex updates continuously. The survey and parliamentary reply are snapshots.'],
    revisions: ['OpenAlex adds earlier works and can change their classifications. The shares reflect the index on the check date.'],
    breaks: ['Microsoft reported half-years in 2025. We compare only calendar quarters in 2026. Wikimedia changed its bot filters in March 2025 and June 2026. Anthropic changed its sampling in April 2026 and included Cowork in October.'],
    coverage: ['GitHub infers a developer’s location from IP addresses. OpenAlex uses the institution’s location. Neither measures citizenship.'],
    missing: ['Private code, the number of AI agents in service and the hours each group used. None of these measures tells us how many jobs AI created or displaced.'],
  },
  sources: [anthropic, github, languageSource, ...platform, microsoft, ...wikipedia, survey(4), survey(7), survey(16), survey(6), expectations, jobs, accounts, ...openAlex, ...subfields, ...titleSources, ...fields, ...access, ...hub, ...worldwide, plan, projects, teams, capacity, iea, trade],
  related: [
    { label: 'Science and technology: Patents by field', href: '/charts/patents-by-field/' },
    { label: 'Living standards: Internet use by state', href: '/charts/internet-use-women-and-men/' },
  ],
}

export default topic
