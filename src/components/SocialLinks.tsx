import { socialLinks } from "@/lib/social";

function SocialIcon({ name }: { name: "Facebook" | "Instagram" }) {
  if (name === "Facebook") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-current">
        <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1z" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-current">
      <path d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 4.5A4.5 4.5 0 1 0 16.5 12 4.5 4.5 0 0 0 12 7.5zm0 2A2.5 2.5 0 1 1 9.5 12 2.5 2.5 0 0 1 12 9.5zM17.2 6.3a1 1 0 1 0 1 1 1 1 0 0 0-1-1z" />
    </svg>
  );
}

export function SocialLinks({ tone = "footer" }: { tone?: "footer" | "page" }) {
  const links = socialLinks();
  const linkClass = tone === "footer" ? "inline-flex items-center gap-2 text-paper/90 underline" : "inline-flex items-center gap-2 text-forest underline";
  return (
    <div className="mt-4">
      <p className={tone === "footer" ? "text-sm font-medium" : "text-sm font-medium text-forest"}>Follow us for weekly deals</p>
      <ul className="mt-2 flex flex-wrap gap-4 text-sm">
        {links.map((link) => (
          <li key={link.name}>
            <a href={link.href} className={linkClass} rel="noopener" target="_blank">
              <SocialIcon name={link.name} />
              <span>{link.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
