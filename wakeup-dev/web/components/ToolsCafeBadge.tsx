export function ToolsCafeBadge() {
  return (
    <a
      href="https://tools.cafe"
      target="_blank"
      rel="noopener"
      className="inline-block"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="https://tools.cafe/b/light.svg"
        alt="Featured on tools.cafe"
        width={256}
        height={80}
      />
    </a>
  );
}
