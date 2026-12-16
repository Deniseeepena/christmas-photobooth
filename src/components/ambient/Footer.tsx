export default function Footer({ className = "" }: { className?: string }) {
  return (
    <footer className={`relative z-10 py-5 text-center font-pixel text-base tracking-wider text-cream/60 ${className}`}>
      <p>Made with Christmas magic ✨</p>
      <p className="mt-0.5 text-sm text-cream/35">your photos never leave your device</p>
    </footer>
  );
}
