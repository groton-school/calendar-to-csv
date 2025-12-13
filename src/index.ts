import cookieParser from 'cookie-parser';
import { stringify } from 'csv-stringify';
import express from 'express';
import expressLayouts from 'express-ejs-layouts';
import session from 'express-session';
import memorystore from 'memorystore';
import path from 'node:path';
import { ClientFactory } from './ClientFactory.js';
import * as Google from './Google/index.js';

const secretManager = new Google.SecretManager();

const oauth2 = new ClientFactory(
  await secretManager.get<Google.OAuth2.Credentials>('GOOGLE_API'),
  [
    'https://www.googleapis.com/auth/calendar.calendarlist.readonly',
    'https://www.googleapis.com/auth/calendar.calendars.readonly',
    'https://www.googleapis.com/auth/calendar.events.readonly'
  ]
);

const app = express();

app.use(cookieParser());

const secret = await secretManager.get<string>('SESSION');
if (secret === undefined) {
  throw new Error('Session secret is undefined.');
}
const MemoryStore = memorystore(session);
app.use(
  session({
    store: new MemoryStore({ checkPeriod: 86400000 /*24 hours*/ }),
    secret
  })
);

app.set('view engine', 'ejs');
app.set('views', path.join(import.meta.dirname, '../views'));
app.use(expressLayouts);
app.set('layout', 'layouts/bootstrap');

app.use(express.static(path.join(import.meta.dirname, '../assets')));

app.get('/oauth2/redirect', (req, res) => {
  oauth2.client(req).handleRedirect(req, res);
});

app.get('/csv', async (req, res) => {
  const client = oauth2.client(req);
  if (await client.isAuthorized()) {
    const calendar = new Google.Calendar(client);
    const { summary } = await calendar.getCalendar(req.query);
    const events = await calendar.listEvents({
      singleEvents: true,
      ...req.query
    });
    res.setHeader(
      'content-disposition',
      `attachment; filename="${summary} ${req.query.timeMin} - ${req.query.timeMax}.csv"`
    );
    res.writeHead(200, { 'content-type': 'text/csv' });
    const stringifier = stringify({ header: true });
    stringifier.pipe(res);
    for (const event of events) {
      stringifier.write(event);
    }
    stringifier.end();
  } else {
    res.cookie('redirect', req.url);
    client.authorize(req, res);
  }
});

app.get('/', async (req, res) => {
  const client = oauth2.client(req);
  if (await client.isAuthorized()) {
    const calendars = await new Google.Calendar(client).listCalendars();
    res.render('pages/configure', {
      env: process.env,
      query: req.query,
      calendars
    });
  } else {
    client.authorize(req, res);
  }
});

app.listen(process.env.PORT, () => {
  console.log(`App listening on port ${process.env.PORT}`);
});
