import type { ResearchReference } from '../types';
export const research: ResearchReference[] = [
  {
    title: 'American Express website',
    url: 'https://www.americanexpress.com/en-us/',
    verification: 'verified',
    accessedAt: '2026-12-03',
    supportedClaims: ['Website links DLS 7.22.0 stylesheet containing #006fcf and #00175a.'],
    notes: 'HTML and linked CSS inspected using HTTP retrieval, not live-browser verification. Not a certified brand-standard palette.',
  },
  {
    title: 'What sets American Express apart in the age of agentic commerce',
    url: 'https://www.americanexpress.com/en-us/newsroom/technology-innovation/what-sets-american-express-apart-in-the-age-of-agentic-commerce/?intlink=mer-bcfm-understandtrustwhenagentacts-ai-assisted-transactions&utm_source=openai',
    verification: 'verified',
    accessedAt: '2026-12-03',
    supportedClaims: ['URL returned HTTP 200 and matching HTML title.'],
    notes: 'Availability and title only verified; no substantive claims or production status inferred.',
  },
  ...([
    ['0001104659-26-034163', 'https://d18rn0p25nwr6d.cloudfront.net/CIK-0000004962/8de675ad-e6b9-4422-a9fd-e683a3261216.pdf?utm_source=openai#page=8'],
    ['American Express Company Annual Report 2025', 'https://materials.proxyvote.com/Approved/025816/20260306/AR_627769/images/American_Express-AR2025.pdf?utm_source=openai#page=23'],
    ['2026 Chairman’s Letter to Shareholders', 'https://www.americanexpress.com/en-us/newsroom/company-financial-news/2026-chairman-s-letter-to-shareholders/?utm_source=openai'],
    ['American Express Company Annual Report 2025 (supplied CloudFront title)', 'https://d18rn0p25nwr6d.cloudfront.net/CIK-0000004962/7869a9db-0610-4cac-8d70-30f0e82ee5f6.pdf?utm_source=openai#page=20'],
    ['www.sec.gov (supplied title)', 'https://www.sec.gov/Archives/edgar/data/4962/000000496226000405/q326exhibit991.htm?utm_source=openai'],
    ['American Express is built for this moment — supplied shareholder-letter PDF', 'https://www.americanexpress.com/content/dam/amex/en-us/newsroom/pdfs/AXP-2026-Chairmans-Letter-to-Shareholders.pdf?utm_source=openai#page=7'],
    ['Marketing — supplied shareholder-letter excerpt', 'https://www.americanexpress.com/content/dam/amex/en-us/newsroom/pdfs/AXP-2026-Chairmans-Letter-to-Shareholders.pdf?utm_source=openai#page=10'],
    ['American Express Debuts Agentic Commerce Experiences (ACE)™ Developer Kit and Announces Industry-First Protection for Registered Agent Purchases', 'https://www.americanexpress.com/en-us/newsroom/technology-innovation/american-express-debuts-agentic-commerce-experiences-ace-devel/?trk=public_profile__reactions-text&utm_source=openai'],
    ['Agentic commerce — supplied shareholder-letter excerpt', 'https://www.americanexpress.com/content/dam/amex/en-us/newsroom/pdfs/AXP-2026-Chairmans-Letter-to-Shareholders.pdf?utm_source=openai#page=8'],
    ['How Amex Ventures is Supporting Generative AI Innovation', 'https://www.americanexpress.com/en-us/business/american-express-ventures/articles/how-american-express-ventures-is-supporting-generative-ai-innova/index.html?utm_source=openai'],
    ['American Express (AXP) Q3 2026 Earnings Call Transcript & Audio — third-party source', 'https://stockanalysis.com/stocks/axp/transcripts/655622-q3-2026/?utm_source=openai'],
  ] satisfies [string, string][]).map(([title, url]): ResearchReference => ({
    title, url, verification: 'supplied-unverified', notes: 'Supplied title retained; content, dates, and claims not independently verified.',
  })),
];
