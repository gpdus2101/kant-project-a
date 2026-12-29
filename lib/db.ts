// 서버에서 재사용 할수 있는 객체를 만든다. pool설정
import "server-only";
import { Pool, type PoolClient } from "pg";
import { readFileSync } from "node:fs";

const connectionString = process.env.DATABASE_URL;

// DB 인증서: 배포 환경은 환경 변수의 인증서 내용, 로컬은 certs 폴더의 파일을 사용
function getCaCert() {
  const cert = process.env.DATABASE_CA_CERT;
  if (cert) return cert.replace(/\\n/g, "\n"); // 줄바꿈이 \n 글자로 저장된 경우 복원

  const caPath = process.env.DATABASE_CA_PATH;
  if (!caPath)
    throw new Error(
      "DATABASE_CA_CERT 또는 DATABASE_CA_PATH 환경변수가 필요합니다.",
    );
  return readFileSync(caPath, "utf-8");
}

//  Pool은 DB 연결을 재사용 할수 있는 객체
export const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: true, ca: getCaCert() },
  max: 5,
  connectionTimeoutMillis: 10000,
});

pool.on("error", (error) => console.error("DB pool 오류", error.message));

// 여러 쿼리를 한 트랜잭션으로 실행 (중간에 오류가 나면 전부 취소)
export async function withTransaction<T>(run: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await run(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    // 연결이 끊긴 경우 ROLLBACK도 실패할 수 있어 원래 오류를 유지한다
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
