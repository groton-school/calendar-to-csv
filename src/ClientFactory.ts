import { Request } from 'express';
import * as Google from './Google/index.js';

declare module 'express-session' {
  interface Session {
    tokens?: Google.OAuth2.Tokens;
  }
}

export class ClientFactory {
  private credentials: Google.OAuth2.Credentials;
  private scope: string[];

  public constructor(
    credentials?: Google.OAuth2.Credentials,
    scope?: string[]
  ) {
    if (!credentials) {
      throw new Error('Credentials are required to create a ClientFactory.');
    }
    if (!scope || scope.length < 1) {
      throw new Error(
        'At least one scope is required to create a ClientFactory.'
      );
    }
    this.credentials = credentials;
    this.scope = scope;
  }

  public client(req: Request) {
    const client = new Google.OAuth2.Client({
      credentials: this.credentials,
      scope: this.scope,
      tokens: req.session.tokens
    });
    client.addListener(Google.OAuth2.Client.TOKENS_EVENT, (tokens) => {
      req.session.tokens = tokens;
    });

    return client;
  }
}
