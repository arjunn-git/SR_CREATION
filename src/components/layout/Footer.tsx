import Link from "next/link";
import Image from "next/image";
import { ArrowUp, MapPin } from "lucide-react";
import { storeInstagramUrl, storeWhatsAppUrl } from "@/lib/config/store-brand";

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

export function Footer({ instagramUrl = storeInstagramUrl }: { instagramUrl?: string } = {}) {
  return (
    <footer className="atelier-footer mt-auto">
      <div className="atelier-shell atelier-footer-heading">
        <div className="atelier-footer-brand">
          <span className="atelier-monogram" aria-hidden="true">SR</span>
          <Link href="/" className="atelier-display atelier-footer-title">Shri Radha Creation</Link>
          <p className="atelier-footer-intro">Fashion and uniform manufacturing in Agra, Uttar Pradesh.</p>
        </div>
        <div className="atelier-footer-contact">
          <Link href="/#stores" className="atelier-footer-visit"><MapPin aria-hidden="true" /> Visit our Agra outlets</Link>
          <div className="atelier-footer-socials">
            <a href={storeWhatsAppUrl} target="_blank" rel="noopener noreferrer">
              <Image src="/brand/whatsapp.svg" width={18} height={18} alt="" /> WhatsApp
            </a>
            <a href={instagramUrl} target="_blank" rel="noopener noreferrer">
              <Image src="/brand/instagram.svg" width={18} height={18} alt="" /> Instagram
            </a>
          </div>
        </div>
      </div>
      <nav aria-label="Footer navigation" className="atelier-shell atelier-footer-main">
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
      </nav>
      <div className="atelier-footer-bottom">
        <div className="atelier-shell">
          <p>© {new Date().getFullYear()} Shri Radha Creation</p>
          <a href="#" className="atelier-footer-top">Back to top <ArrowUp aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  );
}
