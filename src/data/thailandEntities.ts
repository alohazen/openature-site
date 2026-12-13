import type { EcosystemEntity, EntityRelationship, SourceLink } from '../types/ecosystem';
import { MEDIA_ASSETS } from './openatureData';

/**
 * Thailand research batch (December 2026).
 *
 * Every record below is a real, publicly documented organisation, place,
 * person or event in Thailand. Each one cites at least one public source that
 * was opened and read on the `lastReviewed` date. Claims are limited to what
 * those sources state; anything a source did not confirm is left out.
 *
 * Images are the site's shared editorial illustrations, so every record sets
 * `imageIsIllustrative: true`. No record uses a stock portrait for a real person.
 */

const CHECKED = '2026-12-13';

const source = (
  title: string,
  publisher: string,
  url: string,
  sourceType: SourceLink['sourceType'],
  note?: string
): SourceLink => ({ title, publisher, url, accessedDate: CHECKED, sourceType, ...(note ? { note } : {}) });

export const THAILAND_ENTITIES: EcosystemEntity[] = [
  // ===================== BUSINESSES =====================
  {
    id: 'biz-qualy',
    slug: 'qualy',
    pillar: 'businesses',
    name: 'Qualy',
    aliases: ['Qualy Design', 'New Arriva Co., Ltd.'],
    entitySubtype: 'Recycled-Plastic Homeware Design Brand',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Bangkok, Thailand',
    topicSlugs: ['materials-and-design', 'circular-economy', 'sustainable-living'],
    summary:
      'Thai design brand making homeware and small objects from recycled and upcycled plastics, including defective PET bottles from a beverage production line.',
    whatTheyDo:
      'Qualy designs kitchen, bath, storage and wall-organisation products. Several current lines use recycled PP, and a partnership with Ichitan Group turns damaged or defective PET bottles into home decor.',
    concretePractices: [
      'Uses recycled PP in products such as the Khanom Thai magnets and Malai Uba key chains',
      'Upcycles defective PET bottles from Ichitan’s production line into home decor (e.g. the Moby bag keeper, made from 28 bottles)',
      'Turns recycled campaign signs into product bodies (Takrut Whistle)',
    ],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    officialUrl: 'https://www.qualydesign.com/',
    participationLabel: 'Visit official website',
    image: MEDIA_ASSETS.inkSpread,
    imageCaption: 'Illustrative material study (not a Qualy product photo).',
    imageIsIllustrative: true,
    sources: [
      source('Qualy Thailand — official site', 'Qualy', 'https://www.qualydesign.com/', 'official_site'),
      source(
        'Bottles back for good: Ichitan x Qualy upcycling',
        'Bangkok Post',
        'https://www.bangkokpost.com/thailand/pr/1752994/bottles-back-for-good-ichitan-x-qualy-to-bring-plastic-waste-back-to-life-by-upcycling',
        'public_research',
        'Names Teerachai Suppameteekulwat as co-founder and design director; brand belongs to New Arriva Co., Ltd.'
      ),
    ],
    claims: [
      {
        statement: 'Product lines use recycled PP and upcycled PET from Ichitan’s defective bottles.',
        claimType: 'factual_attribute',
        evidenceState: 'corroborated',
        sourceTitle: 'Qualy official site; Bangkok Post',
        dateChecked: CHECKED,
      },
    ],
    businessMeta: {
      businessModel: 'Design brand selling retail homeware; co-branded upcycling projects with manufacturers',
      productTypes: ['Recycled-plastic homeware', 'Kitchen & bath accessories', 'Upcycled PET decor'],
      serviceRegions: ['Thailand', 'International retail'],
      b2bRelevance: 'Partner for brands wanting to turn their own production plastic waste into products.',
    },
  },
  {
    id: 'biz-moreloop',
    slug: 'moreloop',
    pillar: 'businesses',
    name: 'Moreloop',
    aliases: ['moreloop'],
    entitySubtype: 'Surplus-Fabric Circular Marketplace',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Bangkok, Thailand',
    topicSlugs: ['circular-economy', 'materials-and-design', 'business-and-governance'],
    summary:
      'Bangkok startup, founded in 2018, that lists deadstock and surplus fabric from Thai garment factories and resells it or makes it into made-to-order products.',
    whatTheyDo:
      'Moreloop collects data on surplus fabric from partner factories, lists it online for designers, SMEs and corporate buyers, and produces made-to-order goods such as uniforms from that fabric.',
    concretePractices: [
      'Catalogued 3,000+ surplus fabric types from 70+ Thai garment factories (as of July 2022)',
      'Upcycled 42,124 kg of surplus fabric by July 2022',
      'Winner of the 2021 SEED Low Carbon Award',
    ],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    officialUrl: 'https://moreloop.ws/',
    participationLabel: 'Visit official website',
    image: MEDIA_ASSETS.botanicalCraft,
    imageCaption: 'Illustrative textile and craft material photography (not a Moreloop photo).',
    imageIsIllustrative: true,
    sources: [
      source(
        'Thai startup puts garment factory offcuts to good use',
        'Mekong Eye',
        'https://mekongeye.com/2022/08/22/thai-startup-puts-garment-factory-offcuts-to-good-use',
        'public_research',
        'Co-founders Thamonwan Virodchaiyan and Amorpol Huvanandana; figures as of July 2022.'
      ),
      source('Moreloop enterprise profile', 'SEED', 'https://seed.uno/enterprise-profiles/moreloop', 'public_research'),
      source('Moreloop case study', 'SWITCH-Asia', 'https://switch-asia.eu/resource/moreloop/', 'public_research'),
    ],
    claims: [
      {
        statement: 'Founded in Bangkok in 2018 to match surplus factory fabric with buyers.',
        claimType: 'factual_attribute',
        evidenceState: 'corroborated',
        sourceTitle: 'Mekong Eye; SEED',
        dateChecked: CHECKED,
      },
      {
        statement: 'About 631,857 kg CO2e avoided by July 2022.',
        claimType: 'self_reported_claim',
        evidenceState: 'source_reported',
        sourceTitle: 'Mekong Eye',
        dateChecked: CHECKED,
      },
    ],
    businessMeta: {
      businessModel: 'B2B surplus-fabric marketplace plus made-to-order production',
      productTypes: ['Deadstock fabric', 'Made-to-order uniforms and goods'],
      serviceRegions: ['Thailand'],
      b2bRelevance: 'Source of low-impact fabric for hotels, corporate uniforms and design studios.',
    },
  },
  {
    id: 'biz-akha-ama',
    slug: 'akha-ama-coffee',
    pillar: 'businesses',
    name: 'Akha Ama Coffee',
    localName: 'อาข่า อ่ามา',
    aliases: ['Akha Ama'],
    entitySubtype: 'Community-Based Coffee Social Enterprise',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Chiang Mai, Thailand',
    topicSlugs: ['food-and-agriculture', 'community-development', 'business-and-governance'],
    summary:
      'Chiang Mai coffee roaster and café that buys coffee directly from Akha and other indigenous highland communities.',
    whatTheyDo:
      'Founded by Lee Ayu Chuepa, who grew up in the Akha village of Maejantai, Akha Ama roasts and sells only coffee from indigenous communities, trades with growers directly, and runs cafés in Chiang Mai.',
    concretePractices: [
      'Buys coffee directly from indigenous highland growers',
      'Some farmers invest in the business with coffee beans rather than cash',
      'Started in 2010 with 2,000 kg of beans',
    ],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    officialUrl: 'https://www.akhaamacoffee.com/',
    participationLabel: 'Visit a Chiang Mai café',
    image: MEDIA_ASSETS.botanicalCraft,
    imageCaption: 'Illustrative botanical craft photography (not an Akha Ama photo).',
    imageIsIllustrative: true,
    sources: [
      source(
        'Empowering indigenous communities through coffee: The Story of Akha Ama',
        'FAO Family Farming Knowledge Platform',
        'https://www.fao.org/family-farming/detail/fr/c/1698021/',
        'public_research'
      ),
      source(
        'Brewing Inclusive Growth with Akha Ama’s Artisanal Coffee',
        'Thailand NOW',
        'https://www.thailandnow.in.th/?p=8076',
        'public_research'
      ),
      source('Akha Ama Coffee', 'Time Out Chiang Mai', 'https://www.timeout.com/chiang-mai/restaurants/akha-ama-coffee', 'public_research'),
    ],
    claims: [
      {
        statement: 'Sells only coffee from indigenous communities and trades with them directly.',
        claimType: 'self_reported_claim',
        evidenceState: 'corroborated',
        sourceTitle: 'FAO; Thailand NOW',
        dateChecked: CHECKED,
      },
    ],
    businessMeta: {
      businessModel: 'Direct-trade roastery, cafés and retail coffee',
      productTypes: ['Roasted Thai highland Arabica', 'Café service'],
      serviceRegions: ['Chiang Mai', 'Thailand'],
      b2bRelevance: 'Traceable Northern Thai coffee with a documented community-ownership model.',
    },
  },
  {
    id: 'biz-folkcharm',
    slug: 'folkcharm',
    pillar: 'businesses',
    name: 'Folkcharm',
    aliases: ['Folkcharm Co., Ltd.', 'Conscious Craftswear'],
    entitySubtype: 'Handwoven Natural-Cotton Craft Brand',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Bangkok & Loei, Thailand',
    topicSlugs: ['materials-and-design', 'community-development', 'circular-economy'],
    summary:
      'Social enterprise making clothing and fabric from rain-fed, hand-spun and hand-woven cotton grown and woven by rural communities in Loei.',
    whatTheyDo:
      'Founded by Passawee T. Kodaka, Folkcharm works with cotton farmers and hand-spinners in Loei and weavers and tailors in Bangkok. It offers home-based part-time work to around 40 women and runs workshops and village trips.',
    concretePractices: [
      'Uses rain-fed, chemical-free cotton (15,000+ kg grown since 2016, per the brand)',
      'Provides home-based work to about 35 weavers in Kokkabok, Loei',
      'Runs hand-weaving and natural-dye workshops and trips to weaving villages',
    ],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    officialUrl: 'https://www.folkcharm.com/',
    participationLabel: 'Book a workshop or studio visit',
    image: MEDIA_ASSETS.botanicalCraft,
    imageCaption: 'Illustrative natural craft photography (not a Folkcharm photo).',
    imageIsIllustrative: true,
    sources: [
      source('Folkcharm — official site', 'Folkcharm Co., Ltd.', 'https://www.folkcharm.com/', 'official_site'),
      source(
        'Crafting Change: Passawee T. Kodaka',
        'UN Women Asia-Pacific',
        'https://asiapacific.unwomen.org/en/stories/feature-story/2023/08/crafting-change-passawee-t-kodaka',
        'public_research'
      ),
    ],
    claims: [
      {
        statement: 'Works with cotton farmers and hand-spinners in Loei and weavers in Bangkok.',
        claimType: 'factual_attribute',
        evidenceState: 'corroborated',
        sourceTitle: 'Folkcharm; UN Women',
        dateChecked: CHECKED,
      },
    ],
    businessMeta: {
      businessModel: 'Direct-to-consumer apparel, fabric sales, workshops and craft tourism',
      productTypes: ['Handwoven cotton clothing', 'Natural-dyed fabric', 'Weaving workshops'],
      serviceRegions: ['Bangkok', 'Loei', 'Online'],
      b2bRelevance: 'Handwoven textiles for hotel interiors, uniforms or gifting with a traceable community supply chain.',
    },
  },
  {
    id: 'biz-jasberry',
    slug: 'jasberry',
    pillar: 'businesses',
    name: 'Jasberry',
    aliases: ['Jasberry Co., Ltd.', 'Siam Organic', 'Jasberry Rice'],
    entitySubtype: 'B Corp Certified Organic Rice Social Enterprise',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Bangkok, Thailand',
    topicSlugs: ['food-and-agriculture', 'community-development', 'business-and-governance'],
    summary:
      'Bangkok social enterprise that partners with smallholder farmers to grow Jasberry, an organic, non-GMO, deep-purple rice variety, to reduce rural poverty.',
    whatTheyDo:
      'Jasberry (also known as Siam Organic) partners with smallholder farmers in Thailand to grow its antioxidant-rich purple rice organically. It has been a certified B Corp since May 2018.',
    concretePractices: [
      'Partners with smallholder farmers to grow organic Jasberry rice',
      'Certified B Corp since May 2018 (B Impact Score 97.7 on latest assessment)',
    ],
    evidenceState: 'independently_verified',
    lastReviewed: CHECKED,
    officialUrl: 'https://www.jasberry.net/',
    participationLabel: 'Visit official website',
    image: MEDIA_ASSETS.waterBanner,
    imageCaption: 'Illustrative Thai landscape (not a Jasberry farm photo).',
    imageIsIllustrative: true,
    sources: [
      source(
        'Jasberry Co. Ltd — B Corp directory',
        'B Lab',
        'https://www.bcorporation.net/en-us/find-a-b-corp/company/jasberry-co-ltd/',
        'public_research',
        'Independent certification: B Corp since May 2018; scores 81.7 (2018), 104 (2022), 97.7 (latest).'
      ),
      source(
        'Sasin alumni company gets B Corp certification',
        'Sasin School of Management',
        'https://www.sasin.edu/content/news/sasin-alumni-company-gets-b-corp-certification',
        'public_research'
      ),
    ],
    claims: [
      {
        statement: 'Certified B Corporation since May 2018.',
        claimType: 'factual_attribute',
        evidenceState: 'independently_verified',
        sourceTitle: 'B Lab directory',
        dateChecked: CHECKED,
      },
    ],
    businessMeta: {
      businessModel: 'Smallholder farming partnerships; rice sales',
      productTypes: ['Organic Jasberry rice', 'Rice-based products'],
      serviceRegions: ['Thailand'],
      b2bRelevance: 'Certified-impact organic rice for hotel restaurants and retailers.',
    },
  },
  {
    id: 'biz-chiangmai-life-architects',
    slug: 'chiangmai-life-architects',
    pillar: 'businesses',
    name: 'Chiangmai Life Architects',
    aliases: ['Chiangmai Life Construction', 'CLA'],
    entitySubtype: 'Bamboo & Earth Architecture Studio',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Chiang Mai, Thailand',
    topicSlugs: ['architecture-and-hospitality', 'materials-and-design', 'climate-and-technology'],
    summary:
      'Chiang Mai architecture and construction practice known for engineered bamboo and earth buildings, including the Panyaden International School campus and its bamboo sports hall.',
    whatTheyDo:
      'Led by architect Markus Roselieb, the studio designs and builds with bamboo and earth as primary structural materials. Published projects include the Bamboo Sports Hall at Panyaden International School (2017) and a bamboo meditation hall and sunset sala (2020).',
    concretePractices: [
      'Builds long-span structures from prefabricated bamboo trusses',
      'Uses earth walls and natural materials for low-carbon buildings',
    ],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    participationLabel: 'See published projects',
    image: MEDIA_ASSETS.cityCourtyard,
    imageCaption: 'Illustrative Southeast Asian courtyard (not a Chiangmai Life project photo).',
    imageIsIllustrative: true,
    sources: [
      source(
        'Arched bamboo trusses left exposed in Chiang Mai sports hall',
        'Dezeen',
        'https://www.dezeen.com/2017/08/21/chiangmai-life-architects-construction-sports-hall-panyaden-international-school-thailand-arching-bamboo-trusses/amp/',
        'public_research'
      ),
      source(
        'Interview with Markus Roselieb of Chiangmai Life Architects',
        'Architecture Lab',
        'https://www.architecturelab.net/interview-with-markus-roselieb-of-chiangmai-life-architects/',
        'public_research'
      ),
      source(
        'Chiangmai Life Architects builds bamboo meditation cathedral & sunset sala',
        'designboom',
        'https://www.designboom.com/architecture/chiangmai-life-bamboo-meditation-cathedral-sunset-sala-thailand-12-14-2020/',
        'public_research'
      ),
    ],
    claims: [
      {
        statement: 'Designed and built the bamboo sports hall at Panyaden International School.',
        claimType: 'factual_attribute',
        evidenceState: 'corroborated',
        sourceTitle: 'Dezeen; Architecture Lab',
        dateChecked: CHECKED,
      },
    ],
    businessMeta: {
      businessModel: 'Architecture design and construction services',
      productTypes: ['Bamboo structures', 'Earth buildings', 'Design-build projects'],
      serviceRegions: ['Chiang Mai', 'Thailand', 'International commissions'],
      b2bRelevance: 'Low-carbon structural alternative for resorts, schools and pavilions.',
    },
  },
  {
    id: 'biz-landprocess',
    slug: 'landprocess',
    pillar: 'businesses',
    name: 'Landprocess',
    aliases: ['LANDPROCESS'],
    entitySubtype: 'Climate-Adaptive Landscape Architecture Firm',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Bangkok, Thailand',
    topicSlugs: ['climate-and-technology', 'nature-and-biodiversity', 'architecture-and-hospitality'],
    summary:
      'Bangkok landscape architecture firm established by Kotchakorn Voraakhom, behind flood-absorbing parks and Asia’s largest urban rooftop farm.',
    whatTheyDo:
      'Landprocess designs nature-based infrastructure for a flood-prone, sinking city: Chulalongkorn Centenary Park (2017), which can hold up to one million gallons of stormwater, and the Thammasat University rooftop farm (2019).',
    concretePractices: [
      'Designs parks that capture and store stormwater on site',
      'Designed the 22,000 m² green roof and 7,000 m² rooftop farm at Thammasat Rangsit',
      'Co-designed Chao Phraya Sky Park (2020)',
    ],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    officialUrl: 'http://www.landprocess.co.th',
    participationLabel: 'Visit official website',
    image: MEDIA_ASSETS.waterBanner,
    imageCaption: 'Illustrative water and earth landscape (not a Landprocess project photo).',
    imageIsIllustrative: true,
    sources: [
      source(
        'Nature-Based Solutions to Increase Urban Adaptability — Thailand',
        'UNFCCC Global Climate Action Awards',
        'https://unfccc.int/ru/node/254256',
        'public_research'
      ),
      source(
        'Thammasat University – Asia’s largest organic rooftop farm',
        'Times Higher Education',
        'https://www.timeshighereducation.com/research/thammasat-university/thammasat-university-asias-largest-organic-rooftop-farm',
        'public_research'
      ),
    ],
    claims: [
      {
        statement: 'Landscape designer of Chulalongkorn Centenary Park and the Thammasat rooftop farm.',
        claimType: 'factual_attribute',
        evidenceState: 'corroborated',
        sourceTitle: 'UNFCCC; Times Higher Education',
        dateChecked: CHECKED,
      },
    ],
    businessMeta: {
      businessModel: 'Landscape architecture and urban-resilience design services',
      productTypes: ['Flood-adaptive parks', 'Green roofs & rooftop farms', 'Public space design'],
      serviceRegions: ['Bangkok', 'Thailand', 'Asia'],
      b2bRelevance: 'Nature-based flood and heat adaptation for campuses, developers and municipalities.',
    },
  },

  // ===================== PEOPLE =====================
  {
    id: 'ppl-kotchakorn-voraakhom',
    slug: 'kotchakorn-voraakhom',
    pillar: 'people',
    name: 'Kotchakorn Voraakhom',
    localName: 'กชกร วรอาคม',
    aliases: ['Kotchakorn Voraakhom'],
    entitySubtype: 'Landscape Architect & Climate Adaptation Designer',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Bangkok, Thailand',
    topicSlugs: ['climate-and-technology', 'nature-and-biodiversity', 'community-development'],
    summary:
      'Thai landscape architect who established Landprocess and Porous City Network and designs public green space that helps Bangkok cope with flooding.',
    whatTheyDo:
      'Her work includes Chulalongkorn Centenary Park, the Thammasat Urban Rooftop Farm and Chao Phraya Sky Park, plus community flood work with Latprao Canal, Hat-Lek Fishery and Bann-Pai neighbourhoods.',
    concretePractices: [
      'Chairs the IFLA Climate Change Working Group',
      'Named to TIME 100 Next (2019) and BBC 100 Women',
      'UN Global Climate Action Award winner (Women for Results)',
    ],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    officialUrl: 'http://www.porouscity.org/',
    participationLabel: 'Porous City Network',
    image: MEDIA_ASSETS.waterBanner,
    imageCaption: 'Illustrative water landscape (not a portrait).',
    imageIsIllustrative: true,
    sources: [
      source('Kotchakorn Voraakhom — faculty/speaker profile', 'Harvard Graduate School of Design', 'https://www.gsd.harvard.edu/?p=2457937', 'public_research'),
      source('Nature-Based Solutions to Increase Urban Adaptability — Thailand', 'UNFCCC', 'https://unfccc.int/ru/node/254256', 'public_research'),
    ],
    claims: [
      {
        statement: 'Established Landprocess and Porous City Network.',
        claimType: 'factual_attribute',
        evidenceState: 'corroborated',
        sourceTitle: 'UNFCCC',
        dateChecked: CHECKED,
      },
    ],
    personMeta: {
      role: 'Founder, Landprocess & Porous City Network',
      expertise: ['Landscape architecture', 'Urban flood resilience', 'Nature-based solutions'],
      affiliation: 'Landprocess; Porous City Network',
    },
  },
  {
    id: 'ppl-lek-chailert',
    slug: 'sangduen-lek-chailert',
    pillar: 'people',
    name: 'Sangduen “Lek” Chailert',
    localName: 'แสงเดือน ชัยเลิศ',
    aliases: ['Lek Chailert'],
    entitySubtype: 'Elephant Welfare Conservationist',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Chiang Mai, Thailand',
    topicSlugs: ['nature-and-biodiversity', 'sustainable-living'],
    summary:
      'Thai conservationist who co-founded Elephant Nature Park (1998) and founded Save Elephant Foundation, which advocates for Asian elephants.',
    whatTheyDo:
      'Runs a sanctuary for rescued elephants in Mae Taeng and works with former riding camps to move them to observation-only models.',
    concretePractices: [
      'TIME “Heroes from Asia” (2005)',
      'Ford Foundation “Hero of the Planet” (2001)',
      'French Legion of Honour (2022)',
    ],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    officialUrl: 'https://www.elephantnaturepark.org/about-us/our-founder/',
    participationLabel: 'Read founder profile',
    image: MEDIA_ASSETS.waterBanner,
    imageCaption: 'Illustrative Northern Thailand landscape (not a portrait).',
    imageIsIllustrative: true,
    sources: [
      source('Sangduen Chailert', 'Wikipedia', 'https://en.wikipedia.org/wiki/Sangduen_Chailert', 'public_research'),
      source('Our founder', 'Elephant Nature Park', 'https://www.elephantnaturepark.org/about-us/our-founder/', 'official_site'),
    ],
    claims: [
      {
        statement: 'Co-founded Elephant Nature Park in 1998 and founded Save Elephant Foundation.',
        claimType: 'factual_attribute',
        evidenceState: 'corroborated',
        sourceTitle: 'Wikipedia; Elephant Nature Park',
        dateChecked: CHECKED,
      },
    ],
    personMeta: {
      role: 'Founder, Save Elephant Foundation',
      expertise: ['Elephant welfare', 'Ethical wildlife tourism', 'Conservation advocacy'],
      affiliation: 'Elephant Nature Park; Save Elephant Foundation',
    },
  },
  {
    id: 'ppl-lee-ayu-chuepa',
    slug: 'lee-ayu-chuepa',
    pillar: 'people',
    name: 'Lee Ayu Chuepa',
    aliases: ['Lee Ayu'],
    entitySubtype: 'Coffee Social Entrepreneur',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Chiang Mai, Thailand',
    topicSlugs: ['food-and-agriculture', 'community-development'],
    summary:
      'Akha social entrepreneur from Maejantai village who started Akha Ama Coffee in 2010 to give highland coffee growers direct access to buyers.',
    whatTheyDo:
      'Leads Akha Ama Coffee, a community-based enterprise that buys directly from indigenous growers and brings family and community members into roles from farming to barista work.',
    concretePractices: ['Direct trade with highland coffee communities', 'Farmer investment in the business through coffee beans'],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    participationLabel: 'See Akha Ama Coffee',
    image: MEDIA_ASSETS.botanicalCraft,
    imageCaption: 'Illustrative craft photography (not a portrait).',
    imageIsIllustrative: true,
    sources: [
      source(
        'From hill tribe to the global stage: Lee Ayu Chuepa’s coffee revolution',
        'The Nation Thailand',
        'https://nationthailand.com/life/art-culture/40041836',
        'public_research'
      ),
      source('Brewing Inclusive Growth with Akha Ama’s Artisanal Coffee', 'Thailand NOW', 'https://www.thailandnow.in.th/?p=8076', 'public_research'),
    ],
    claims: [
      {
        statement: 'Founded Akha Ama Coffee; grew up in Maejantai village.',
        claimType: 'factual_attribute',
        evidenceState: 'corroborated',
        sourceTitle: 'Thailand NOW; The Nation',
        dateChecked: CHECKED,
      },
    ],
    personMeta: {
      role: 'Founder, Akha Ama Coffee',
      expertise: ['Specialty coffee', 'Community enterprise', 'Highland agriculture'],
      affiliation: 'Akha Ama Coffee',
    },
  },

  // ===================== PLACES =====================
  {
    id: 'plc-pun-pun',
    slug: 'pun-pun-organic-farm',
    pillar: 'places',
    name: 'Pun Pun Organic Farm',
    localName: 'พันพรรณ',
    aliases: ['Pun Pun', 'Pun Pun Center for Self-Reliance'],
    entitySubtype: 'Seed-Saving Farm & Sustainable Living Centre',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Mae Taeng, Chiang Mai, Thailand',
    topicSlugs: ['food-and-agriculture', 'education', 'sustainable-living'],
    summary:
      'Small organic and regenerative farm north of Chiang Mai that runs a seed-saving centre and teaches self-reliant living, natural building and organic gardening.',
    whatTheyDo:
      'Pun Pun runs courses in Thai and English on seed saving, earthen building, fermentation and natural health, holds periodic open-house days, and sells farm products at its coffee shop.',
    concretePractices: ['Saves and shares open-pollinated seeds', 'Teaches earthen building', 'Hosts Pun Pun Open House days'],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    officialUrl: 'https://www.punpunthailand.org/',
    participationLabel: 'See upcoming courses',
    image: MEDIA_ASSETS.waterBanner,
    imageCaption: 'Illustrative Northern Thailand landscape (not a Pun Pun photo).',
    imageIsIllustrative: true,
    sources: [
      source('Pun Pun Organic Farm — official site', 'Pun Pun', 'https://www.punpunthailand.org/', 'official_site'),
      source('Pun Pun', 'Global Ecovillage Network', 'https://ecovillage.org/ecovillage/pun-pun/', 'public_research'),
    ],
    claims: [
      {
        statement: 'Located at 80/1 Moo 1, Ban Pao, Mae Taeng, Chiang Mai 50150.',
        claimType: 'factual_attribute',
        evidenceState: 'source_reported',
        sourceTitle: 'Pun Pun official site',
        dateChecked: CHECKED,
      },
    ],
    placeMeta: {
      address: '80/1 Moo 1, Ban Pao, Mae Taeng District, Chiang Mai 50150',
      visitDetails: 'Visit for scheduled courses or Open House days; check the course calendar before travelling.',
      accessibility: 'Rural farm with unpaved paths; private transport needed from Chiang Mai.',
      activities: ['Seed, farm & food course', 'Earthen building workshop', 'Fermentation course', 'Open House'],
    },
  },
  {
    id: 'plc-elephant-nature-park',
    slug: 'elephant-nature-park',
    pillar: 'places',
    name: 'Elephant Nature Park',
    aliases: ['ENP', 'Save Elephant Foundation'],
    entitySubtype: 'Elephant Rescue Sanctuary',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Mae Taeng, Chiang Mai, Thailand',
    topicSlugs: ['nature-and-biodiversity', 'sustainable-living', 'education'],
    summary:
      'Sanctuary for rescued Asian elephants about 60 km from Chiang Mai, founded in 1998 and run with Save Elephant Foundation.',
    whatTheyDo:
      'Visitors pay to observe and help care for rescued elephants on half-day, full-day, overnight and one-week volunteer programmes. Partner camps follow “saddle-off” models where elephants are not ridden.',
    concretePractices: [
      'Half-day visits from THB 2,500; one-week volunteer programme THB 15,000 (Dec 2026 prices)',
      'Works with partner camps that have stopped elephant riding',
    ],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    officialUrl: 'https://www.elephantnaturepark.org/',
    participationLabel: 'Book a visit',
    image: MEDIA_ASSETS.waterBanner,
    imageCaption: 'Illustrative Northern Thailand river landscape (not an ENP photo).',
    imageIsIllustrative: true,
    sources: [
      source('Elephant Nature Park — official site', 'Save Elephant Foundation', 'https://www.elephantnaturepark.org/', 'official_site'),
      source('Elephant Nature Park', 'Wikipedia', 'https://en.wikipedia.org/wiki/Elephant_Nature_Park', 'public_research'),
    ],
    claims: [
      {
        statement: 'Founded in 1998 in Mae Taeng District, Chiang Mai.',
        claimType: 'factual_attribute',
        evidenceState: 'corroborated',
        sourceTitle: 'Wikipedia; ENP',
        dateChecked: CHECKED,
      },
    ],
    placeMeta: {
      address: 'Office: 1 Ratmakka Road, Phra Sing, Chiang Mai 50200',
      visitDetails: 'Book ahead; programmes include hotel pickup from Chiang Mai. Office open 07:00–17:00 daily.',
      accessibility: 'Outdoor terrain; some programmes do not accept children.',
      activities: ['Half-day visit', 'Overnight stay', 'One-week volunteer programme'],
    },
  },
  {
    id: 'plc-bangkok-tree-house',
    slug: 'bangkok-tree-house',
    pillar: 'places',
    name: 'Bangkok Tree House',
    aliases: ['Bangkok Treehouse'],
    entitySubtype: 'Eco-Lodge',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Bang Kachao, Samut Prakan, Thailand',
    topicSlugs: ['architecture-and-hospitality', 'nature-and-biodiversity', 'sustainable-living'],
    summary:
      'Bamboo eco-lodge on Bang Kachao, the green river island across the Chao Phraya from Bangkok, reachable only by bicycle, foot or ferry.',
    whatTheyDo:
      'Offers rooms in bamboo structures with organic linens and cleaning products, wind- and solar-powered outdoor lighting, and uses part of each room fee to pay locals to clear trash from the river.',
    concretePractices: [
      'Bamboo structures and organic linens and cleaning products',
      'Outdoor lighting powered by wind and solar',
      'Funds local river trash clean-up from room fees',
    ],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    officialUrl: 'https://www.bangkoktreehouse.com/',
    participationLabel: 'Book a stay',
    image: MEDIA_ASSETS.cityCourtyard,
    imageCaption: 'Illustrative Southeast Asian courtyard (not a Bangkok Tree House photo).',
    imageIsIllustrative: true,
    sources: [
      source('Bangkok Tree House — official site', 'Bangkok Tree House', 'https://www.bangkoktreehouse.com/', 'official_site'),
      source(
        'An Ecofriendly Tree House in Bangkok',
        'Sierra Magazine',
        'https://sierraclub.org/sierra/2014-6-november-december/escape/ecofriendly-tree-house-bangkok',
        'public_research',
        'Practices described as of 2014; confirm current operations with the lodge.'
      ),
    ],
    claims: [
      {
        statement: 'Located on Bang Kachao; cars cannot reach the property.',
        claimType: 'factual_attribute',
        evidenceState: 'source_reported',
        sourceTitle: 'Bangkok Tree House official site',
        dateChecked: CHECKED,
      },
    ],
    placeMeta: {
      address: '60 Moo 1, Petch Hing Road, Bang Nam Phueng, Phra Pradaeng, Samut Prakan 10130',
      visitDetails: 'Park at Wat Bang Nam Phueng Nok or Wat Bang Na Nok, or arrive by ferry or bicycle.',
      accessibility: 'Raised structures with stairs; no car access to the property.',
      activities: ['Overnight stay', 'Cycling Bang Kachao'],
    },
  },
  {
    id: 'plc-panyaden',
    slug: 'panyaden-international-school',
    pillar: 'places',
    name: 'Panyaden International School',
    aliases: ['Panyaden'],
    entitySubtype: 'Bamboo & Earth Green School Campus',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Hang Dong, Chiang Mai, Thailand',
    topicSlugs: ['education', 'architecture-and-hospitality', 'materials-and-design'],
    summary:
      'International school near Chiang Mai whose campus is built from bamboo and earth and which composts all food waste.',
    whatTheyDo:
      'Teaches early years through secondary on a campus of natural-material buildings, including a bamboo assembly hall and a bamboo sports hall, and replants a bamboo stalk for every one used.',
    concretePractices: ['Plants a replacement for every bamboo stalk used', 'Composts all food waste', 'Reduces single-use plastic'],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    officialUrl: 'https://www.panyaden.ac.th/',
    participationLabel: 'Contact the school about visits',
    image: MEDIA_ASSETS.cityCourtyard,
    imageCaption: 'Illustrative courtyard (not a Panyaden photo).',
    imageIsIllustrative: true,
    sources: [
      source('Our Campus and Facilities', 'Panyaden International School', 'https://www.panyaden.ac.th/campus/', 'official_site'),
      source('Panyaden International School', 'Wikipedia', 'https://en.wikipedia.org/wiki/Panyaden_International_School', 'public_research'),
    ],
    claims: [
      {
        statement: 'Campus buildings use earth and bamboo; all food waste is composted.',
        claimType: 'self_reported_claim',
        evidenceState: 'corroborated',
        sourceTitle: 'Panyaden campus page; Dezeen',
        dateChecked: CHECKED,
      },
    ],
    placeMeta: {
      address: '218, 218/1 Moo 2, Namprae, Hang Dong, Chiang Mai 50230',
      visitDetails: 'Working school; visits by appointment only.',
      accessibility: 'Contact the school for accessibility details.',
      activities: ['School tours by appointment'],
    },
  },
  {
    id: 'plc-thammasat-rooftop-farm',
    slug: 'thammasat-urban-rooftop-farm',
    pillar: 'places',
    name: 'Thammasat Urban Rooftop Farm',
    aliases: ['Thammasat Rangsit rooftop farm', 'TURF'],
    entitySubtype: 'Urban Rooftop Farm & Green Roof',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Thammasat University Rangsit Campus, Pathum Thani, Thailand',
    topicSlugs: ['food-and-agriculture', 'climate-and-technology', 'education'],
    summary:
      'Asia’s largest urban rooftop farm (opened 2019): a 22,000 m² green roof with 7,000 m² of organic farmland on Thammasat University’s Rangsit campus.',
    whatTheyDo:
      'The terraced roof grows organic food for the campus, absorbs rainwater, and works as a public green space and outdoor classroom.',
    concretePractices: ['Organic food production on a stepped green roof', 'Stormwater capture', 'Outdoor classroom'],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    participationLabel: 'Check access with Thammasat University',
    image: MEDIA_ASSETS.waterBanner,
    imageCaption: 'Illustrative landscape (not a photo of the rooftop farm).',
    imageIsIllustrative: true,
    sources: [
      source(
        'Thammasat University – Asia’s largest organic rooftop farm',
        'Times Higher Education',
        'https://www.timeshighereducation.com/research/thammasat-university/thammasat-university-asias-largest-organic-rooftop-farm',
        'public_research'
      ),
      source(
        'This is Asia’s largest urban rooftop farm',
        'World Economic Forum',
        'https://weforum.org/stories/2019/12/with-few-green-spaces-bangkok-plants-asias-biggest-rooftop-farm',
        'public_research'
      ),
    ],
    claims: [
      {
        statement: '22,000 m² green roof including 7,000 m² of urban farming; designed by Landprocess.',
        claimType: 'factual_attribute',
        evidenceState: 'corroborated',
        sourceTitle: 'Times Higher Education; WEF',
        dateChecked: CHECKED,
      },
    ],
    placeMeta: {
      address: 'Thammasat University Rangsit Campus, Khlong Luang, Pathum Thani',
      visitDetails: 'Visitor access and opening hours are not published; check with the university first.',
      accessibility: 'Stepped roof terraces; not confirmed as step-free.',
      activities: ['Rooftop farm', 'Green canteen', 'Outdoor classroom'],
    },
  },
  {
    id: 'plc-chulalongkorn-centenary-park',
    slug: 'chulalongkorn-centenary-park',
    pillar: 'places',
    name: 'Chulalongkorn University Centenary Park',
    localName: 'อุทยาน 100 ปี จุฬาลงกรณ์มหาวิทยาลัย',
    aliases: ['CU Centenary Park'],
    entitySubtype: 'Flood-Adaptive Public Park',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Pathum Wan, Bangkok, Thailand',
    topicSlugs: ['climate-and-technology', 'nature-and-biodiversity', 'sustainable-living'],
    summary:
      'Public park in central Bangkok, opened in 2017, designed to capture stormwater and hold up to one million gallons during heavy rain.',
    whatTheyDo:
      'The park manages stormwater on site, giving the neighbourhood both green space and flood relief. It was Bangkok’s first major piece of green infrastructure for urban flood risk.',
    concretePractices: ['On-site stormwater retention (up to one million gallons)', 'Designed by Landprocess'],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    participationLabel: 'Free public park',
    image: MEDIA_ASSETS.waterBanner,
    imageCaption: 'Illustrative water landscape (not a photo of the park).',
    imageIsIllustrative: true,
    sources: [
      source('Nature-Based Solutions to Increase Urban Adaptability — Thailand', 'UNFCCC', 'https://unfccc.int/ru/node/254256', 'public_research'),
      source('Kotchakorn Voraakhom', 'Harvard Graduate School of Design', 'https://www.gsd.harvard.edu/?p=2457937', 'public_research'),
    ],
    claims: [
      {
        statement: 'Opened in 2017; can hold up to one million gallons of water.',
        claimType: 'factual_attribute',
        evidenceState: 'corroborated',
        sourceTitle: 'UNFCCC; Harvard GSD',
        dateChecked: CHECKED,
      },
    ],
    placeMeta: {
      address: 'Chulalongkorn University, Pathum Wan, Bangkok',
      visitDetails: 'Open public park; opening hours not confirmed.',
      accessibility: 'Accessibility details not confirmed.',
      activities: ['Walking', 'Urban nature', 'Flood-design learning'],
    },
  },
  {
    id: 'plc-jing-jai-market',
    slug: 'jing-jai-market',
    pillar: 'places',
    name: 'Jing Jai Market & Farmers Market',
    localName: 'ตลาดจริงใจ',
    aliases: ['JJ Market Chiang Mai', 'Jing Jai Farmers Market'],
    entitySubtype: 'Organic Farmers Market',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Chiang Mai, Thailand',
    topicSlugs: ['food-and-agriculture', 'circular-economy', 'community-development'],
    summary:
      'Chiang Mai market run by Central Group whose weekend farmers market, opened in 2012, sells only produce from selected and tested organic growers.',
    whatTheyDo:
      'Hosts a weekend organic farmers market and the Rustic Market, bans foam, discourages plastic, sorts waste in seven streams and turns food waste into biogas and compost.',
    concretePractices: [
      'Organic-only fresh produce from screened producers',
      'Foam ban and seven-stream waste sorting',
      'Food waste to biogas and liquid compost',
    ],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    participationLabel: 'Weekend mornings, 06:30–15:00',
    image: MEDIA_ASSETS.botanicalCraft,
    imageCaption: 'Illustrative botanical produce photography (not a Jing Jai photo).',
    imageIsIllustrative: true,
    sources: [
      source(
        'How Jing Jai Market is Paving the Way for Sustainable Development in Chiang Mai',
        'Chiang Mai Citylife',
        'https://www.chiangmaicitylife.com/clg/our-city/how-jing-jai-market-is-paving-the-way-for-sustainable-development-in-chiang-mai/',
        'public_research'
      ),
      source('Chiang Mai’s Organic Markets', 'Chiang Mai Citylife', 'https://www.chiangmaicitylife.com/citylife-articles/organic-markets/', 'public_research'),
    ],
    claims: [
      {
        statement: 'Weekend farmers market sells produce only from organic producers that are selected and tested.',
        claimType: 'self_reported_claim',
        evidenceState: 'source_reported',
        sourceTitle: 'Chiang Mai Citylife',
        dateChecked: CHECKED,
      },
    ],
    placeMeta: {
      address: '45 Asadathorn Road, Pa Tan, Chiang Mai 50300',
      visitDetails: 'Farmers & Rustic Market: Sat–Sun 06:30–15:00. Market: Mon–Fri 08:30–21:00, Sat–Sun 06:30–22:00.',
      accessibility: 'Open-air, mostly flat site.',
      activities: ['Organic farmers market', 'Craft stalls', 'Recycling workshops'],
    },
  },

  // ===================== COMMUNITIES =====================
  {
    id: 'com-sos-thailand',
    slug: 'scholars-of-sustenance-thailand',
    pillar: 'communities',
    name: 'Scholars of Sustenance Thailand',
    aliases: ['SOS Thailand', 'Thailand FoodBank'],
    entitySubtype: 'Food Rescue Non-Profit',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Bangkok & Phuket, Thailand',
    topicSlugs: ['food-and-agriculture', 'circular-economy', 'community-development'],
    summary:
      'Thailand’s first non-profit food rescue organisation, operating in Bangkok since 2016 and Phuket since 2019.',
    whatTheyDo:
      'Collects surplus food from hotels, retailers and farms and delivers it to communities in need. Programmes include Food Rescue, Rescue Kitchen, Farm Rescue, Healthy School Meals and Thailand FoodBank.',
    concretePractices: ['Daily surplus food pickups from food businesses', 'Rescue Kitchen turns surplus into meals', 'Volunteer-run Thailand FoodBank'],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    officialUrl: 'https://www.scholarsofsustenance.org/sos-thailand',
    participationLabel: 'Volunteer with SOS',
    image: MEDIA_ASSETS.heroCommunity,
    imageCaption: 'Illustrative community photography (not an SOS photo).',
    imageIsIllustrative: true,
    sources: [
      source('SOS Thailand', 'Scholars of Sustenance', 'https://www.scholarsofsustenance.org/sos-thailand', 'official_site'),
      source(
        'Waste to plate: Thailand’s Rescue Kitchen fights hunger with surplus food',
        'UN Global Compact',
        'https://unglobalcompact.org/compactjournal/waste-plate-thailands-rescue-kitchen-fights-hunger-surplus-food',
        'public_research'
      ),
    ],
    claims: [
      {
        statement: 'Reports 19M+ kg of surplus food rescued and 78M+ meals delivered.',
        claimType: 'self_reported_claim',
        evidenceState: 'source_reported',
        sourceTitle: 'SOS official site',
        dateChecked: CHECKED,
      },
    ],
    communityMeta: {
      focus: 'Surplus food rescue and hunger relief',
      participationDetails: 'Sign up through the “Volunteer with Us” form; food businesses can register as donors.',
      openToNewcomers: 'Yes',
    },
  },
  {
    id: 'com-trash-hero',
    slug: 'trash-hero',
    pillar: 'communities',
    name: 'Trash Hero',
    aliases: ['Trash Hero World', 'Trash Hero Thailand'],
    entitySubtype: 'Volunteer Clean-Up Movement',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Founded on Koh Lipe; chapters across Thailand',
    topicSlugs: ['circular-economy', 'nature-and-biodiversity', 'community-development'],
    summary:
      'Volunteer movement that began with a beach clean-up in Thailand in December 2013 and grew to more than 100 chapters worldwide.',
    whatTheyDo:
      'Local chapters run free weekly clean-ups open to anyone and pair them with education about plastic waste, under the motto “We Clean. We Educate. We Change.”',
    concretePractices: ['Free weekly community clean-ups', 'Plastic-waste education', 'Remote volunteering and new-chapter support'],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    officialUrl: 'https://trashhero.org/',
    participationLabel: 'Find a local chapter',
    image: MEDIA_ASSETS.waterBanner,
    imageCaption: 'Illustrative coastline (not a Trash Hero photo).',
    imageIsIllustrative: true,
    sources: [
      source(
        'From a weekly cleanup to a global movement: ten years of Trash Hero',
        'Trash Hero World',
        'https://trashhero.org/from-a-single-cleanup-to-a-global-movement-ten-years-of-trash-hero/',
        'official_site'
      ),
      source('Cleaning up the accolades', 'Bangkok Post', 'https://www.bangkokpost.com/life/social-and-lifestyle/599752/cleaning-up-the-accolades', 'public_research'),
    ],
    claims: [
      {
        statement: 'Founded in December 2013 with a beach clean-up in Thailand.',
        claimType: 'factual_attribute',
        evidenceState: 'corroborated',
        sourceTitle: 'Trash Hero; Bangkok Post',
        dateChecked: CHECKED,
      },
    ],
    communityMeta: {
      focus: 'Plastic pollution clean-ups and prevention',
      participationDetails: 'Join a local chapter’s weekly clean-up; no sign-up needed for most events.',
      openToNewcomers: 'Yes, clean-ups are open to everyone',
    },
  },
  {
    id: 'com-seub-foundation',
    slug: 'seub-nakhasathien-foundation',
    pillar: 'communities',
    name: 'Seub Nakhasathien Foundation',
    localName: 'มูลนิธิสืบนาคะเสถียร',
    aliases: ['Seub Foundation'],
    entitySubtype: 'Forest & Wildlife Conservation NGO',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Bangkok; field work in the Western Forest Complex',
    topicSlugs: ['nature-and-biodiversity', 'community-development', 'business-and-governance'],
    summary:
      'Thai conservation NGO named after forest ranger Seub Nakhasathien that has protected the Thung Yai–Huai Kha Khaeng World Heritage forests for over three decades.',
    whatTheyDo:
      'Funds ranger equipment and welfare, built a radio network across the Western Forest Complex, backs wildfire prevention and buffer-zone projects, and works on community forestry and human–wildlife conflict.',
    concretePractices: ['Ranger support in Thung Yai–Huai Kha Khaeng', 'Wildfire prevention in buffer zones', 'Co-management with forest communities'],
    evidenceState: 'independently_verified',
    lastReviewed: CHECKED,
    officialUrl: 'https://www.seub.or.th/',
    participationLabel: 'Visit official website',
    image: MEDIA_ASSETS.waterBanner,
    imageCaption: 'Illustrative forest watershed (not a Seub Foundation photo).',
    imageIsIllustrative: true,
    sources: [
      source('The Thung Yai – Huai Kha Khaeng Project', 'Seub Nakhasathien Foundation', 'https://www.seub.or.th/?p=94993', 'official_site'),
      source('IUCN Member: Seub Nakhasathien Foundation', 'IUCN', 'https://iucn.org/our-union/members/iucn-members/seub-nakhasathien-foundation-0', 'public_research'),
    ],
    claims: [
      {
        statement: 'IUCN member (National NGO) since August 2025.',
        claimType: 'factual_attribute',
        evidenceState: 'independently_verified',
        sourceTitle: 'IUCN member directory',
        dateChecked: CHECKED,
      },
    ],
    communityMeta: {
      focus: 'Protected forests, rangers and wildlife',
      participationDetails: 'Supports donations and public campaigns; check the website for volunteer activities.',
      openToNewcomers: 'Through campaigns and donations',
    },
  },
  {
    id: 'com-doi-tung',
    slug: 'doi-tung-development-project',
    pillar: 'communities',
    name: 'Doi Tung Development Project',
    localName: 'โครงการพัฒนาดอยตุง',
    aliases: ['Mae Fah Luang Foundation', 'DoiTung'],
    entitySubtype: 'Reforestation & Alternative Livelihood Programme',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Mae Chan, Chiang Rai, Thailand',
    topicSlugs: ['community-development', 'nature-and-biodiversity', 'food-and-agriculture'],
    summary:
      'Mae Fah Luang Foundation programme started in 1987 that reforested Doi Tung and moved highland villages from opium to coffee, macadamia, crafts and tourism.',
    whatTheyDo:
      'Runs the DoiTung social-enterprise brand across handicrafts, processed food, cafés, agriculture and tourism, and supports schooling for ethnic-minority children.',
    concretePractices: ['Reforestation of denuded hillsides', 'Coffee and macadamia as legal livelihoods', 'DoiTung brand social enterprises'],
    evidenceState: 'corroborated',
    lastReviewed: CHECKED,
    officialUrl: 'https://www.maefahluang.org/en/doitung-development-project/',
    participationLabel: 'Visit official website',
    image: MEDIA_ASSETS.waterBanner,
    imageCaption: 'Illustrative mountain landscape (not a Doi Tung photo).',
    imageIsIllustrative: true,
    sources: [
      source('Doi Tung Development Project', 'Mae Fah Luang Foundation', 'https://www.maefahluang.org/en/doitung-development-project/', 'official_site'),
      source(
        'Sustainable alternative livelihood development: Doi Tung Development Project',
        'UN SDG Partnerships Platform',
        'https://sdgs.un.org/partnerships/sustainable-alternative-livelihood-development-doi-tung-development-project-thailand',
        'public_research'
      ),
    ],
    claims: [
      {
        statement: 'Started in 1987 in Mae Chan District, Chiang Rai.',
        claimType: 'factual_attribute',
        evidenceState: 'corroborated',
        sourceTitle: 'Mae Fah Luang Foundation; UN SDG platform',
        dateChecked: CHECKED,
      },
    ],
    communityMeta: {
      focus: 'Highland reforestation and alternative livelihoods',
      participationDetails: 'Visit Doi Tung and buy from the DoiTung brand (doitung.com).',
      openToNewcomers: 'Visitors welcome at Doi Tung tourism sites',
    },
  },

  // ===================== EXPERIENCES =====================
  {
    id: 'exp-bangkok-design-week-2027',
    slug: 'bangkok-design-week-2027',
    pillar: 'experiences',
    name: 'Bangkok Design Week 2027',
    aliases: ['BKKDW2027'],
    entitySubtype: 'City-Wide Design Festival',
    regionSlug: 'thailand',
    country: 'Thailand',
    locality: 'Creative districts across Bangkok',
    topicSlugs: ['materials-and-design', 'business-and-governance', 'community-development'],
    summary:
      'Tenth edition of Bangkok’s city-wide design festival, 18–28 February 2027, on the theme “Design to Last: Ever Evolving, Everlasting”.',
    whatTheyDo:
      'Organised by the Creative Economy Agency (CEA) with 60+ public bodies and 2,000+ designers and creative businesses, with exhibitions and events across Bangkok’s creative districts.',
    concretePractices: ['Theme focuses on durable, adaptable design', 'Programme spread across multiple Bangkok neighbourhoods'],
    evidenceState: 'source_reported',
    lastReviewed: CHECKED,
    officialUrl: 'https://www.bangkokdesignweek.com/en/bkkdw2027/about',
    participationLabel: 'See the festival guide',
    image: MEDIA_ASSETS.inkSpread,
    imageCaption: 'Illustrative editorial artwork (not festival photography).',
    imageIsIllustrative: true,
    sources: [
      source('Bangkok Design Week 2027 — About', 'Creative Economy Agency', 'https://www.bangkokdesignweek.com/en/bkkdw2027/about', 'event_program'),
      source('Bangkok Design Week 2027', 'CEA News', 'https://www.cea.or.th/news-updates/Bangkok-Design-Week-2027-en', 'event_program'),
    ],
    claims: [
      {
        statement: 'Runs 18–28 February 2027.',
        claimType: 'factual_attribute',
        evidenceState: 'source_reported',
        sourceTitle: 'Bangkok Design Week official site',
        dateChecked: CHECKED,
      },
    ],
    experienceMeta: {
      organizerName: 'Creative Economy Agency (CEA)',
      dateDisplay: '18–28 February 2027',
      startIso: '2027-02-17T17:00:00.000Z',
      endIso: '2027-02-28T16:59:00.000Z',
      timezone: 'Asia/Bangkok',
      format: 'City-wide festival',
      costDisplay: 'Not confirmed; check each listing',
      costType: 'unconfirmed',
      bookingNote: 'Check the official guide for venues and any event-specific booking.',
    },
  },
];

export const THAILAND_RELATIONSHIPS: EntityRelationship[] = [
  {
    id: 'rel-th-1',
    sourceSlug: 'landprocess',
    sourcePillar: 'businesses',
    type: 'founded_by',
    targetSlug: 'kotchakorn-voraakhom',
    targetPillar: 'people',
    evidenceNote: 'UNFCCC profile states Kotchakorn Voraakhom established Landprocess.',
    documented: true,
  },
  {
    id: 'rel-th-2',
    sourceSlug: 'landprocess',
    sourcePillar: 'businesses',
    type: 'developed',
    targetSlug: 'thammasat-urban-rooftop-farm',
    targetPillar: 'places',
    evidenceNote: 'Times Higher Education credits landscape and green roof design to Landprocess.',
    documented: true,
  },
  {
    id: 'rel-th-3',
    sourceSlug: 'landprocess',
    sourcePillar: 'businesses',
    type: 'developed',
    targetSlug: 'chulalongkorn-centenary-park',
    targetPillar: 'places',
    evidenceNote: 'UNFCCC lists the park among Landprocess / Voraakhom projects.',
    documented: true,
  },
  {
    id: 'rel-th-4',
    sourceSlug: 'elephant-nature-park',
    sourcePillar: 'places',
    type: 'founded_by',
    targetSlug: 'sangduen-lek-chailert',
    targetPillar: 'people',
    evidenceNote: 'Co-founded by Sangduen “Lek” Chailert in 1998.',
    documented: true,
  },
  {
    id: 'rel-th-5',
    sourceSlug: 'akha-ama-coffee',
    sourcePillar: 'businesses',
    type: 'founded_by',
    targetSlug: 'lee-ayu-chuepa',
    targetPillar: 'people',
    evidenceNote: 'Thailand NOW and The Nation profile Lee Ayu Chuepa as founder.',
    documented: true,
  },
  {
    id: 'rel-th-6',
    sourceSlug: 'chiangmai-life-architects',
    sourcePillar: 'businesses',
    type: 'developed',
    targetSlug: 'panyaden-international-school',
    targetPillar: 'places',
    evidenceNote: 'Dezeen documents the Panyaden bamboo sports hall by Chiangmai Life Construction.',
    documented: true,
  },
];
