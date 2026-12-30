import { useEffect, useState } from 'react';

const roles = ['IoT Developer', 'PCB Designer', '3D Modeler', 'Web Developer', 'Android App Maker'];

export default function TypingRoles() {
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const role = roles[index];

  useEffect(() => {
    if (reduced) return;
    const full = !deleting && length === role.length;
    const timer = setTimeout(() => {
      if (full) setDeleting(true);
      else if (deleting && length === 0) {
        setDeleting(false);
        setIndex((i) => (i + 1) % roles.length);
      } else setLength((n) => n + (deleting ? -1 : 1));
    }, full ? 1600 : deleting ? 40 : 80);
    return () => clearTimeout(timer);
  }, [reduced, length, deleting, role]);

  return (
    <p className="font-mono text-lg md:text-2xl font-bold text-brutal-pink mb-6 min-h-[2rem]">
      &gt; {reduced ? roles.join(', ') : role.slice(0, length)}
      {!reduced && <span className="animate-cursor-blink">_</span>}
    </p>
  );
}
