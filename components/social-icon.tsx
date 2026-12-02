export type SocialKey = "youtube" | "tiktok" | "instagram" | "facebook";

export default function SocialIcon({
  network,
  size = 18,
  className = "",
}: {
  network: SocialKey;
  size?: number;
  className?: string;
}) {
  if (network === "youtube") {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={className}
        fill="currentColor"
      >
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4L15.8 12z" />
      </svg>
    );
  }

  if (network === "facebook") {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={className}
        fill="currentColor"
      >
        <path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.7l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z" />
      </svg>
    );
  }

  if (network === "instagram") {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d="M16.5 3c.4 2.7 2 4.4 4.5 4.7v3.1c-1.7 0-3.2-.5-4.5-1.4v6.1c0 3.7-2.4 6.1-5.8 6.1-3.1 0-5.7-2.2-5.7-5.5 0-3.5 2.8-5.7 6.2-5.5v3.2c-1.8-.3-3 .6-3 2.2 0 1.5 1.1 2.5 2.6 2.5 1.7 0 2.7-1 2.7-2.9V3h3z" />
    </svg>
  );
}
