import type { FullResult, Reporter } from '@playwright/test/reporter';
import { request } from '@playwright/test';
import { readFileSync } from 'fs';

// See https://zephyrdocs.atlassian.net/wiki/spaces/ZFJCLOUD/pages/1686798372/Test+Automation+API+Documentation
const ZEPHYR_BASE_URL = 'https://prod-vortexapi.zephyr4jiracloud.com/';

/**
 * Options for {@link ZephyrJUnitImportReporter}.
 */
export interface ZephyrJUnitImportReporterOptions {
  /** Jira project key (e.g. `"PROJ"`). */
  projectKey: string;
  /** Jira account ID of the user running the import. */
  accountId: string;
  /** Zephyr Squad access key. */
  accessKey: string;
  /** Zephyr Squad secret key. */
  secretKey: string;
  /** Path to the JUnit XML results file. */
  jUnitFile: string;
  /** Upload job timeout in ms. Defaults to 5 minutes. */
  timeOut?: number;
  /** Display name for the automation job. */
  jobName?: string;
  /** Description for the automation job. */
  jobDescription?: string;
  /** Test cycle name in Zephyr. Defaults to `"Playwright tests"`. */
  cycleName?: string;
  /** Zephyr version/fix version name. Defaults to `"Unscheduled"`. */
  versionName?: string;
}

class ZephyrJUnitImportReporter implements Reporter {
  private projectKey: string;
  private accountId: string;
  private accessKey: string;
  private secretKey: string;
  private jUnitFile: string;
  private timeOut: number;
  private jobName: string;
  private jobDescription: string;
  private cycleName: string;
  private versionName: string;

  constructor(options: ZephyrJUnitImportReporterOptions) {
    this.projectKey = options.projectKey;
    this.accountId = options.accountId;
    this.accessKey = options.accessKey;
    this.secretKey = options.secretKey;
    this.jUnitFile = options.jUnitFile;
    this.timeOut = options.timeOut || 5 * 60_000;
    this.jobName = options.jobName || 'Import tests results';
    this.jobDescription = options.jobDescription || 'Import automatic tests results from JUnit file.';
    this.cycleName = options.cycleName || 'Playwright tests';
    this.versionName = options.versionName || 'Unscheduled';
  }

  async onEnd(_result: FullResult) {
    let jUnitBuffer: Buffer;
    try {
      jUnitBuffer = readFileSync(this.jUnitFile);
    } catch {
      throw new Error(`JUnit file not found: ${this.jUnitFile}`);
    }

    const client = await request.newContext({ baseURL: ZEPHYR_BASE_URL });
    try {
      let response;

      response = await client.post('api/v1/jwt/generate', {
        data: {
          accessKey: this.accessKey,
          secretKey: this.secretKey,
          accountId: this.accountId,
        },
      });
      if (!response.ok()) {
        throw new Error(`Failed to generate JWT: ${await response.text()}`);
      }
      const jwt = await response.text();

      console.log('Create and execute an upload job for Zephyr test automation.');
      response = await client.post('api/v1/automation/job/saveAndExecute', {
        headers: {
          accessKey: this.accessKey,
          jwt: jwt,
        },
        multipart: {
          projectKey: this.projectKey,
          jobName: this.jobName,
          jobDescription: this.jobDescription,
          automationFramework: 'JUNIT',
          createNewCycle: true,
          cycleName: this.cycleName,
          appendDateTimeInCycleName: true,
          versionName: this.versionName,
          file: {
            name: 'results.xml',
            mimeType: 'text/xml',
            buffer: jUnitBuffer,
          },
          assigneeUser: this.accountId,
          mandatoryFields: JSON.stringify({
            reporter: {
              id: this.accountId,
            },
          }),
        },
        timeout: this.timeOut,
      });
      if (!response.ok()) {
        throw new Error(`Failed to create upload test automation: ${await response.text()}`);
      }

      console.log('Response: ' + (await response.json()).message);
    } finally {
      await client.dispose();
    }
  }
}

export default ZephyrJUnitImportReporter;
