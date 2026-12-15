export function BrandLogo({ size = 28, className }: { size?: number; className?: string }) {
	return (
		<svg className={className} width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
			<circle cx="20" cy="20" r="19" stroke="currentColor" strokeWidth="1.5" opacity="0.25" />
			<path d="M20 7c-4.5 0-8 3.4-8 7.6 0 2.7 1.5 5 3.7 6.4l-1.4 4.6c-.2.6.4 1.1.9.8l3.8-2.1c.3 0 .7.1 1 .1s.7-.01 1-.1l3.8 2.1c.5.3 1.1-.2.9-.8l-1.4-4.6c2.2-1.4 3.7-3.7 3.7-6.4 0-4.2-3.5-7.6-8-7.6Z" fill="currentColor" />
			<path d="M16 16.5c1.2-1 2.6-1.5 4-1.5s2.8.5 4 1.5" stroke="var(--cream)" strokeWidth="1.4" strokeLinecap="round" />
			<circle cx="16.5" cy="19" r="1" fill="var(--cream)" />
			<circle cx="23.5" cy="19" r="1" fill="var(--cream)" />
		</svg>
	);
}
