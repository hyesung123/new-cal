import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { Readable } from "node:stream";

let client;
function r2Config() {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME) {
    throw new Error("R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME 설정이 필요합니다.");
  }
  return { accountId: R2_ACCOUNT_ID, accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY, bucket: R2_BUCKET_NAME };
}

function getClient(config) {
  if (!client) client = new S3Client({
    region: "auto",
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
    forcePathStyle: true,
    credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
  });
  return client;
}

export function createR2Bucket() {
  const config = r2Config();
  const s3 = getClient(config);
  return {
    async get(key) {
      try {
        const object = await s3.send(new GetObjectCommand({ Bucket: config.bucket, Key: key }));
        const stream = object.Body;
        const result = {
          httpMetadata: { contentType: object.ContentType || "application/octet-stream" },
          async json() { return JSON.parse(await stream.transformToString()); },
        };
        Object.defineProperty(result, "body", { get() { return stream?.transformToWebStream ? stream.transformToWebStream() : Readable.toWeb(stream); } });
        return result;
      } catch (error) {
        if (["NoSuchKey", "NotFound"].includes(error?.name) || (error?.$metadata?.httpStatusCode === 404 && error?.name !== "NoSuchBucket")) return null;
        throw error;
      }
    },
    async put(key, value, options = {}) {
      await s3.send(new PutObjectCommand({ Bucket: config.bucket, Key: key, Body: value, ContentType: options.httpMetadata?.contentType }));
    },
    async delete(key) {
      await s3.send(new DeleteObjectCommand({ Bucket: config.bucket, Key: key }));
    },
  };
}
