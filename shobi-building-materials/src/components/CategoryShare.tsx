
"use client";

import { useState } from "react";
import { Copy, Check, MessageCircle, Share2 } from "lucide-react";

type CategoryShareProps = {
  name: string;
  description: string;
};

export default function CategoryShare({
  name,
  description,
}: CategoryShareProps) {
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");

  function getShareText() {
    return `${name}\n${description}\n\nExplore this category from Shobi Building Materials:\n${window.location.href}`;
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);

      setCopied(true);
      setMessage("Category link copied successfully.");

      setTimeout(() => setCopied(false), 2500);
    } catch {
      setMessage("Unable to copy automatically. Copy the browser URL instead.");
    }
  }

  function shareWhatsApp() {
    const text = encodeURIComponent(getShareText());

    window.open(
      `https://wa.me/?text=${text}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  async function shareCategory() {
    if (!navigator.share) {
      await copyLink();
      return;
    }

    try {
      await navigator.share({
        title: name,
        text: description,
        url: window.location.href,
      });
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        setMessage("Unable to open the sharing menu.");
      }
    }
  }

  return (
    <div className="product-share">
      <span className="product-share-heading">
        Share this category
      </span>

      <div className="product-share-actions">

        <button
          type="button"
          className="share-button share-copy"
          onClick={copyLink}
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? "Copied" : "Copy link"}
        </button>

        <button
          type="button"
          className="share-button share-whatsapp"
          onClick={shareWhatsApp}
        >
          <MessageCircle size={16} />
          WhatsApp
        </button>

        <button
          type="button"
          className="share-button share-native"
          onClick={shareCategory}
        >
          <Share2 size={16} />
          Share
        </button>

      </div>

      {message && (
        <p className="share-feedback" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
