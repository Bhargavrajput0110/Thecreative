import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { S3Client, PutObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';

const ROOT_DIR = process.cwd();
const ASSETS_DIR = path.join(ROOT_DIR, 'r2-assets');

const {
  R2_ACCOUNT_ID,
  R2_ACCESS_KEY_ID,
  R2_SECRET_ACCESS_KEY,
  R2_BUCKET_NAME,
  VITE_R2_PUBLIC_URL,
} = process.env;

const args = new Set(process.argv.slice(2));
const isList = args.has('--list');
const isDryRun = args.has('--dry-run');

const MIME_TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.m4v': 'video/x-m4v',
};

function requireEnv() {
  const missing = [];
  if (!R2_ACCOUNT_ID || R2_ACCOUNT_ID.includes('your_')) missing.push('R2_ACCOUNT_ID');
  if (!R2_ACCESS_KEY_ID || R2_ACCESS_KEY_ID.includes('your_')) missing.push('R2_ACCESS_KEY_ID');
  if (!R2_SECRET_ACCESS_KEY || R2_SECRET_ACCESS_KEY.includes('your_')) missing.push('R2_SECRET_ACCESS_KEY');
  if (!R2_BUCKET_NAME) missing.push('R2_BUCKET_NAME');

  if (missing.length > 0) {
    console.error('\n[R2] Missing required environment variables in .env:');
    for (const key of missing) console.error(`  - ${key}`);
    console.error('\nCopy .env.example to .env and add your Cloudflare R2 credentials first.\n');
    process.exit(1);
  }
}

function createR2Client() {
  return new S3Client({
    region: 'auto',
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
  });
}

function walkFiles(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name.toLowerCase() === 'readme.md') continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, fileList);
    } else {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

async function listObjects(client) {
  const res = await client.send(
    new ListObjectsV2Command({
      Bucket: R2_BUCKET_NAME,
    })
  );
  const contents = res.Contents || [];
  if (contents.length === 0) {
    console.log(`\n[R2] Bucket "${R2_BUCKET_NAME}" is currently empty.\n`);
    return;
  }
  console.log(`\n[R2] Found ${contents.length} object(s) in "${R2_BUCKET_NAME}":\n`);
  for (const item of contents) {
    const kb = ((item.Size || 0) / 1024).toFixed(1);
    const url = VITE_R2_PUBLIC_URL
      ? `${VITE_R2_PUBLIC_URL.replace(/\/$/, '')}/${item.Key}`
      : item.Key;
    console.log(`  - ${item.Key} (${kb} KB) -> ${url}`);
  }
  console.log('');
}

async function uploadAll() {
  const files = walkFiles(ASSETS_DIR);
  if (files.length === 0) {
    console.log(`\n[R2] No media files found inside "${ASSETS_DIR}".`);
    console.log('Drop client logos (.png), photos (.jpg/.webp), and videos (.mp4) into r2-assets/clients/<client-slug>/ and re-run.\n');
    return;
  }

  if (isDryRun) {
    console.log(`\n[R2 DRY RUN] Would upload ${files.length} file(s) to bucket "${R2_BUCKET_NAME || '<bucket>'}":\n`);
    for (const file of files) {
      const key = path.relative(ASSETS_DIR, file).split(path.sep).join('/');
      console.log(`  -> ${key}`);
    }
    console.log('');
    return;
  }

  requireEnv();
  const client = createR2Client();

  console.log(`\n[R2] Uploading ${files.length} file(s) to "${R2_BUCKET_NAME}"...\n`);

  let uploaded = 0;
  for (const file of files) {
    const key = path.relative(ASSETS_DIR, file).split(path.sep).join('/');
    const ext = path.extname(file).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const body = fs.readFileSync(file);

    await client.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key,
        Body: body,
        ContentType: contentType,
        CacheControl: 'public, max-age=31536000, immutable',
      })
    );

    uploaded += 1;
    const publicUrl = VITE_R2_PUBLIC_URL
      ? `${VITE_R2_PUBLIC_URL.replace(/\/$/, '')}/${key}`
      : `r2://${R2_BUCKET_NAME}/${key}`;
    console.log(`  [${uploaded}/${files.length}] Uploaded ${key} -> ${publicUrl}`);
  }

  console.log(`\n[R2] Done! Uploaded ${uploaded} asset(s).\n`);
}

async function main() {
  if (isList) {
    requireEnv();
    await listObjects(createR2Client());
  } else {
    await uploadAll();
  }
}

main().catch((err) => {
  console.error('\n[R2] Error:', err.message || err);
  process.exit(1);
});

