
"use client";

import { useState } from "react";
import { Copy, Check, MessageCircle, Share2 } from "lucide-react";

type ProductShareProps = {
  name: string;
  description: string;
};

export default function ProductShare({
  name,
  description,
}: ProductShareProps) {
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");

  function getShareText() {
    const url = window.location.href;

    return `${name}\n${description}\n\nView this product from Shobi Building Materials:\n${url}`;
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);

      setCopied(true);
      setMessage("Product link copied successfully.");

      setTimeout(() => setCopied(false), 2500);
    } catch {
      setMessage("Unable to copy automatically. Please copy the browser URL.");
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

  async function shareProduct() {
    const url = window.location.href;

    if (!navigator.share) {
      await copyLink();
      setMessage("Sharing is unavailable here. Product link copied instead.");
      return;
    }

    try {
      await navigator.share({
        title: name,
        text: description,
        url,
      });
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        setMessage("Unable to open the sharing menu.");
      }
    }
  }

  return (
    <div className="product-share">
      <span className="product-share-heading">Share this product</span>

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
          onClick={shareProduct}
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
