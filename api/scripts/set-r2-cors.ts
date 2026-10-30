import 'dotenv/config';
import {
  S3Client,
  PutBucketCorsCommand,
  GetBucketCorsCommand,
} from '@aws-sdk/client-s3';

const client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

const bucket = process.env.R2_BUCKET_NAME!;

async function main() {
  let current: string[] = [];
  try {
    const existing = await client.send(new GetBucketCorsCommand({ Bucket: bucket }));
    current = existing.CORSRules?.flatMap((r) => r.AllowedOrigins ?? []) ?? [];
    console.log('Current origins:', current);
  } catch {
    console.log('No CORS rules set yet.');
  }

  const wanted = [
    'http://localhost:3000',
    'https://local-construction.pages.dev',
    'https://*.pages.dev',
  ];
  const origins = [...new Set([...current, ...wanted])];

  await client.send(
    new PutBucketCorsCommand({
      Bucket: bucket,
      CORSConfiguration: {
        CORSRules: [
          {
            AllowedOrigins: origins,
            AllowedMethods: ['GET', 'HEAD', 'PUT', 'POST', 'DELETE'],
            AllowedHeaders: ['*'],
            ExposeHeaders: ['ETag'],
            MaxAgeSeconds: 3600,
          },
        ],
      },
    }),
  );

  const verify = await client.send(new GetBucketCorsCommand({ Bucket: bucket }));
  console.log('Updated origins:', verify.CORSRules?.[0]?.AllowedOrigins);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
