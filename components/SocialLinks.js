import { FaGithub, FaLinkedin, FaXTwitter } from 'react-icons/fa6';
import { Mail } from 'lucide-react';
import { SITE } from '../lib/site';

const LINKS = [
  { label: 'GitHub', href: SITE.github, Icon: FaGithub },
  { label: 'LinkedIn', href: SITE.linkedin, Icon: FaLinkedin },
  { label: 'X (Twitter)', href: SITE.x, Icon: FaXTwitter },
  { label: 'Email', href: `mailto:${SITE.email}`, Icon: Mail },
];

export default function SocialLinks({ className = '' }) {
  return (
    <ul className={`flex items-center gap-4 ${className}`}>
      {LINKS.map(({ label, href, Icon }) => (
        <li key={label}>
          <a
            href={href}
            aria-label={label}
            title={label}
            {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="block text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
          >
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
