// HTTP client for catalog's internal price endpoint (token auth, timeout, retries, 503 on failure).
import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { INTERNAL_TOKEN_ENV, INTERNAL_TOKEN_HEADER, requireEnv } from '@lc/shared-auth';

export const CATALOG_SERVICE_URL_ENV = 'CATALOG_SERVICE_URL';
export const CATALOG_TIMEOUT_ENV = 'CATALOG_TIMEOUT_MS';

const DEFAULT_TIMEOUT_MS = 3000;
const MAX_ATTEMPTS = 3;
const RETRY_BASE_DELAY_MS = 100;

export interface ProductCodePrice {
  productId: string;
  code: string;
  buyPrice: number;
}

export interface ProductCodeRef {
  productId: string;
  code: string;
}

export class CatalogUnavailableException extends ServiceUnavailableException {
  constructor(message: string) {
    super({ status: 'unavailable', service: 'catalog', message });
  }
}

/**
 * Client for the catalog service. This is the only place the order service
 * reaches another service, so timeouts, retries and failure translation live
 * here instead of leaking into business logic.
 */
@Injectable()
export class CatalogClient {
  private readonly logger = new Logger(CatalogClient.name);
  private readonly baseUrl: string;
  private readonly internalToken: string;
  private readonly timeoutMs: number;

  constructor() {
    this.baseUrl = requireEnv(CATALOG_SERVICE_URL_ENV).replace(/\/+$/, '');
    this.internalToken = requireEnv(INTERNAL_TOKEN_ENV);
    this.timeoutMs = Number(process.env[CATALOG_TIMEOUT_ENV] ?? DEFAULT_TIMEOUT_MS);
  }

  async findBuyPrices(refs: ProductCodeRef[]): Promise<ProductCodePrice[]> {
    if (refs.length === 0) return [];

    const response = await this.postWithRetry(refs);
    return response.items;
  }

  private async postWithRetry(refs: ProductCodeRef[]): Promise<{ items: ProductCodePrice[] }> {
    let lastError: unknown;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      try {
        return await this.post(refs);
      } catch (error) {
        lastError = error;
        this.logger.warn(
          `catalog price lookup failed (attempt ${attempt}/${MAX_ATTEMPTS}): ${describe(error)}`,
        );
        if (attempt < MAX_ATTEMPTS) {
          await delay(RETRY_BASE_DELAY_MS * attempt);
        }
      }
    }

    this.logger.error(`catalog price lookup exhausted retries: ${describe(lastError)}`);
    throw new CatalogUnavailableException('Catalog service is unreachable');
  }

  private async post(refs: ProductCodeRef[]): Promise<{ items: ProductCodePrice[] }> {
    const response = await fetch(`${this.baseUrl}/api/internal/product-codes/prices`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        [INTERNAL_TOKEN_HEADER]: this.internalToken,
      },
      body: JSON.stringify({ items: refs }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!response.ok) {
      throw new Error(`catalog responded with HTTP ${response.status}`);
    }

    return (await response.json()) as { items: ProductCodePrice[] };
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
