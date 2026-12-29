export function PaginationLinks({ prev, next }: { prev?: string; next?: string }) {
  return (
    <>
      {prev ? <link rel="prev" href={prev} /> : null}
      {next ? <link rel="next" href={next} /> : null}
    </>
  );
}
