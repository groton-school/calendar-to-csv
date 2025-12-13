# Planner LTI

Export Google Calendar events as a CSV file

## Prerequisites

This project runs in Google Cloud Run and assumes:

- An active [Google Cloud](https://cloud.google.com/) developer account with billing enabled.
- The [`gcloud`](https://docs.cloud.google.com/sdk/docs/install-sdk) CLI tool is installed.
- [Node.js](https://nodejs.org/en/download) is installed.
- [`pnpm`](https://pnpm.io/installation) is installed (could be replaced with the default `npm`).

## Deploy Wizard

To deploy the project, run the following, substituting your desired local development `/path/to/project`. The `deploy` wizard will interactively guide you through deployment to Google Cloud Run.

```sh
git clone git@github.com:groton-school/calendar-to-csv.git /path/to/project
cd /path/to/project
pnpm install
pnpm run deploy
```
