import Image from "next/image";
import { MessageCircle } from "lucide-react";
import { storeWhatsAppUrl } from "@/lib/config/store-brand";

export function StoreContactDock({ instagramUrl, openAssistant, loading = false }: {
  instagramUrl: string;
  openAssistant: () => void;
  loading?: boolean;
}) {
  return (
    <nav className="store-contact-dock" aria-label="Contact Shri Radha Creation">
      <a href={storeWhatsAppUrl} target="_blank" rel="noopener noreferrer" className="store-contact-action store-whatsapp" aria-label="Chat on WhatsApp" title="WhatsApp">
        <Image src="/brand/whatsapp.svg" width={20} height={20} alt="" /><span>WhatsApp</span>
      </a>
      <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="store-contact-action store-instagram" aria-label="Shri Radha Creation on Instagram" title="Instagram">
        <Image src="/brand/instagram.svg" width={20} height={20} alt="" /><span>Instagram</span>
      </a>
      <button type="button" onClick={openAssistant} disabled={loading}
        aria-label="Open Shri Radha Creation AI Assistant" title="Shopping assistant" className="store-contact-action store-chat">
        <MessageCircle className="size-5" aria-hidden="true" /><span>Shopping assistant</span>
      </button>
    </nav>
  );
}
