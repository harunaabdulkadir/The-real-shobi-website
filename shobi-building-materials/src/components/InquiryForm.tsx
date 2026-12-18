
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { MessageCircle, Send } from "lucide-react";

import { supabase } from "@/lib/supabase";
import type { WhatsAppContact } from "@/lib/types";

type InquiryFormProps = {
  kind: "general" | "bulk";
};

export default function InquiryForm({ kind }: InquiryFormProps) {
  const [contacts, setContacts] = useState<WhatsAppContact[]>([]);
  const [selectedContact, setSelectedContact] = useState("");
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadContacts() {
      const db = supabase();

      if (!db) {
        setMessage("Website contact service is unavailable.");
        setLoadingContacts(false);
        return;
      }

      try {
        const { data, error } = await db
          .from("whatsapp_contacts")
          .select("*")
          .eq("active", true)
          .in("purpose", [kind, "all"])
          .order("sort_order", { ascending: true });

        if (error) throw error;

        const ordered = ((data || []) as WhatsAppContact[]).sort(
          (a, b) => {
            const purposePriority =
              Number(b.purpose === kind) - Number(a.purpose === kind);

            if (purposePriority !== 0) return purposePriority;

            return Number(b.is_primary) - Number(a.is_primary);
          }
        );

        if (!cancelled) {
          setContacts(ordered);
          setSelectedContact(ordered[0]?.id || "");
        }
      } catch (error) {
        console.error("WhatsApp contacts could not load:", error);

        if (!cancelled) {
          setMessage("Unable to load contact numbers. Please refresh.");
        }
      } finally {
        if (!cancelled) setLoadingContacts(false);
      }
    }

    void loadContacts();

    return () => {
      cancelled = true;
    };
  }, [kind]);

  function submitInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const contact = contacts.find(
      (item) => item.id === selectedContact
    );

    if (!contact) {
      setMessage(
        "No active WhatsApp contact is configured for this enquiry."
      );
      return;
    }

    const phone = contact.phone_number.replace(/\D/g, "");

    if (phone.length < 10 || phone.length > 15) {
      setMessage("The selected WhatsApp number is invalid.");
      return;
    }

    const form = event.currentTarget;
    const data = new FormData(form);

    const customerName = String(data.get("name") || "");
    const customerPhone = String(data.get("phone") || "");
    const email = String(data.get("email") || "");

    const lines =
      kind === "bulk"
        ? [
            "BULK SUPPLY ENQUIRY",
            "",
            `Customer: ${customerName}`,
            `Organisation: ${data.get("organisation") || "Not provided"}`,
            `Phone: ${customerPhone}`,
            `Email: ${email || "Not provided"}`,
            "",
            `Products required: ${data.get("products")}`,
            `Estimated quantities: ${data.get("quantity") || "To be discussed"}`,
            `Delivery location: ${data.get("location") || "To be discussed"}`,
            "",
            `Additional information: ${data.get("details") || "None"}`,
          ]
        : [
            "GENERAL BUSINESS ENQUIRY",
            "",
            `Customer: ${customerName}`,
            `Phone: ${customerPhone}`,
            `Email: ${email || "Not provided"}`,
            "",
            `Enquiry: ${data.get("details")}`,
          ];

    lines.push(
      "",
      `Contact department: ${contact.label}`,
      "",
      "Sent through Shobi Building Materials website."
    );

    const whatsappURL =
      `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;

    window.open(
      whatsappURL,
      "_blank",
      "noopener,noreferrer"
    );

    setMessage(
      "WhatsApp opened with your enquiry prepared. Review it and press Send."
    );

    form.reset();
  }

  const isBulk = kind === "bulk";

  return (
    <form className="inquiry-form" onSubmit={submitInquiry}>
      <div className="inquiry-form-heading">
        <span className="eyebrow">
          {isBulk
            ? "PROJECT & INSTITUTIONAL ENQUIRIES"
            : "GET IN TOUCH"}
        </span>

        <h2>
          {isBulk
            ? "Request a bulk supply enquiry"
            : "Send us an enquiry"}
        </h2>

        <p>
          {isBulk
            ? "Tell us what your project requires and where the materials will be delivered."
            : "Tell us what you need. Our team will be happy to assist."}
        </p>
      </div>

      <div className="inquiry-fields">
        <label>
          Your full name *
          <input name="name" required placeholder="Enter your name" />
        </label>

        {isBulk && (
          <label>
            Organisation / Company
            <input
              name="organisation"
              placeholder="Organisation name (optional)"
            />
          </label>
        )}

        <label>
          Phone number *
          <input
            name="phone"
            type="tel"
            required
            placeholder="Your contact number"
          />
        </label>

        <label>
          Email address
          <input
            name="email"
            type="email"
            placeholder="Your email (optional)"
          />
        </label>

        {isBulk && (
          <>
            <label>
              Products required *
              <textarea
                name="products"
                required
                placeholder="List the building materials you need..."
              />
            </label>

            <label>
              Estimated quantities
              <textarea
                name="quantity"
                placeholder="Enter quantities if known..."
              />
            </label>

            <label>
              Delivery location
              <input
                name="location"
                placeholder="Town, state or project location"
              />
            </label>
          </>
        )}

        <label>
          {isBulk
            ? "Additional information"
            : "How can we help you? *"}

          <textarea
            name="details"
            required={!isBulk}
            placeholder={
              isBulk
                ? "Additional project information..."
                : "Write your enquiry here..."
            }
          />
        </label>

        <label>
          Send enquiry to
          <select
            value={selectedContact}
            onChange={(event) => setSelectedContact(event.target.value)}
            disabled={loadingContacts || contacts.length === 0}
            required
          >
            {contacts.map((contact) => (
              <option key={contact.id} value={contact.id}>
                {contact.label}
                {contact.is_primary ? " (Primary)" : ""}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button
        type="submit"
        className="button inquiry-submit"
        disabled={loadingContacts || contacts.length === 0}
      >
        <MessageCircle size={17} />

        {loadingContacts
          ? "Loading contacts..."
          : isBulk
            ? "Send bulk enquiry"
            : "Send enquiry"}

        <Send size={15} />
      </button>

      {message && (
        <p className="inquiry-feedback" role="status">
          {message}
        </p>
      )}

      <p className="inquiry-privacy">
        Your enquiry is prepared in WhatsApp. This website does not
        store your enquiry details.
      </p>
    </form>
  );
}
