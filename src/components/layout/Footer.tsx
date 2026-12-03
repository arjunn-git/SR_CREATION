import Link from "next/link";

const footerLinks = [
  {
    title: "Explore",
    links: [
      { label: "All products", href: "/products" },
      { label: "Collections", href: "/categories" },
      { label: "Offers", href: "/offers" },
      { label: "Our stores", href: "/#stores" },
    ],
  },
  {
    title: "Customer care",
    links: [
      { label: "My account", href: "/account" },
      { label: "Order tracking", href: "/orders" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "Contact & support", href: "/support" },
    ],
  },
  {
    title: "Store policies",
    links: [
      { label: "Shipping", href: "/shipping-policy" },
      { label: "Returns & refunds", href: "/returns-policy" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms & conditions", href: "/terms" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="atelier-footer mt-auto">
      <div className="atelier-shell atelier-footer-main">
        <div className="atelier-footer-brand">
          <Link href="/" className="atelier-display atelier-footer-title">Shri Radha Creation</Link>
          <p className="atelier-footer-intro">Fashion and uniform manufacturing in Agra, Uttar Pradesh.</p>
        </div>
        {footerLinks.map(({ title, links }) => (
          <div key={title}>
            <h2>{title}</h2>
            <ul>
              {links.map(({ label, href }) => (
                <li key={href}><Link href={href}>{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="atelier-footer-bottom">
        <p className="atelier-shell">© {new Date().getFullYear()} Shri Radha Creation</p>
      </div>
    </footer>
  );
}
