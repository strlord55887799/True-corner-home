import { sql } from "./db";

export async function allowRequest(key: string, limit: number, windowMs: number): Promise<boolean> {
  const rows = await sql<{ count: number }>(
    `insert into rate_limits (key, count, reset_at)
     values ($1, 1, now() + ($2::int * interval '1 millisecond'))
     on conflict (key) do update set
       count = case
         when rate_limits.reset_at <= now() then 1
         else rate_limits.count + 1
       end,
       reset_at = case
         when rate_limits.reset_at <= now() then now() + ($2::int * interval '1 millisecond')
         else rate_limits.reset_at
       end
     returning count`,
    [key, windowMs],
  );
  return (rows[0]?.count ?? limit + 1) <= limit;
}
