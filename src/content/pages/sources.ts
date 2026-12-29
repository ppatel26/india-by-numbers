// Copy for the Sources page: one block per publisher.

import type { TopicSlug } from '../types'
import { count } from './counts'

export interface DataSet {
  name: string
  detail: string
  /** How often the publisher releases it. */
  rhythm: string
  /** Picks this data set's releases out of the publisher's chart sources, for "latest used". */
  match: RegExp
}

export interface Publisher {
  short: string
  /** Logo files in public/logos/, without extension (sources: pipeline/logos/README.md). */
  logos: readonly string[]
  full: string
  topics: readonly TopicSlug[]
  dataSets: readonly DataSet[]
  licence: string
  /** Where and in what form it publishes, one item each. */
  access: readonly string[]
  /** One caveat a reader needs, if any. */
  note?: string
  site: string
}

export interface NotUsed {
  source: string
  why: string
}

export interface SourcesPage {
  breadcrumb: string
  title: string
  hindi: string
  /** For search engines and link previews; not shown on the page. */
  description: string
  checked: string
  summary: { finding: string; licence: string }
  chart: { number: string; title: string; subtitle: string; note: string }
  publishers: {
    eyebrow: string
    heading: string
    /** Under the heading: whose the logos are. */
    logoNote: string
    labels: {
      charts: (n: number) => string
      dataSet: string
      detail: string
      rhythm: string
      latest: string
      notStated: string
      licence: string
      access: string
      site: string
    }
    list: readonly Publisher[]
  }
  notUsed: { eyebrow: string; heading: string; heads: { source: string; why: string }; rows: readonly NotUsed[] }
}

const NOT_STATED = 'Not stated'

const PUBLISHERS: readonly Publisher[] = [
  {
    short: 'MoSPI',
    logos: ['mospi'],
    full: 'National Statistics Office (NSO), Ministry of Statistics and Programme Implementation',
    topics: ['prices', 'economy', 'jobs', 'living-standards', 'agriculture', 'health', 'education', 'elections', 'transport', 'religion-and-culture', 'household-finance'],
    dataSets: [
      { name: 'Consumer Price Index', detail: 'Base 2012=100 to Dec 2025, base 2024=100 from Jan 2026', rhythm: 'Monthly, on the 12th', match: /Consumer Price Index|CPI/ },
      { name: 'National Accounts', detail: 'GDP, GVA and state income', rhythm: 'Quarterly, with annual revisions', match: /National Accounts|GDP|state accounts/ },
      { name: 'Index of Industrial Production', detail: 'Bases 2004-05, 2011-12 and 2022-23', rhythm: 'Monthly, on the 28th', match: /Industrial Production/ },
      { name: 'Periodic Labour Force Survey', detail: 'Monthly and quarterly bulletins, annual report', rhythm: 'Monthly, quarterly and yearly', match: /PLFS/ },
      { name: 'Time Use Survey', detail: 'Reports for 2019 and 2024', rhythm: 'Two rounds so far, 2019 and 2024', match: /Time Use/ },
      { name: 'Women and Men in India', detail: 'Election tables, from ECI data', rhythm: 'Yearly', match: /Women and Men in India/ },
      { name: 'NSS education survey', detail: 'CMS: Education 2025 (round 80)', rhythm: 'One-off survey round', match: /CMS: Education/ },
      { name: 'Comprehensive Annual Modular Survey', detail: 'CAMS 2022-23 (round 79): schooling, household amenities, internet use and account ownership', rhythm: 'One survey round', match: /CAMS/ },
      { name: 'Household Consumption Expenditure Survey', detail: 'HCES 2022-23 and 2023-24, with India values from 1999-00', rhythm: 'Survey rounds. The round before 2022-23 was 2011-12', match: /Household Consumption Expenditure/ },
      { name: 'NSS round 76', detail: 'Persons with disabilities (Report 583), drinking water, sanitation, hygiene and housing condition (Report 584), 2018', rhythm: 'One-off survey round', match: /round 76/ },
      { name: 'National Household Travel Survey', detail: 'NHTS 2025-26 fact sheet and Appendix A and B tables: mode of travel to work and school, overnight trips', rhythm: 'First round, July 2025 to June 2026', match: /Household Travel/ },
      { name: 'NSS round 77', detail: 'Agricultural households, land and livestock (Report 587) and the All India Debt and Investment Survey (Report 588), 2019', rhythm: 'Irregular. Earlier rounds in 2013 and 2003', match: /round 77|77th round/ },
    ],
    licence: NOT_STATED,
    access: ['eSankhyiki API (api.mospi.gov.in)', 'A press note with each release'],
    note: 'The API gave the PLFS monthly figures for March 2026 only from December 2026. The press note gave them first.',
    site: 'https://www.mospi.gov.in',
  },
  {
    short: 'ORGI',
    logos: ['orgi'],
    full: 'Office of the Registrar General and Census Commissioner, India',
    topics: ['population', 'health', 'education', 'religion-and-culture'],
    dataSets: [
      { name: 'Census of India', detail: '2011 tables A-01, A-02, C-01, C-14, C-16, H-01 and the Primary Census Abstract, and 2001 tables C-01 and H-01', rhythm: 'Each census. The 2027 count runs to 28 Feb 2027 in most states.', match: /Census/ },
      { name: 'Sample Registration System', detail: 'Bulletin and Statistical Report 2024, maternal mortality 2022-24, life tables 2020-24, and causes of death 2021-23 and 2022-24', rhythm: 'Yearly', match: /SRS/ },
      { name: 'Civil Registration System', detail: 'Vital Statistics of India based on CRS 2024: registration level and sex ratio of registered births', rhythm: 'Yearly', match: /Civil Registration/ },
    ],
    licence: '"Rights Reserved" on its catalogue pages',
    access: ['Census tables and reports (censusindia.gov.in)', 'SRS bulletins and reports as PDF'],
    note: 'Census 2011 is the latest full count, so every Census figure shows its year.',
    site: 'https://censusindia.gov.in',
  },
  {
    short: 'MoE',
    logos: ['moe'],
    full: 'Ministry of Education',
    topics: ['education'],
    dataSets: [
      { name: 'UDISE+', detail: 'Schools: booklets 2021-22 to 2025-26, existing structure', rhythm: 'Yearly', match: /UDISE/ },
      { name: 'AISHE', detail: 'Higher education: report 2023-24, and enrolment ratios from 2011-12', rhythm: 'Yearly, about two years after the year it covers', match: /AISHE|Higher Education/ },
    ],
    licence: NOT_STATED,
    access: ['UDISE+ booklets (udiseplus.gov.in)', 'AISHE reports (aishe.gov.in)'],
    site: 'https://udiseplus.gov.in',
  },
  {
    short: 'RBI',
    logos: ['rbi'],
    full: 'Reserve Bank of India',
    topics: ['prices', 'economy', 'trade', 'defence', 'household-finance'],
    dataSets: [
      { name: 'Policy repo rate', detail: "Governor's statements", rhythm: 'At each Monetary Policy Committee meeting', match: /Governor/ },
      { name: 'Inflation target', detail: '4%, with a band of 2% to 6%, to 31 Mar 2031', rhythm: 'Every five years', match: /Monetary Policy Framework/ },
      { name: 'Handbook of Statistics on Indian Economy', detail: 'Tables 9, 10, 40, 133 and 236. For trade: Tables 111, 113, 115 and 119 (DGCI&S data), 128, 130, 144 and 241. For defence: Table 89', rhythm: 'Yearly', match: /Handbook/ },
      { name: 'Rupee reference rate', detail: 'US dollar, since 25 Aug 1998. Set by FBIL since 10 Jul 2018', rhythm: 'Each working day', match: /Reference Rate|Current Rates/ },
      { name: 'Payment System Indicators', detail: 'UPI, NEFT, RTGS, IMPS and card payments, ATM withdrawals, cards, QR codes and terminals from June 2020', rhythm: 'Monthly', match: /Payment System Indicators/ },
      { name: 'Bulletin, Table 52(a)', detail: 'Annual changes in household financial assets and liabilities by instrument, 2022-23 to 2025-26', rhythm: 'Monthly bulletin', match: /Bulletin, Table 52\(a\)/ },
    ],
    licence: 'RBI Copyright Policy: material "may be reproduced accurately and without modification, subject to appropriate acknowledgement of the RBI as the source".',
    access: ['Handbook tables in Excel (rbidocs.rbi.org.in) and as web pages (rbi.org.in)', 'Statements, rates, payment tables and Bulletin tables (rbi.org.in)', 'FBIL reference rates (fbil.org.in)'],
    note: 'Handbook table 236 carries CPI series from the Labour Bureau and NSO.',
    site: 'https://www.rbi.org.in',
  },
  {
    short: 'Labour Bureau',
    logos: ['labour-bureau'],
    full: 'Labour Bureau, Ministry of Labour and Employment',
    topics: ['prices'],
    dataSets: [
      { name: 'Consumer Price Index for Industrial Workers', detail: 'All-India index and inflation rates', rhythm: 'Monthly', match: /CPI-IW/ },
    ],
    licence: NOT_STATED,
    access: ['Monthly index letters and annual reports as PDF'],
    site: 'https://labourbureau.gov.in',
  },
  {
    short: 'IMD',
    logos: ['imd'],
    full: 'India Meteorological Department, Ministry of Earth Sciences',
    topics: ['climate'],
    dataSets: [
      { name: 'All-India monsoon rainfall', detail: '1901 to 2026, from IMD Pune', rhythm: 'After each monsoon', match: /India \(June-Sept\) Rainfall/ },
      { name: 'The 2026 monsoon', detail: 'By subdivision and by month', rhythm: 'After each monsoon', match: /Salient Features|Daily Weather Report|Rainfall statistics/ },
      { name: 'Statement on the Climate of India', detail: 'Temperature and extremes, 2025', rhythm: 'Each January', match: /Climate of India/ },
    ],
    licence: NOT_STATED,
    access: ['Press releases and reports (mausam.imd.gov.in)', 'Rainfall tables (imdpune.gov.in)'],
    note: 'IMD gives rainfall by meteorological subdivision, not by state. The 2026 season table is an image.',
    site: 'https://mausam.imd.gov.in',
  },
  {
    short: 'ECI',
    logos: ['eci'],
    full: 'Election Commission of India',
    topics: ['elections'],
    dataSets: [
      { name: 'Statistical reports', detail: 'General election 2024, reports 20 and 33', rhythm: 'After each general election', match: /Statistical Report/ },
      { name: 'Results pages', detail: 'June 2024, February 2025, November 2025 and May 2026', rhythm: 'After each election', match: /Trends and Results/ },
    ],
    licence: NOT_STATED,
    access: ['Results (results.eci.gov.in)', 'Statistical reports as PDF (eci.gov.in)'],
    note: "Six other election charts use ECI data through MoSPI's Women and Men in India 2025, and count under MoSPI.",
    site: 'https://www.eci.gov.in',
  },
  {
    short: 'PIB',
    logos: ['pib'],
    full: 'Press Information Bureau, Government of India',
    topics: ['health', 'elections', 'defence', 'ai-in-india'],
    dataSets: [
      { name: 'IndiaAI Mission and data centres', detail: 'Allocations, project approvals, model support and installed power', rhythm: 'Parliamentary replies', match: /IndiaAI Mission|Installed data centre/ },
      { name: 'State election turnout', detail: 'For ECI', rhythm: 'After each phase of polling', match: /poll|turnout/i },
      { name: 'NFHS-5 anaemia by state', detail: 'A Lok Sabha reply of 17 Dec 2021', rhythm: 'One release', match: /NFHS-5/ },
      { name: 'Ministry of Defence releases', detail: 'Defence exports by year and by public and private sector, and the split of the 2026-27 defence budget', rhythm: 'Exports each April. Budget backgrounder each February', match: /[Dd]efence/ },
    ],
    licence: 'PIB Copyright Policy: material "may be reproduced free of charge and there is no need for any prior approval", reproduced accurately and with the source acknowledged (read from an Internet Archive copy of 10 Nov 2025, because the live page refuses scripts).',
    access: ["Press releases for every ministry (pib.gov.in)", 'Internet Archive copies of releases, because pib.gov.in refuses scripts'],
    site: 'https://www.pib.gov.in',
  },
  {
    short: 'CEA',
    logos: ['cea'],
    full: 'Central Electricity Authority',
    topics: ['climate'],
    dataSets: [
      { name: 'Installed capacity', detail: 'By source: March editions 2014 to 2026, and 30 Nov 2026', rhythm: 'Monthly', match: /Installed Capacity/ },
    ],
    licence: NOT_STATED,
    access: ['Monthly reports in PDF and Excel (cea.nic.in)'],
    note: 'CEA gives no release date for its reports.',
    site: 'https://cea.nic.in',
  },
  {
    short: 'MoHFW and IIPS',
    logos: ['mohfw', 'iips'],
    full: 'Ministry of Health and Family Welfare, with the International Institute for Population Sciences and NHSRC',
    topics: ['health', 'population'],
    dataSets: [
      { name: 'National Family Health Survey (NFHS-6)', detail: 'India and state fact sheets, 2023-24, provisional', rhythm: 'Rounds several years apart', match: /NFHS-6/ },
      { name: 'National Family Health Survey (1992-93)', detail: 'The urban share from Census 1991, as cited by IIPS.', rhythm: 'Historical report', match: /National Family Health Survey 1992-93/ },
      { name: 'National Health Accounts', detail: 'Health spending shares in India and the states', rhythm: 'Annual since 2013-14', match: /National Health Accounts|National Commission on Macroeconomics and Health/ },
    ],
    licence: NOT_STATED,
    access: ['NFHS fact sheets (nfhsiips.in)', 'Reports (mohfw.gov.in)'],
    note: 'The NFHS-6 fact sheets print the NFHS-5 value beside each NFHS-6 value.',
    site: 'https://www.nfhsiips.in',
  },
  {
    short: 'MNRE',
    logos: ['mnre'],
    full: 'Ministry of New and Renewable Energy',
    topics: ['climate'],
    dataSets: [
      { name: 'Renewable capacity by state', detail: 'By location, as on 30 Nov 2026', rhythm: 'Monthly', match: /Renewable Power/ },
    ],
    licence: NOT_STATED,
    access: ['A state-wise table as PDF (mnre.gov.in)'],
    site: 'https://mnre.gov.in',
  },
  {
    short: 'NCP, MoHFW',
    logos: ['mohfw'],
    full: 'National Commission on Population, MoHFW: Technical Group on Population Projections',
    topics: ['population'],
    dataSets: [
      { name: 'Population projections', detail: 'India and the states, 2011 to 2036. Shown as Projection.', rhythm: 'One report. No update announced.', match: /Population Projections/ },
    ],
    licence: NOT_STATED,
    access: ['The Technical Group report (mohfw-dohfw.gov.in)'],
    note: 'The report predates SRS data for 2020 onward.',
    site: 'https://mohfw-dohfw.gov.in',
  },
  {
    short: 'UN Population Division',
    logos: [],
    full: 'United Nations Department of Economic and Social Affairs, Population Division',
    topics: ['population'],
    dataSets: [
      { name: 'World Population Prospects 2024', detail: 'Age and sex estimates for 1951 and annual national rates through 2026.', rhythm: 'Periodic revisions', match: /World Population Prospects 2024/ },
      { name: 'International Migrant Stock 2024', detail: 'People born in India living in other countries, by sex and by country, 1990 to 2024', rhythm: 'Periodic revisions. The one before was 2020', match: /International Migrant Stock/ },
    ],
    licence: 'CC BY 3.0 IGO, stated on every sheet of the International Migrant Stock 2024 files',
    access: ['CSV files for the medium projection variant', 'Excel workbooks for the migrant stock'],
    site: 'https://population.un.org/wpp/',
  },
  {
    short: 'World Bank',
    logos: [],
    full: 'World Bank',
    topics: ['economy', 'jobs', 'population', 'health', 'science-and-technology', 'defence', 'climate', 'ai-in-india', 'household-finance'],
    dataSets: [
      { name: 'Global Findex 2025, India', detail: 'Accounts, digital payments, saving, borrowing and access to emergency funds among people aged 15 and over, 2011 to 2024', rhythm: 'Five survey rounds, roughly three years apart', match: /Global Findex/ },
      { name: 'South Asia Economic Update', detail: 'AI use, barriers, expectations and policies at formal firms', rhythm: 'October 2026', match: /Adopting AI for Growth/ },
      { name: 'South Asia Development Update', detail: 'Occupational exposure to AI in India, figure 2.4C', rhythm: 'October 2025', match: /Jobs, AI, and Trade/ },
      {
        name: 'World Development Indicators',
        detail: 'Comparison charts for India, six other countries and the world: GDP per person at PPP, life expectancy and fertility (from UN WPP 2024), CO2 per person (from EDGAR), women\'s labour force participation (ILO modelled estimates), research spending and researchers (from the UNESCO Institute for Statistics), and armed forces as a share of the labour force (from IISS). One more chart counts scientific and technical journal articles from India (from NSF), which no Indian office counts',
        rhythm: 'Several updates a year. This site uses the update of 11 Nov 2026',
        match: /World Development Indicators/,
      },
    ],
    licence: 'CC BY 4.0 for the nine WDI series we use and the Global Findex country data. Some series from other bodies carry other terms. The South Asia Economic Update uses CC BY 3.0 IGO.',
    access: ['WDI API (api.worldbank.org/v2), no key', 'Global Findex country data as CSV', 'South Asia Economic Update chart workbooks'],
    note: 'Global Findex covers people aged 15 and over. The Indian survey of account ownership by state covers people aged 18 and over.',
    site: 'https://data.worldbank.org',
  },
  {
    short: 'BIS',
    logos: [],
    full: 'Bank for International Settlements',
    topics: ['household-finance'],
    dataSets: [
      { name: 'Total credit statistics, India', detail: 'Debt of households and non-financial companies at quarter end as a share of GDP, from December 2011', rhythm: 'Quarterly', match: /Total credit statistics/ },
    ],
    licence: 'BIS terms require credit to the BIS. Do not present data in a misleading way, imply endorsement or charge extra for the data.',
    access: ['BIS Data Portal, bulk CSV'],
    note: 'Household debt includes debt of non-profit institutions serving households.',
    site: 'https://data.bis.org/topics/TOTAL_CREDIT',
  },
  {
    short: 'SIPRI',
    logos: [],
    full: 'Stockholm International Peace Research Institute',
    topics: ['defence'],
    dataSets: [
      {
        name: 'Military Expenditure Database',
        detail: 'Military spending as a share of GDP: India from 1960, and India, six other countries and the world in 1990 and 2025',
        rhythm: 'Yearly, each April. This site reads it through World Bank WDI, update of 11 Nov 2026',
        match: /Military Expenditure Database/,
      },
      {
        name: 'Arms Transfers Database',
        detail: 'India\'s arms imports and exports in trend-indicator values, from 1960',
        rhythm: 'Yearly, each March. Read through WDI',
        match: /Arms Transfers Database/,
      },
    ],
    licence: 'SIPRI terms and conditions. SIPRI gave permission on 2 Dec 2026 to show its data in charts and tables on this free site. The data is not under CC BY, so we do not offer it for download. You may download the chart images.',
    access: ['Through the World Bank WDI API, which carries the SIPRI series'],
    note: 'Trend-indicator values measure the volume of arms transferred, not their price.',
    site: 'https://www.sipri.org',
  },
  {
    short: 'IMF',
    logos: [],
    full: 'International Monetary Fund',
    topics: ['economy'],
    dataSets: [
      { name: 'International Financial Statistics', detail: 'India, calendar-year average rupees per US dollar, 1950 to 1969', rhythm: 'Historical series', match: /International Financial Statistics/ },
    ],
    licence: NOT_STATED,
    access: ['International Financial Statistics via DBnomics'],
    site: 'https://data.imf.org/en',
  },
  {
    short: 'WHO',
    logos: [],
    full: 'World Health Organization',
    topics: ['health'],
    dataSets: [
      { name: 'Global Health Expenditure Database', detail: 'Out-of-pocket and domestic government shares of current health spending in India', rhythm: 'Annually', match: /Global Health Expenditure Database/ },
    ],
    licence: NOT_STATED,
    access: ['Excel and Global Health Observatory API'],
    site: 'https://apps.who.int/nha/database/',
  },
  {
    short: 'NCRB',
    logos: ['ncrb'],
    full: 'National Crime Records Bureau, Ministry of Home Affairs',
    topics: ['crime-and-justice'],
    dataSets: [
      { name: 'Crime in India', detail: 'Crimes, murder, crimes against women, Scheduled Castes and Scheduled Tribes, police and court disposal, deaths in police custody, trafficking and missing children, 2024, and national rates from 2015', rhythm: 'Yearly', match: /Crime in India/ },
      { name: 'Prison Statistics India', detail: 'Prison capacity, prisoners and undertrials on 31 Dec 2024, deaths in prisons in 2024, and India from 2014', rhythm: 'Yearly', match: /Prison Statistics India/ },
    ],
    licence: 'Not stated. NCRB pages say "All Rights Reserved".',
    access: ['Volumes and tables as PDF (ncrb.gov.in)'],
    note: 'NCRB gives no release date for Crime in India 2024. Its site opens in Hindi, and the English pages list the volumes.',
    site: 'https://www.ncrb.gov.in',
  },
  {
    short: 'DA&FW',
    logos: ['moafw'],
    full: 'Department of Agriculture and Farmers Welfare, Ministry of Agriculture and Farmers Welfare',
    topics: ['agriculture'],
    dataSets: [
      { name: 'Agricultural Statistics at a Glance', detail: 'Area, production and yield of rice, wheat and pulses, and the Agriculture Census holdings it reprints', rhythm: 'Yearly', match: /Agricultural Statistics at a Glance/ },
    ],
    licence: 'Reproduced with the permission of DA&FW of 16 Dec 2026, for the data of Agricultural Statistics at a Glance 2024-25. Its conditions: reproduce the figures accurately, credit DA&FW with the title, edition and a link, never use them in a misleading context, use them only for non-commercial purposes, and apply its later corrections. Charts and downloads are allowed.',
    access: ['Agricultural Statistics at a Glance as PDF (desagri.gov.in)'],
    note: 'The 2024-25 edition gives no release date and no status, advance or final, for its 2024-25 crop values.',
    site: 'https://desagri.gov.in',
  },
  {
    short: 'MoLJ',
    logos: [],
    full: 'Department of Justice, Ministry of Law and Justice',
    topics: ['crime-and-justice'],
    dataSets: [
      { name: 'Answers in Parliament on court pendency', detail: 'Cases pending in the district courts, High Courts and the Supreme Court, from NJDG', rhythm: 'When a question is asked', match: /unstarred question/ },
    ],
    licence: 'Reproduced with the permission of the Department of Justice of 14 Dec 2026. It is the publisher and copyright holder. Its conditions: reproduce the figures accurately, credit it with a direct link and the date of access, and never use them in a derogatory or misleading context.',
    access: ['Answers to Lok Sabha and Rajya Sabha questions as PDF (sansad.in)'],
    note: 'Each answer quotes the National Judicial Data Grid (NJDG) on a stated date. NJDG is a live dashboard.',
    site: 'https://doj.gov.in',
  },
  {
    short: 'MoPR',
    logos: ['mopr'],
    full: 'Ministry of Panchayati Raj',
    topics: ['elections'],
    dataSets: [
      { name: 'Basic Statistics of Panchayati Raj Institutions', detail: 'Elected panchayat representatives and women among them, by state, as on 31 Mar 2025', rhythm: 'Yearly compendium', match: /Panchayati Raj Institutions/ },
    ],
    licence: 'The publication says: "Reproduction is permitted provided an acknowledgement of the source is made."',
    access: ['Reports as PDF (panchayat.gov.in/download-reports)'],
    note: 'States and UTs whose panchayats were dissolved, or that are outside Part IX of the Constitution, have no value.',
    site: 'https://panchayat.gov.in',
  },
  {
    short: 'IP India',
    logos: ['ipindia'],
    full: 'Office of the Controller General of Patents, Designs, Trade Marks and Geographical Indications, Department for Promotion of Industry and Internal Trade',
    topics: ['science-and-technology'],
    dataSets: [
      { name: 'Annual Report', detail: 'Patent applications by residents and non-residents, grants and patents in force, 2005-06 to 2024-25, plus applications by state, by type of applicant and by field of invention', rhythm: 'Yearly, some months after the financial year', match: /Annual Report 20\d\d-\d\d, Office of the Controller General/ },
    ],
    licence: 'Reuse free of charge in any format without asking, if reproduced accurately and credited to "Office of the Controller General of Patents, Designs and Trade Marks, Government of India (ipindia.gov.in)" (ipindia.gov.in Copyright Policy)',
    access: ['Annual reports as PDF (ipindia.gov.in/annual-report)'],
    note: 'The report gives no release date. The 2014-15 report is a scan, so we read its tables from the page images.',
    site: 'https://ipindia.gov.in',
  },
  {
    short: 'MoRTH',
    logos: ['morth'],
    full: 'Transport Research Wing, Ministry of Road Transport and Highways',
    topics: ['transport'],
    dataSets: [
      { name: 'Road Accidents in India', detail: 'Accidents, deaths and injuries by state (2023 and 2024), road users killed, deaths without a helmet or seat belt, and India from 1970', rhythm: 'Yearly', match: /Road Accidents in India/ },
    ],
    licence: NOT_STATED,
    access: ['Reports as PDF (morth.gov.in)'],
    note: 'Counts are police records of accidents, not a survey. MoRTH gives no release date for Road Accidents in India 2024. Its site opens in Hindi.',
    site: 'https://morth.gov.in',
  },
  {
    short: 'SMVDSB',
    logos: [],
    full: 'Shri Mata Vaishno Devi Shrine Board, a statutory board under the Jammu and Kashmir Shri Mata Vaishno Devi Shrine Act, 1988',
    topics: ['religion-and-culture'],
    dataSets: [
      { name: 'Administrative Report', detail: 'Pilgrims to the shrine by calendar year, 1986 to 2023', rhythm: 'Yearly, for the financial year', match: /Administrative Report/ },
    ],
    licence: '"All Rights Reserved" on its website',
    access: ['Administrative reports as PDF (maavaishnodevi.org)'],
    note: 'The report gives no release date. Each report repeats the whole series from 1986.',
    site: 'https://www.maavaishnodevi.org',
  },
  {
    short: 'DES J&K',
    logos: [],
    full: 'Directorate of Economics and Statistics, Government of Jammu and Kashmir',
    topics: ['religion-and-culture'],
    dataSets: [
      { name: 'Digest of Statistics', detail: 'Table 27.03: Amarnath yatris by year, in lakh, from the Tourism Department', rhythm: 'Yearly', match: /Digest of Statistics/ },
    ],
    licence: '"All Rights Reserved" on its website',
    access: ['Publications as PDF (ecostatjk.nic.in)'],
    note: 'The Shri Amarnathji Shrine Board site did not load, so the Amarnath counts come from this digest.',
    site: 'https://ecostatjk.nic.in',
  },
  {
    short: 'HCoI',
    logos: [],
    full: 'Haj Committee of India, a statutory body under the Haj Committee Act, 2002, Ministry of Minority Affairs',
    topics: ['religion-and-culture'],
    dataSets: [
      { name: 'Previous record', detail: 'Haj quota and pilgrims who went through the Haj Committee, 1990 to 2026', rhythm: 'Updated after each Haj', match: /Previous record/ },
    ],
    licence: '"All rights reserved" on its website',
    access: ['Web page (hajcommittee.gov.in/previous-record)'],
    note: 'The page gives no date, so we mark its figures "Snapshot" and give the time we read it.',
    site: 'https://hajcommittee.gov.in',
  },
  {
    short: 'GitHub', full: 'GitHub', logos: [], topics: ['ai-in-india'],
    dataSets: [{ name: 'Innovation Graph', detail: 'Contributors by tag and language, accounts, public repositories and uploads', rhythm: 'Quarterly', match: /Innovation Graph/ }],
    licence: 'CC0 1.0 for the data.', access: ['CSV files on GitHub'], site: 'https://github.com/github/innovationgraph',
    note: 'Repository owners choose the tags. A developer can appear under more than one tag.',
  },
  {
    short: 'Hugging Face', full: 'Hugging Face', logos: [], topics: ['ai-in-india'],
    dataSets: [{ name: 'Hugging Face Hub', detail: 'Public repositories from AI4Bharat and Sarvam AI by creation date', rhythm: 'Continuous', match: /Hub public repositories/ }],
    licence: 'Repository terms vary. We count public listings only.', access: ['Hub API'], site: 'https://huggingface.co/',
    note: 'A repository can contain a variant of an existing model. Deleted and private listings are absent.',
  },
  {
    short: 'Microsoft', full: 'Microsoft AI Economy Institute', logos: [], topics: ['ai-in-india'],
    dataSets: [{ name: 'AI Diffusion Report', detail: 'Estimated generative AI use among working-age people', rhythm: 'Quarterly in 2026', match: /AI Diffusion Report/ }],
    licence: 'MIT licence, copyright 2026 Microsoft.', access: ['CSV files on GitHub'], site: 'https://github.com/microsoft/ai-diffusion-report',
    note: 'Microsoft models use from device activity. It does not survey households.',
  },
  {
    short: 'OpenAlex', full: 'OpenAlex, OurResearch', logos: [], topics: ['ai-in-india'],
    dataSets: [{ name: 'Works', detail: 'Publications worldwide and with an Indian affiliation, all fields and AI', rhythm: 'Continuous', match: /Works (with an Indian affiliation|worldwide)/ }],
    licence: 'CC0 1.0 for the data.', access: ['OpenAlex API'], site: 'https://openalex.org/',
  },
  {
    short: 'Wikimedia', full: 'Wikimedia Foundation', logos: [], topics: ['ai-in-india'],
    dataSets: [{ name: 'Pageview analytics', detail: 'Wikipedia pageviews from India by language edition', rhythm: 'Monthly', match: /Wikipedia pageviews|Wikimedia Traffic/ }],
    licence: 'CC0 1.0 for the analytics data.', access: ['Wikimedia Analytics API'], site: 'https://stats.wikimedia.org/',
    note: 'Wikimedia changed how it detects automated traffic in 2025 and 2026.',
  },
  {
    short: 'FastNus', full: 'FastNus Group Research', logos: [], topics: ['ai-in-india'],
    dataSets: [{ name: 'Indian IT hiring and headcount', detail: 'Revenue and worldwide staff of five Indian IT companies', rhythm: 'Annual totals', match: /Indian IT hiring/ }],
    licence: 'CC BY 4.0. We calculated annual growth from the totals.', access: ['Company and combined CSV files'], site: 'https://fastnusgroup.com/research/indian-it-hiring-headcount/',
  },
  {
    short: 'Anthropic', full: 'Anthropic', logos: [], topics: ['ai-in-india'],
    dataSets: [{ name: 'Anthropic Economic Index', detail: 'Sampled Claude conversations by purpose, topic, interaction and location', rhythm: 'Monthly', match: /Anthropic Economic Index/ }],
    licence: 'CC BY, release-2026-10 v1.0. We selected countries, states and request groups and shortened labels.', access: ['CSV on Hugging Face'], site: 'https://www.anthropic.com/economic-index',
  },
  {
    short: 'UN Comtrade', full: 'United Nations Comtrade Database', logos: [], topics: ['ai-in-india'],
    dataSets: [{ name: 'Equipment trade', detail: 'Indian exports and imports by product', rhythm: 'Annual', match: /Indian imports and exports/ }],
    licence: 'UN Comtrade permits free visualisations. We publish ratios calculated by India by Numbers, not the underlying customs records.', access: ['Public data API'], site: 'https://comtradeplus.un.org/',
  },
  {
    short: 'IEA', full: 'International Energy Agency', logos: [], topics: ['ai-in-india'],
    dataSets: [{ name: 'Energy and AI', detail: 'Electricity used by data centres', rhythm: 'April 2025 report', match: /Energy and AI/ }],
    licence: 'CC BY 4.0 for the country estimates on pages 57 and 58.', access: ['Report (PDF)'], site: 'https://www.iea.org/reports/energy-and-ai',
  },
]

const sources: SourcesPage = {
  breadcrumb: 'About the data / Sources',
  title: 'Sources',
  hindi: 'स्रोत',
  description: `The ${PUBLISHERS.length} publishers behind India by Numbers: what we take from each, how often it releases, and its terms.`,
  checked: 'Page checked 29 Dec 2026',
  summary: {
    finding: `MoSPI supplies data for more charts than any other publisher, followed by ORGI. Some charts combine two publishers, so the bars add up to more than ${count.charts}.`,
    licence:
      'Publisher data stays under each publisher’s terms. The ORGI catalogue says "Rights Reserved".',
  },
  // A horizontal bar chart of charts by publisher. The Sources page counts the bars from the
  // source lines of every chart at build time.
  chart: {
    number: '1.1',
    title: 'Charts that use each publisher',
    subtitle: 'Number of charts by publisher, 29 Dec 2026',
    note: "Note: Derived from each chart's source line. Six election charts use MoSPI tables of ECI data and count under MoSPI. Source: India by Numbers, chart register, 29 Dec 2026. Checked 29 Dec 2026.",
  },
  publishers: {
    eyebrow: 'Publishers, by number of charts',
    heading: 'Who publishes the data we use?',
    logoNote: "Each logo belongs to its publisher and only identifies it. India by Numbers isn't affiliated with any of them.",
    labels: {
      charts: (n) => (n === 1 ? 'chart uses it' : 'charts use it'),
      dataSet: 'Data set',
      detail: 'What we take',
      rhythm: 'How often',
      latest: 'Latest used',
      notStated: 'Date not stated',
      licence: 'Licence',
      access: 'Published as',
      site: 'Website',
    },
    list: PUBLISHERS,
  },
  notUsed: {
    eyebrow: 'Checked and left out',
    heading: 'Which sources did we leave out?',
    heads: { source: 'Source', why: "Why we don't use it" },
    rows: [
      {
        source: 'Open Government Data (data.gov.in)',
        why: "It republishes files from other offices. We take each file from the publisher's own release page.",
      },
      {
        source: 'NITI Aayog, NDAP (ndap.niti.gov.in)',
        why: "It republishes other offices' data. We take each figure from the office that first released it.",
      },
      {
        source: 'NFHS-5 fact sheets (rchiips.org)',
        why: 'The NFHS-6 fact sheets also print most NFHS-5 values, so we take them from there.',
      },
      {
        source: "India's 4th Biennial Update Report (unfccc.int)",
        why: "Not in release 1. A later release will add India's per-person CO2 emissions from this report.",
      },
      {
        source: 'MoSPI, EnviStats India 2025',
        why: 'A scanned PDF with a chart and no table of values.',
      },
      {
        source: 'Department of Justice, compilation of pendency answers (doj.gov.in)',
        why: 'The server refused access (HTTP 403) on 25 Nov 2026. The compilation repeats answers that sansad.in also publishes, so we take each answer from there.',
      },
      {
        source: 'Answers in Parliament with road accident figures for 2025 and 2026 (sansad.in)',
        why: 'The figures come from the e-DAR system and are marked provisional. We wait for a dated MoRTH report.',
      },
      {
        source: 'Research and Development Statistics at a Glance 2025-26 and S&T Indicators Tables 2025-26, DST (nstmis-dst.org)',
        why: "Its website allows reuse only after permission by mail. We asked on 2 Dec 2026. Until they reply, we do not show India's research spending by sector since 1995-96.",
      },
      {
        source: 'Indian Telecom Services Yearly Performance Indicators 2025-26, TRAI (trai.gov.in)',
        why: "Its website allows reuse only after permission by mail. We asked on 2 Dec 2026. Until they reply, we do not show the price of mobile data per GB or the data used per subscriber.",
      },
      {
        source: 'News reports of official figures',
        why: 'Not a release. Example: All India Radio reported 60.54% turnout for Delhi 2025. We found no ECI release for it, so we show "No data".',
      },
    ],
  },
}

export default sources
