import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const IS_PROD = process.env.NODE_ENV === 'production';
const ADMIN_PASSCODE = process.env.OPENATURE_ADMIN_PASSCODE || 'openature-editor';

export interface SubmissionRecord {
  id: string;
  kind: 'organization' | 'event' | 'practice' | 'update';
  name: string;
  city: string;
  country: string;
  category: string;
  description: string;
  sourceUrl: string;
  contactOrJoinUrl: string;
  proposedDate: string;
  timezone: string;
  accessNotes: string;
  submitterName: string;
  submitterEmail: string;
  consentGiven: boolean;
  status: 'in_review' | 'approved' | 'rejected' | 'archived';
  reviewerNotes: string;
  submittedAt: string;
  reviewedAt: string | null;
}

export interface CorrectionRecord {
  id: string;
  entityType: string;
  entitySlug: string;
  entityTitle: string;
  message: string;
  sourceUrl: string;
  reporterEmail: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface ResearchRequestRecord {
  id: string;
  workEmail: string;
  organization: string;
  region: string;
  objective: string;
  desiredOutput: string;
  timeframe: string;
  budgetRange: string;
  consentGiven: boolean;
  status: 'new' | 'scoping' | 'in_progress' | 'delivered' | 'archived';
  createdAt: string;
}

export interface NewsletterRecord {
  id: string;
  email: string;
  interest: 'public_digest' | 'b2b_research' | 'intelligence_waitlist' | 'data_api_waitlist';
  createdAt: string;
}

// Private in-memory moderation store (pre-seeded with 2 transparent editorial review items)
const submissions: SubmissionRecord[] = [
  {
    id: 'sub-seed-001',
    kind: 'event',
    name: 'Son Tra Coastal Cleanup & Plastic Sorting Morning',
    city: 'Da Nang',
    country: 'Vietnam',
    category: 'waste-circular',
    description:
      'Community-organized weekend shoreline cleanup and waste audit along Man Thai beach. Gloves and reusable sacks provided by local coordinators.',
    sourceUrl: 'https://tontoton.com/',
    contactOrJoinUrl: 'https://tontoton.com/',
    proposedDate: '2026-12-12T07:00',
    timezone: 'Asia/Ho_Chi_Minh',
    accessNotes: 'Open to residents and visitors; free; bring reusable water bottle and closed shoes.',
    submitterName: 'Editorial Research Desk',
    submitterEmail: 'editorial@openature.org',
    consentGiven: true,
    status: 'in_review',
    reviewerNotes: 'Pending confirmation of December meeting point with local organizer.',
    submittedAt: '2026-11-22T09:15:00.000Z',
    reviewedAt: null,
  },
  {
    id: 'sub-seed-002',
    kind: 'organization',
    name: 'Hoi An Zero Waste Refill & Repair Collective',
    city: 'Hoi An',
    country: 'Vietnam',
    category: 'waste-circular',
    description:
      'Neighborhood refill pantry and monthly small-appliance repair table operated by local artisans and volunteers.',
    sourceUrl: 'https://openature.org/about',
    contactOrJoinUrl: '',
    proposedDate: '',
    timezone: 'Asia/Ho_Chi_Minh',
    accessNotes: 'Walk-in refill hours; repair workshops announced monthly.',
    submitterName: 'Community Contributor (Demo)',
    submitterEmail: 'contributor-demo@openature.org',
    consentGiven: true,
    status: 'in_review',
    reviewerNotes: 'Needs direct official website verification before publishing.',
    submittedAt: '2026-11-24T14:30:00.000Z',
    reviewedAt: null,
  },
];

const corrections: CorrectionRecord[] = [];
const researchRequests: ResearchRequestRecord[] = [
  {
    id: 'res-seed-001',
    workEmail: 'procurement-sample@northern-hospitality.example',
    organization: 'Chiang Mai Boutique Hospitality Group (Sample Inquiry)',
    region: 'Northern Thailand',
    objective:
      'Shortlist 10–12 source-verified local suppliers for plastic-free guest amenities, organic kitchen produce, and low-waste guest workshops.',
    desiredOutput: 'Structured supplier shortlist (CSV/PDF) with source links & commercial fit notes',
    timeframe: '2–3 weeks',
    budgetRange: '$500–$1,000 (Pilot hypothesis)',
    consentGiven: true,
    status: 'scoping',
    createdAt: '2026-11-28T06:00:00.000Z',
  },
];
const newsletterSignups: NewsletterRecord[] = [];
const activeAdminTokens = new Set<string>();

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function sanitizeText(value: unknown, maxLen = 1000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token || !activeAdminTokens.has(token)) {
    return res.status(401).json({ error: 'Editorial authorization required.' });
  }
  return next();
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'openature', timestamp: new Date().toISOString() });
  });

  // Public submission endpoint — enters private moderation queue only
  app.post('/api/submissions', (req, res) => {
    const body = req.body || {};
    const allowedKinds = [
      'organization',
      'event',
      'practice',
      'update',
      'businesses',
      'people',
      'places',
      'communities',
      'experiences',
      'knowledge',
    ];
    const rawKind = allowedKinds.includes(body.kind) ? body.kind : 'organization';
    const kind = (['organization', 'event', 'practice', 'update'].includes(rawKind)
      ? rawKind
      : 'organization') as SubmissionRecord['kind'];
    const name = sanitizeText(body.name, 160);
    const city = sanitizeText(body.city, 100);
    const country = sanitizeText(body.country, 100);
    const category = sanitizeText(body.category, 80);
    const description = sanitizeText(body.description, 1500);
    const sourceUrl = sanitizeText(body.sourceUrl, 500);
    const contactOrJoinUrl = sanitizeText(body.contactOrJoinUrl, 500);
    const proposedDate = sanitizeText(body.proposedDate, 64);
    const timezone = sanitizeText(body.timezone, 64) || 'Asia/Bangkok';
    const accessNotes = sanitizeText(body.accessNotes, 600);
    const submitterName = sanitizeText(body.submitterName, 120);
    const submitterEmail = sanitizeText(body.submitterEmail, 160);
    const consentGiven = Boolean(body.consentGiven);

    const errors: Record<string, string> = {};
    if (name.length < 3) errors.name = 'Please enter the initiative or organization name (at least 3 characters).';
    if (!city) errors.city = 'Please enter a city or locality.';
    if (!category) errors.category = 'Please select a primary topic or category.';
    if (description.length < 20) errors.description = 'Please describe what happens and why it matters (at least 20 characters).';
    if (!isValidHttpUrl(sourceUrl)) errors.sourceUrl = 'Please provide a valid official source URL starting with https:// or http://.';
    if (contactOrJoinUrl && !isValidHttpUrl(contactOrJoinUrl)) {
      errors.contactOrJoinUrl = 'Registration or contact link must be a valid https:// or http:// URL.';
    }
    if (!submitterEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submitterEmail)) {
      errors.submitterEmail = 'Please provide a valid email address so editors can clarify details if needed.';
    }
    if (!consentGiven) errors.consentGiven = 'Please confirm permission for editors to review your submission.';

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ error: 'Validation failed', fields: errors });
    }

    const record: SubmissionRecord = {
      id: `sub-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`,
      kind,
      name,
      city,
      country: country || 'Southeast Asia',
      category,
      description,
      sourceUrl,
      contactOrJoinUrl,
      proposedDate,
      timezone,
      accessNotes,
      submitterName: submitterName || 'Anonymous contributor',
      submitterEmail,
      consentGiven,
      status: 'in_review',
      reviewerNotes: rawKind !== kind ? `Nominated under pillar: ${rawKind}` : '',
      submittedAt: new Date().toISOString(),
      reviewedAt: null,
    };

    submissions.unshift(record);

    return res.status(201).json({
      id: record.id,
      status: record.status,
      submittedAt: record.submittedAt,
      message: 'Received into the private editorial review queue. Nothing publishes automatically without source verification.',
    });
  });

  // Private B2B Research Inquiry intake — never publicly readable
  app.post('/api/research-requests', (req, res) => {
    const body = req.body || {};
    const workEmail = sanitizeText(body.workEmail, 160);
    const organization = sanitizeText(body.organization, 160);
    const region = sanitizeText(body.region, 120);
    const objective = sanitizeText(body.objective, 2000);
    const desiredOutput = sanitizeText(body.desiredOutput, 200);
    const timeframe = sanitizeText(body.timeframe, 100);
    const budgetRange = sanitizeText(body.budgetRange, 100);
    const consentGiven = Boolean(body.consentGiven);

    const errors: Record<string, string> = {};
    if (!workEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail)) {
      errors.workEmail = 'Enter a valid work email address.';
    }
    if (organization.length < 2) {
      errors.organization = 'Enter your organization or company name.';
    }
    if (!region) {
      errors.region = 'Select or specify your target geography.';
    }
    if (objective.length < 25) {
      errors.objective = 'Describe your sourcing, partnership, or research objective (at least 25 characters).';
    }
    if (!desiredOutput) {
      errors.desiredOutput = 'Select a preferred deliverable format.';
    }
    if (!consentGiven) {
      errors.consentGiven = 'Confirm that Openature may review and respond to this confidential inquiry.';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ error: 'Validation failed', fields: errors });
    }

    const record: ResearchRequestRecord = {
      id: `res-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`,
      workEmail,
      organization,
      region,
      objective,
      desiredOutput,
      timeframe: timeframe || 'Flexible',
      budgetRange: budgetRange || 'To be scoped',
      consentGiven,
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    researchRequests.unshift(record);

    return res.status(201).json({
      id: record.id,
      status: record.status,
      createdAt: record.createdAt,
      message: 'Research inquiry received privately. Our desk reviews scope and source feasibility before quoting.',
    });
  });

  // Public Newsletter & Waitlist signup
  app.post('/api/newsletter', (req, res) => {
    const body = req.body || {};
    const email = sanitizeText(body.email, 160).toLowerCase();
    const validInterests = ['public_digest', 'b2b_research', 'intelligence_waitlist', 'data_api_waitlist'];
    const interest = (validInterests.includes(body.interest)
      ? body.interest
      : 'public_digest') as NewsletterRecord['interest'];

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const existing = newsletterSignups.find((s) => s.email === email && s.interest === interest);
    if (!existing) {
      newsletterSignups.unshift({
        id: `nws-${Date.now().toString(36)}`,
        email,
        interest,
        createdAt: new Date().toISOString(),
      });
    }

    return res.status(201).json({
      ok: true,
      interest,
      message: 'Recorded. We send curated regional research and field updates without spam.',
    });
  });

  // Public correction / report endpoint — private review only
  app.post('/api/corrections', (req, res) => {
    const body = req.body || {};
    const entityType = sanitizeText(body.entityType, 60) || 'businesses';
    const entitySlug = sanitizeText(body.entitySlug, 160);
    const entityTitle = sanitizeText(body.entityTitle, 200);
    const message = sanitizeText(body.message, 1200);
    const sourceUrl = sanitizeText(body.sourceUrl, 500);
    const reporterEmail = sanitizeText(body.reporterEmail, 160);

    if (!entitySlug || message.length < 10) {
      return res.status(400).json({ error: 'Please describe the correction or update (at least 10 characters).' });
    }
    if (sourceUrl && !isValidHttpUrl(sourceUrl)) {
      return res.status(400).json({ error: 'Optional source URL must start with https:// or http://.' });
    }

    const record: CorrectionRecord = {
      id: `cor-${Date.now().toString(36)}`,
      entityType,
      entitySlug,
      entityTitle,
      message,
      sourceUrl,
      reporterEmail,
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    corrections.unshift(record);
    return res.status(201).json({ id: record.id, status: record.status });
  });

  // Admin authentication
  app.post('/api/admin/login', (req, res) => {
    const passcode = sanitizeText(req.body?.passcode, 100);
    if (!passcode || passcode !== ADMIN_PASSCODE) {
      return res.status(401).json({ error: 'Invalid editorial passcode.' });
    }
    const token = crypto.randomBytes(24).toString('hex');
    activeAdminTokens.add(token);
    return res.json({ token, role: 'editor' });
  });

  app.post('/api/admin/logout', requireAdmin, (req, res) => {
    const auth = req.headers.authorization || '';
    const token = auth.slice(7).trim();
    activeAdminTokens.delete(token);
    return res.json({ ok: true });
  });

  // Protected admin review endpoints — inaccessible publicly
  app.get('/api/admin/submissions', requireAdmin, (_req, res) => {
    return res.json({
      submissions,
      corrections,
      researchRequests,
      newsletterSignups,
    });
  });

  app.patch('/api/admin/submissions/:id', requireAdmin, (req, res) => {
    const item = submissions.find((s) => s.id === req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Submission not found.' });
    }
    const nextStatus = req.body?.status;
    if (['in_review', 'approved', 'rejected', 'archived'].includes(nextStatus)) {
      item.status = nextStatus;
      item.reviewedAt = new Date().toISOString();
    }
    if (typeof req.body?.reviewerNotes === 'string') {
      item.reviewerNotes = sanitizeText(req.body.reviewerNotes, 800);
    }
    return res.json({ submission: item });
  });

  app.patch('/api/admin/research-requests/:id', requireAdmin, (req, res) => {
    const item = researchRequests.find((r) => r.id === req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Research request not found.' });
    }
    const nextStatus = req.body?.status;
    if (['new', 'scoping', 'in_progress', 'delivered', 'archived'].includes(nextStatus)) {
      item.status = nextStatus;
    }
    return res.json({ researchRequest: item });
  });

  app.patch('/api/admin/corrections/:id', requireAdmin, (req, res) => {
    const item = corrections.find((c) => c.id === req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Correction not found.' });
    }
    if (req.body?.status === 'resolved' || req.body?.status === 'open') {
      item.status = req.body.status;
    }
    return res.json({ correction: item });
  });

  // Legacy /openature-site path redirect to root
  app.use('/openature-site', (req, res) => {
    const rest = req.originalUrl.replace(/^\/openature-site/, '') || '/';
    res.redirect(301, rest);
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, allowedHosts: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath, { extensions: ['html'] }));
    app.use((req, res) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'Not found' });
      }
      // Pre-rendered 404 page (contains the app, so client-only routes still render).
      const notFoundFile = path.join(distPath, '404.html');
      if (fs.existsSync(notFoundFile)) {
        return res.status(404).sendFile(notFoundFile);
      }
      return res.status(404).send('Build output not found.');
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Openature server running at http://${HOST}:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start Openature server:', err);
  process.exit(1);
});
