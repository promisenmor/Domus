export function ContentError({ message }: { message: string }) {
  return (
    <div className="content-error" role="alert">
      <h2>We couldn&apos;t load this content</h2>
      <p>{message}</p>
    </div>
  );
}
