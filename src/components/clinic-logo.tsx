export function ClinicLogo({ className = "size-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4 5H28V13C26.3431 13 25 14.3431 25 16C25 17.6569 26.3431 19 28 19V27H4V19C5.65685 19 7 17.6569 7 16C7 14.3431 5.65685 13 4 13V5Z"
        fill="#0B5394"
        stroke="#FFFFFF"
        strokeWidth="2"
      />
      <path d="M14.5 10H17.5V22H14.5V10Z" fill="#FFFFFF" />
      <path d="M10 14.5H22V17.5H10V14.5Z" fill="#FFFFFF" />
    </svg>
  );
}
