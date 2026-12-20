// Logo: three rising bars, the last one highlighted
export default function Brand() {
  return (
    <span className="brand">
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="13" width="5" height="8" rx="1.5" fill="currentColor" opacity="0.55" />
        <rect x="10" y="8" width="5" height="13" rx="1.5" fill="currentColor" opacity="0.8" />
        <rect x="17" y="3" width="5" height="18" rx="1.5" fill="#f0a73a" />
      </svg>
      DevTrack
    </span>
  );
}
