# playwright-zephyr-junit-reporter

A [Playwright](https://playwright.dev/) reporter that imports JUnit test results into [Zephyr Squad for Jira Cloud](https://zephyrdocs.atlassian.net/wiki/spaces/ZFJCLOUD/pages/1686798372/Test+Automation+API+Documentation) via the Test Automation API.

## Installation

```bash
npm install --save-dev playwright-zephyr-junit-reporter
```

## Usage

Add both the built-in `junit` reporter and this reporter to your `playwright.config.js`. Both must point to the same output file — this reporter reads the file that `junit` writes.

```js
// playwright.config.js
export default {
  reporter: [
    ['junit', { stripANSIControlSequences: true, outputFile: './playwright-report/junit/results.xml' }],
    ['playwright-zephyr-junit-reporter', {
      projectKey: process.env.ZEPHYR_PROJECT_KEY,
      accountId: process.env.ZEPHYR_ACCOUNT_ID,
      accessKey: process.env.ZEPHYR_ACCESS_KEY,
      secretKey: process.env.ZEPHYR_SECRET_KEY,
      jUnitFile: './playwright-report/junit/results.xml',
    }],
  ],
};
```

## Configuration

| Option | Type | Required | Default | Description |
|---|---|---|---|---|
| `projectKey` | `string` | yes | — | Jira project key (e.g. `PROJ`) |
| `accountId` | `string` | yes | — | Jira account ID of the user running the import |
| `accessKey` | `string` | yes | — | Zephyr Squad access key |
| `secretKey` | `string` | yes | — | Zephyr Squad secret key |
| `jUnitFile` | `string` | yes | — | Path to the JUnit XML results file |
| `jobName` | `string` | no | `"Import tests results"` | Display name for the automation job |
| `jobDescription` | `string` | no | `"Import automatic tests results from JUnit file."` | Description for the automation job |
| `cycleName` | `string` | no | `"Playwright tests"` | Test cycle name in Zephyr (current date/time is appended automatically) |
| `versionName` | `string` | no | `"Unscheduled"` | Zephyr version/fix version name |
| `timeOut` | `number` | no | `300000` | Upload job timeout in milliseconds |

### Obtaining credentials

- **`accessKey` / `secretKey`**: Generated in Jira under **Apps → Zephyr Squad → API Keys**.
- **`accountId`**: Your Atlassian account ID, visible in your Jira profile URL or via the Jira REST API.

## License

MIT
