import * as google from '@googleapis/calendar';
import { GaxiosResponseWithHTTP2 } from 'googleapis-common';
import * as OAuth2 from './OAuth2/index.js';

export class Calendar {
  private calendar: google.calendar_v3.Calendar;

  public constructor(private readonly client: OAuth2.Client) {
    this.calendar = google.calendar({ version: 'v3', auth: client.getAuth() });
  }

  public async listCalendars(
    params: google.calendar_v3.Params$Resource$Calendarlist$List = {}
  ) {
    const calendars: google.calendar_v3.Schema$CalendarListEntry[] = [];
    let page:
      | GaxiosResponseWithHTTP2<google.calendar_v3.Schema$CalendarList>
      | undefined = undefined;
    do {
      page = await this.calendar.calendarList.list(params);
      params.pageToken = page.data.nextPageToken || undefined;
      calendars.push(...(page.data.items || []));
    } while (params.pageToken);
    return calendars;
  }

  public async getCalendar(
    params: google.calendar_v3.Params$Resource$Calendars$Get
  ) {
    return (await this.calendar.calendars.get(params)).data;
  }

  public async listEvents(
    params: google.calendar_v3.Params$Resource$Events$List
  ) {
    const events: google.calendar_v3.Schema$Event[] = [];
    let page:
      | GaxiosResponseWithHTTP2<google.calendar_v3.Schema$Events>
      | undefined = undefined;

    if (params.timeMin) {
      params.timeMin = new Date(params.timeMin).toISOString();
    }
    if (params.timeMax) {
      const timeMax = new Date(params.timeMax);
      timeMax.setDate(timeMax.getDate() + 1);
      params.timeMax = timeMax.toISOString();
    }

    do {
      page = await this.calendar.events.list(params);
      params.pageToken = page.data.nextPageToken || undefined;
      events.push(...(page.data.items || []));
    } while (params.pageToken);
    return events;
  }
}
