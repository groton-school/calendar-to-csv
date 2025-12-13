import { auth } from '@googleapis/calendar';
import { Request, Response } from 'express';
import { Credentials } from 'google-auth-library';
import type { OAuth2Client } from 'googleapis-common';
import EventEmitter from 'node:events';
import { Credentials as AppCredentials } from './Credentials.js';

type Options = {
  credentials: AppCredentials;
  scope?: string[];
  tokens?: Credentials;
};

export type Tokens = Credentials;

export class Client extends EventEmitter {
  public static readonly TOKENS_EVENT = 'tokens';

  private client: OAuth2Client;
  private scope: string[];

  public constructor({
    credentials: {
      web: { client_id, client_secret, redirect_uris }
    },
    scope,
    tokens
  }: Options) {
    super();
    this.scope = scope || [];
    this.client = new auth.OAuth2(
      client_id,
      client_secret,
      // TODO choose redirect_uri that most closely matches current request URL
      redirect_uris[0]
    );
    this.client.on(Client.TOKENS_EVENT, this.tokenHandler.bind(this));
    if (tokens) {
      this.client.setCredentials(tokens);
    }
  }

  public getAuth() {
    return this.client;
  }

  public async isAuthorized() {
    try {
      return !!(await this.client.getAccessToken()).token;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (_) {
      return false;
    }
  }

  private tokenHandler(tokens: Credentials) {
    this.emit(Client.TOKENS_EVENT, tokens);
  }

  public authorize(_: Request, res: Response) {
    res.redirect(this.client.generateAuthUrl({ scope: this.scope }));
  }

  public async handleRedirect(req: Request, res: Response) {
    const { code } = req.query;
    if (typeof code !== 'string') {
      throw new Error('Unusable or missing authorization code.');
    }
    const { tokens } = await this.client.getToken(code);
    this.client.setCredentials(tokens);

    const { redirect = '/' } = req.cookies;
    res.clearCookie('redirect');
    res.redirect(redirect);
  }
}
