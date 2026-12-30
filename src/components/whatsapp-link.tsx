import { MessageCircle } from "lucide-react";

const phone = (process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "+919899364743").replace(/\D/g, "");

export function WhatsAppLink() {
  return (
    <a className="contact-float" href={`https://wa.me/${phone}`} target="_blank" rel="noreferrer" aria-label="Contact Enqodex on WhatsApp">
      <MessageCircle size={23} />
    </a>
  );
}
