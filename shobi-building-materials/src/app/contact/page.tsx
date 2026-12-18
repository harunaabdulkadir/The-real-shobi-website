
import { site } from "@/lib/site";
import InquiryForm from "@/components/InquiryForm";
import { MapPin, Phone, Mail } from "lucide-react";

export default function Contact() {
  return (
    <main className="page container">

      <span className="eyebrow">LET'S TALK</span>

      <h1>Contact Shobi</h1>

      <p className="lead">
        Have a question about our building materials?
        Need assistance with a project? Get in touch with us.
      </p>

      <div className="contact-page-grid">

        <section className="contact-information">

          <h2>Shobi Building Materials</h2>

          <p>
            We're ready to discuss your building materials
            requirements and supply enquiries.
          </p>

          <div className="contact-information-item">
            <MapPin size={20} />
            <div>
              <strong>Our location</strong>
              <span>{site.location}</span>
              {site.address && <span>{site.address}</span>}
            </div>
          </div>

          {site.email && (
            <div className="contact-information-item">
              <Mail size={20} />
              <div>
                <strong>Email</strong>
                <span>{site.email}</span>
              </div>
            </div>
          )}

          <div className="contact-information-item">
            <Phone size={20} />
            <div>
              <strong>WhatsApp enquiries</strong>
              <span>
                Select your preferred contact in the enquiry form.
              </span>
            </div>
          </div>

        </section>

        <InquiryForm kind="general" />

      </div>
    </main>
  );
}
