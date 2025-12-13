import { SecretManagerServiceClient } from '@google-cloud/secret-manager';

export class SecretManager {
  private static readonly ENCODING = 'utf-8';
  private static readonly ACCESSOR = `${SecretManager.name}.accessor`;

  private readonly client = new SecretManagerServiceClient();

  public async get<T = unknown>(name: string, version = 'latest') {
    let value: T | undefined = undefined;
    const [secret] = await this.client.accessSecretVersion({
      name: `projects/${process.env.GOOGLE_CLOUD_PROJECT}/secrets/${name}/versions/${version}`
    });
    if (
      secret.payload?.data &&
      secret.payload !== null &&
      secret.payload.data !== null
    ) {
      value = JSON.parse(
        secret.payload.data.toString(SecretManager.ENCODING)
      ) as T;
    }
    return value;
  }
}
