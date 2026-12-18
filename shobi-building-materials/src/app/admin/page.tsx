
"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  Upload,
  Trash2,
  Image as ImageIcon,
  X,
  Pencil,
  Save,
} from "lucide-react";

import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { getCategories, getProducts } from "@/lib/data";
import type {
  Category,
  Product,
  GalleryImage,
  WhatsAppContact
} from "@/lib/types";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGES = 8;
const BUCKET = "shobi-public-media";

type Preview = {
  file: File;
  url: string;
};

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;

  if (typeof error === "object" && error !== null && "message" in error) {
    return String(error.message);
  }

  return String(error);
}

function makeSlug(value: string) {
  return value.toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function Admin() {
  const db = supabase();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [session, setSession] = useState(false);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [working, setWorking] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [galleryItems, setGalleryItems] = useState<GalleryImage[]>([]);
const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
const [galleryPreviews, setGalleryPreviews] = useState<Preview[]>([]);
const [galleryCaption, setGalleryCaption] = useState("");
const [galleryStartOrder, setGalleryStartOrder] = useState("10");

const [galleryDrafts, setGalleryDrafts] = useState<
  Record<string, { caption: string; sort_order: number }>
>({});
// WHATSAPP CONTACT MANAGEMENT

const [waContacts, setWaContacts] = useState<WhatsAppContact[]>([]);

const [waLabel, setWaLabel] = useState("");
const [waPhone, setWaPhone] = useState("");
const [waPurpose, setWaPurpose] =
  useState<WhatsAppContact["purpose"]>("all");

const [waPrimary, setWaPrimary] = useState(false);
const [waActive, setWaActive] = useState(true);
const [waOrder, setWaOrder] = useState("10");

const [editingWaId, setEditingWaId] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [originalImages, setOriginalImages] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [categoryFormName, setCategoryFormName] = useState("");
  const [categoryFormSlug, setCategoryFormSlug] = useState("");
  const [categoryFormDescription, setCategoryFormDescription] = useState("");
  const [categoryFormOrder, setCategoryFormOrder] = useState("10");
  const [categoryImageFile, setCategoryImageFile] = useState<File | null>(null);

  const [categoryCurrentImage, setCategoryCurrentImage] = useState<string | null>(null);

  const [categoryImagePreview, setCategoryImagePreview] = useState<string | null>(null);

  const [categoryFeatured, setCategoryFeatured] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [featured, setFeatured] = useState(false);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<Preview[]>([]);



async function refresh() {
  if (!db) return;

  setLoading(true);

  try {
    const [
      productData,
      categoryData,
      galleryResult,
      contactsResult,
    ] = await Promise.all([
      getProducts(true),
      getCategories(),

      db.from("gallery")
        .select("*")
        .order("sort_order", { ascending: true }),

      db.from("whatsapp_contacts")
        .select("*")
        .order("sort_order", { ascending: true }),
    ]);

    if (galleryResult.error) throw galleryResult.error;
    if (contactsResult.error) throw contactsResult.error;

    const galleryData =
      (galleryResult.data || []) as GalleryImage[];

    const contactsData =
      (contactsResult.data || []) as WhatsAppContact[];

    setProducts(productData);
    setCategories(categoryData);
    setGalleryItems(galleryData);
    setWaContacts(contactsData);

    setGalleryDrafts(
      Object.fromEntries(
        galleryData.map((item) => [
          item.id,
          {
            caption: item.caption || "",
            sort_order: item.sort_order,
          },
        ])
      )
    );

  } catch (error) {
    console.error("Dashboard loading error:", error);
    setMessage(`Could not load content: ${errorMessage(error)}`);

  } finally {
    setLoading(false);
  }
}


  useEffect(() => {
    if (!db) return;

    let active = true;

    db.auth.getSession().then(({ data, error }) => {
      if (!active) return;

      if (error) {
        setMessage(error.message);
        return;
      }

      const signedIn = Boolean(data.session);
      setSession(signedIn);

      if (signedIn) {
        void refresh();
      }
    });

    const {
      data: { subscription },
    } = db.auth.onAuthStateChange((_event, newSession) => {
      if (!active) return;

      const signedIn = Boolean(newSession);
      setSession(signedIn);

      if (signedIn) {
        void Promise.resolve().then(() => refresh());
      } else {
        setProducts([]);
        setCategories([]);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const nextPreviews = selectedFiles.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));

    setPreviews(nextPreviews);

    return () => {
      nextPreviews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [selectedFiles]);


useEffect(() => {
  const nextPreviews = galleryFiles.map((file) => ({
    file,
    url: URL.createObjectURL(file),
  }));

  setGalleryPreviews(nextPreviews);

  return () => {
    nextPreviews.forEach((preview) => {
      URL.revokeObjectURL(preview.url);
    });
  };
}, [galleryFiles]);

useEffect(() => {
  if (!categoryImageFile) {
    setCategoryImagePreview(null);
    return;
  }

  const previewUrl = URL.createObjectURL(categoryImageFile);

  setCategoryImagePreview(previewUrl);

  return () => {
    URL.revokeObjectURL(previewUrl);
  };
}, [categoryImageFile]);

  function resetForm() {
    setEditingId(null);
    setOriginalImages([]);
    setExistingImages([]);
    setName("");
    setSlug("");
    setDescription("");
    setCategory("");
    setFeatured(false);
    setSelectedFiles([]);
  }


function resetCategoryForm() {
  setEditingCategoryId(null);
  setCategoryFormName("");
  setCategoryFormSlug("");
  setCategoryFormDescription("");
  setCategoryFormOrder("10");

  // Reset category photograph settings
  setCategoryImageFile(null);
  setCategoryCurrentImage(null);
  setCategoryImagePreview(null);
  setCategoryFeatured(false);
}

function startEditingCategory(item: Category) {
  setEditingCategoryId(item.id);
  setCategoryFormName(item.name);
  setCategoryFormSlug(item.slug);
  setCategoryFormDescription(item.description || "");
  setCategoryFormOrder(String(item.sort_order));

  // Load existing category photograph and settings
  setCategoryImageFile(null);
  setCategoryCurrentImage(item.image_url);
  setCategoryImagePreview(null);
  setCategoryFeatured(Boolean(item.featured));
}
async function uploadCategoryImage(): Promise<string | null> {
  if (!db) {
    throw new Error("Supabase is not configured.");
  }

  // Keep the existing photograph when no replacement is selected.
  if (!categoryImageFile) {
    return categoryCurrentImage;
  }

  const { data: userData, error: userError } =
    await db.auth.getUser();

  if (userError || !userData.user) {
    throw new Error("Your administrator session has expired.");
  }

  const extension =
    categoryImageFile.type === "image/jpeg"
      ? "jpg"
      : categoryImageFile.type === "image/png"
        ? "png"
        : "webp";

  const path =
    `categories/${userData.user.id}/${crypto.randomUUID()}.${extension}`;

  const { data, error } = await db.storage
    .from(BUCKET)
    .upload(path, categoryImageFile, {
      cacheControl: "3600",
      contentType: categoryImageFile.type,
      upsert: false,
    });

  if (error) {
    throw new Error(`Category photograph upload failed: ${error.message}`);
  }

  const { data: publicData } = db.storage
    .from(BUCKET)
    .getPublicUrl(data.path);

  return publicData.publicUrl;
}

async function saveCategory(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  if (!db) return;

  if (!categoryFormName.trim() || !categoryFormSlug.trim()) {
    setMessage("Category name and URL slug are required.");
    return;
  }

setWorking(true);
setMessage("Saving category and uploading photograph...");

let uploadedImageUrl: string | null = null;
  let saved = false;

  const replacingImage = Boolean(categoryImageFile);
  const oldImageUrl = categoryCurrentImage;

  try {
    uploadedImageUrl = await uploadCategoryImage();

    const categoryData = {
      name: categoryFormName.trim(),
      slug: categoryFormSlug.trim(),
      description: categoryFormDescription.trim() || null,
      sort_order: Math.max(0, Number(categoryFormOrder) || 0),
      image_url: uploadedImageUrl,
      featured: categoryFeatured,
    };

    const result = editingCategoryId
      ? await db.from("categories")
          .update(categoryData)
          .eq("id", editingCategoryId)
      : await db.from("categories").insert(categoryData);

    if (result.error) throw result.error;

    saved = true;

    let warning = "";

    if (
      editingCategoryId &&
      replacingImage &&
      oldImageUrl &&
      oldImageUrl !== uploadedImageUrl
    ) {
      try {
        await deleteStoredImages([oldImageUrl]);
      } catch (cleanupError) {
        warning =
          ` The category was saved, but its previous photograph could not be removed: ${errorMessage(cleanupError)}`;
      }
    }

    setMessage(
      `${editingCategoryId ? "Category updated" : "Category created"} successfully.${warning}`
    );

    resetCategoryForm();
    await refresh();

  } catch (error) {
    console.error("Category saving error:", error);
    if (!saved && replacingImage && uploadedImageUrl) {
      try {
        await deleteStoredImages([uploadedImageUrl]);
      } catch {
        // Storage cleanup can be retried later.
      }
    }

    setMessage(`Category could not be saved: ${errorMessage(error)}`);

  } finally {
    setWorking(false);
  }
}


async function deleteCategory(item: Category) {
  if (!db) return;

  const confirmed = window.confirm(
    `Delete "${item.name}"? Products in this category will remain but become uncategorised.`
  );

  if (!confirmed) return;

  setWorking(true);

  try {
    const { error } = await db
      .from("categories")
      .delete()
      .eq("id", item.id);

    if (error) throw error;

    if (category === item.id) setCategory("");

    if (editingCategoryId === item.id) resetCategoryForm();

    setMessage("Category deleted successfully.");
    await refresh();
  } catch (error) {
    setMessage(`Category could not be deleted: ${errorMessage(error)}`);
  } finally {
    setWorking(false);
  }
}

  function startEditing(product: Product) {
    const images = product.images?.length
      ? product.images
      : product.image_url
        ? [product.image_url]
        : [];

    setEditingId(product.id);
    setOriginalImages(images);
    setExistingImages(images);

    setName(product.name);
    setSlug(product.slug);
    setDescription(product.description || "");
    setCategory(product.category_id || "");
    setFeatured(product.featured);

    setSelectedFiles([]);
    setMessage(`Editing ${product.name}.`);

    document.getElementById("product-form")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!db) return;

    setWorking(true);
    setMessage("");

    try {
      const { error } = await db.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      setMessage("Successfully signed in.");
      setPassword("");
    } catch (error) {
      setMessage(`Sign-in failed: ${errorMessage(error)}`);
    } finally {
      setWorking(false);
    }
  }

  async function logout() {
    if (!db) return;

    setWorking(true);

    try {
      const { error } = await db.auth.signOut();
      if (error) throw error;

      setSession(false);
      resetForm();
      setMessage("You have signed out.");
    } catch (error) {
      setMessage(`Sign-out failed: ${errorMessage(error)}`);
    } finally {
      setWorking(false);
    }
  }

  function chooseImages(event: ChangeEvent<HTMLInputElement>) {
    const incoming = Array.from(event.target.files || []);
    const accepted: File[] = [];

    for (const file of incoming) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setMessage(`${file.name}: use JPEG, PNG or WebP.`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        setMessage(`${file.name}: maximum image size is 5 MB.`);
        continue;
      }

      accepted.push(file);
    }

    setSelectedFiles((previous) => {
      const remaining = MAX_IMAGES - existingImages.length - previous.length;

      if (accepted.length > remaining) {
        setMessage(`You can use a maximum of ${MAX_IMAGES} photographs per product.`);
      }

      return [...previous, ...accepted.slice(0, Math.max(0, remaining))];
    });

    event.target.value = "";
  }

  function removeSelectedImage(index: number) {
    setSelectedFiles((previous) => previous.filter((_, i) => i !== index));
  }

  function removeExistingImage(url: string) {
    setExistingImages((previous) => previous.filter((item) => item !== url));
  }

  function makeMainImage(url: string) {
    setExistingImages((previous) => [
      url,
      ...previous.filter((item) => item !== url),
    ]);
  }

  function getStoragePath(url: string): string | null {
    const marker = `/storage/v1/object/public/${BUCKET}/`;
    const position = url.indexOf(marker);

    if (position === -1) return null;

    try {
      return decodeURIComponent(
        url.slice(position + marker.length).split("?")[0]
      );
    } catch {
      return null;
    }
  }

  async function deleteStoredImages(urls: string[]) {
    if (!db) throw new Error("Database connection is missing.");

    const paths = urls
      .map(getStoragePath)
      .filter((path): path is string => Boolean(path));

    if (paths.length === 0) return;

    const { error } = await db.storage.from(BUCKET).remove(paths);

    if (error) throw error;
  }


function chooseGalleryImages(
  event: ChangeEvent<HTMLInputElement>
) {
  const incoming = Array.from(event.target.files || []);
  const accepted: File[] = [];

  for (const file of incoming) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage(`${file.name}: use JPEG, PNG or WebP.`);
      continue;
    }

    if (file.size > MAX_FILE_SIZE) {
      setMessage(`${file.name}: maximum image size is 5 MB.`);
      continue;
    }

    accepted.push(file);
  }

  setGalleryFiles((previous) => {
    const remaining = 15 - previous.length;

    if (accepted.length > remaining) {
      setMessage("A maximum of 15 gallery images can be selected at once.");
    }

    return [...previous, ...accepted.slice(0, Math.max(0, remaining))];
  });

  event.target.value = "";
}

function removeGallerySelection(index: number) {
  setGalleryFiles((previous) =>
    previous.filter((_, i) => i !== index)
  );
}

function chooseCategoryImage(
  event: ChangeEvent<HTMLInputElement>
) {
  const file = event.target.files?.[0];

  if (!file) return;

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    setMessage("Please select a JPEG, PNG or WebP photograph.");
    event.target.value = "";
    return;
  }



  if (file.size > MAX_FILE_SIZE) {
    setMessage("Category photographs must not exceed 5 MB.");
    event.target.value = "";
    return;
  }

  setCategoryImageFile(file);
  event.target.value = "";
}

async function addGalleryPhotos(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  if (!db) return;

  if (!galleryFiles.length) {
    setMessage("Please select at least one photograph.");
    return;
  }

  setWorking(true);
  setMessage("Uploading gallery photographs...");

  const uploadedUrls: string[] = [];

  try {
    const { data: userData, error: userError } =
      await db.auth.getUser();

    if (userError || !userData.user) {
      throw new Error("Your administrator session has expired.");
    }

    for (const file of galleryFiles) {
      const extension =
        file.type === "image/jpeg"
          ? "jpg"
          : file.type === "image/png"
            ? "png"
            : "webp";

      const path =
        `gallery/${userData.user.id}/${crypto.randomUUID()}.${extension}`;

      const { data, error } = await db.storage
        .from(BUCKET)
        .upload(path, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });

      if (error) throw error;

      const { data: publicData } = db.storage
        .from(BUCKET)
        .getPublicUrl(data.path);

      uploadedUrls.push(publicData.publicUrl);
    }

    const startingOrder = Number(galleryStartOrder) || 0;

    const records = uploadedUrls.map((url, index) => ({
      image_url: url,
      caption: galleryCaption.trim() || null,
      sort_order: startingOrder + index,
      active: true,
    }));

    const { error } = await db
      .from("gallery")
      .insert(records);

    if (error) throw error;

    setGalleryFiles([]);
    setGalleryCaption("");
    setGalleryStartOrder(String(startingOrder + records.length));

    setMessage(
      `${records.length} gallery photograph(s) uploaded successfully.`
    );

    await refresh();

  } catch (error) {
    if (uploadedUrls.length) {
      try {
        await deleteStoredImages(uploadedUrls);
      } catch {
        // Any remaining storage files can be cleaned up later.
      }
    }

    setMessage(`Gallery upload failed: ${errorMessage(error)}`);

  } finally {
    setWorking(false);
  }
}

  async function uploadSelectedFiles(): Promise<string[]> {
    if (!db) throw new Error("Supabase is not configured.");

    const { data: userData, error: userError } = await db.auth.getUser();

    if (userError || !userData.user) {
      throw new Error("Your administrator session has expired. Sign in again.");
    }

    const uploadedUrls: string[] = [];

    for (const file of selectedFiles) {
      const extension =
        file.type === "image/jpeg"
          ? "jpg"
          : file.type === "image/png"
            ? "png"
            : "webp";

      const path =
        `products/${userData.user.id}/` +
        `${crypto.randomUUID()}.${extension}`;

      const { data, error } = await db.storage
        .from(BUCKET)
        .upload(path, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });

      if (error) {
        // Clean up files uploaded earlier in this same attempt.
        try {
          await deleteStoredImages(uploadedUrls);
        } catch {
          // Any remaining files can be cleaned up later.
        }

        throw new Error(`Could not upload ${file.name}: ${error.message}`);
      }

      const { data: publicData } = db.storage
        .from(BUCKET)
        .getPublicUrl(data.path);

      uploadedUrls.push(publicData.publicUrl);
    }

    return uploadedUrls;
  }

async function saveGalleryItem(item: GalleryImage) {
  if (!db) return;

  const draft = galleryDrafts[item.id];
  if (!draft) return;

  setWorking(true);

  try {
    const { error } = await db
      .from("gallery")
      .update({
        caption: draft.caption.trim() || null,
        sort_order: Math.max(0, Number(draft.sort_order) || 0),
      })
      .eq("id", item.id);

    if (error) throw error;

    setMessage("Gallery photograph updated successfully.");
    await refresh();

  } catch (error) {
    setMessage(`Gallery update failed: ${errorMessage(error)}`);

  } finally {
    setWorking(false);
  }
}

async function toggleGalleryItem(item: GalleryImage) {
  if (!db) return;

  setWorking(true);

  try {
    const { error } = await db
      .from("gallery")
      .update({ active: !item.active })
      .eq("id", item.id);

    if (error) throw error;

    setMessage(
      item.active
        ? "Photograph hidden from the public gallery."
        : "Photograph published to the public gallery."
    );

    await refresh();

  } catch (error) {
    setMessage(`Gallery update failed: ${errorMessage(error)}`);

  } finally {
    setWorking(false);
  }
}

async function deleteGalleryItem(item: GalleryImage) {
  if (!db) return;

  const confirmed = window.confirm(
    "Permanently delete this gallery photograph?"
  );

  if (!confirmed) return;

  setWorking(true);

  try {
    const { error } = await db
      .from("gallery")
      .delete()
      .eq("id", item.id);

    if (error) throw error;

    let warning = "";

    try {
      await deleteStoredImages([item.image_url]);
    } catch (cleanupError) {
      warning =
        ` The gallery record was deleted, but its image file could not be removed: ${errorMessage(cleanupError)}`;
    }

    setMessage(`Gallery photograph deleted.${warning}`);
    await refresh();

  } catch (error) {
    setMessage(`Delete failed: ${errorMessage(error)}`);

  } finally {
    setWorking(false);
  }
}

function resetWhatsAppForm() {
  setEditingWaId(null);
  setWaLabel("");
  setWaPhone("");
  setWaPurpose("all");
  setWaPrimary(false);
  setWaActive(true);
  setWaOrder("10");
}

function startEditingWhatsApp(item: WhatsAppContact) {
  setEditingWaId(item.id);
  setWaLabel(item.label);
  setWaPhone(item.phone_number);
  setWaPurpose(item.purpose);
  setWaPrimary(item.is_primary);
  setWaActive(item.active);
  setWaOrder(String(item.sort_order));
}

async function saveWhatsAppContact(
  event: FormEvent<HTMLFormElement>
) {
  event.preventDefault();

  if (!db) return;

  const phoneNumber = waPhone.replace(/\D/g, "");

  if (!waLabel.trim()) {
    setMessage("Please enter a contact label.");
    return;
  }

  if (phoneNumber.length < 10 || phoneNumber.length > 15) {
    setMessage(
      "Enter a valid WhatsApp number with its international country code."
    );
    return;
  }

  setWorking(true);

  try {
    const otherContactIds = waContacts
      .filter((item) => item.id !== editingWaId)
      .map((item) => item.id);

    // Ensure only one contact is designated as primary.
    if (waPrimary && otherContactIds.length > 0) {
      const { error: primaryError } = await db
        .from("whatsapp_contacts")
        .update({ is_primary: false })
        .in("id", otherContactIds);

      if (primaryError) throw primaryError;
    }

    const contactData = {
      label: waLabel.trim(),
      phone_number: phoneNumber,
      purpose: waPurpose,
      is_primary: waPrimary,
      active: waActive,
      sort_order: Math.max(0, Number(waOrder) || 0),
    };

    const result = editingWaId
      ? await db
          .from("whatsapp_contacts")
          .update(contactData)
          .eq("id", editingWaId)
      : await db
          .from("whatsapp_contacts")
          .insert(contactData);

    if (result.error) throw result.error;

    setMessage(
      editingWaId
        ? "WhatsApp contact updated successfully."
        : "WhatsApp contact added successfully."
    );

    resetWhatsAppForm();
    await refresh();

  } catch (error) {
    console.error("WhatsApp contact error:", error);
    setMessage(
      `Could not save WhatsApp contact: ${errorMessage(error)}`
    );

    // Reload the database state in case the primary designation changed.
    await refresh();

  } finally {
    setWorking(false);
  }
}

async function toggleWhatsAppContact(item: WhatsAppContact) {
  if (!db) return;

  setWorking(true);

  try {
    const { error } = await db
      .from("whatsapp_contacts")
      .update({
        active: !item.active,
        is_primary: item.active && item.is_primary
          ? false
          : item.is_primary,
      })
      .eq("id", item.id);

    if (error) throw error;

    setMessage(
      item.active
        ? "WhatsApp contact deactivated."
        : "WhatsApp contact activated."
    );

    await refresh();

  } catch (error) {
    setMessage(`Could not update contact: ${errorMessage(error)}`);

  } finally {
    setWorking(false);
  }
}

async function deleteWhatsAppContact(item: WhatsAppContact) {
  if (!db) return;

  const confirmed = window.confirm(
    `Permanently delete "${item.label}" from your WhatsApp contacts?`
  );

  if (!confirmed) return;

  setWorking(true);

  try {
    const { error } = await db
      .from("whatsapp_contacts")
      .delete()
      .eq("id", item.id);

    if (error) throw error;

    if (editingWaId === item.id) {
      resetWhatsAppForm();
    }

    setMessage("WhatsApp contact deleted successfully.");

    await refresh();

  } catch (error) {
    setMessage(`Could not delete contact: ${errorMessage(error)}`);

  } finally {
    setWorking(false);
  }
}

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!db) return;

    if (!name.trim() || !slug.trim() || !description.trim()) {
      setMessage("Complete the product name, slug and description.");
      return;
    }

    if (existingImages.length + selectedFiles.length > MAX_IMAGES) {
      setMessage(`A product can have a maximum of ${MAX_IMAGES} photographs.`);
      return;
    }

    setWorking(true);
    setMessage("Saving product and photographs...");

    let newlyUploaded: string[] = [];

    try {
      newlyUploaded = await uploadSelectedFiles();

      const finalImages = [...existingImages, ...newlyUploaded];

      const productData = {
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim(),
        category_id: category || null,
        image_url: finalImages[0] || null,
        images: finalImages,
        featured,
      };

      if (editingId) {
        const { error } = await db
          .from("products")
          .update(productData)
          .eq("id", editingId);

        if (error) throw error;

        const removedImages = originalImages.filter(
          (url) => !finalImages.includes(url)
        );

        let cleanupWarning = "";

        try {
          await deleteStoredImages(removedImages);
        } catch (cleanupError) {
          cleanupWarning =
            ` Product saved, but some old photographs could not be removed: ${errorMessage(cleanupError)}`;
        }

        setMessage(`Product updated successfully.${cleanupWarning}`);
      } else {
        const { error } = await db
          .from("products")
          .insert({
            ...productData,
            published: true,
          });

        if (error) throw error;

        setMessage("Product published successfully.");
      }

      resetForm();
      await refresh();
    } catch (error) {
      if (newlyUploaded.length > 0) {
        try {
          await deleteStoredImages(newlyUploaded);
        } catch {
          // Keep a clear message; orphan cleanup can be done later.
        }
      }

      setMessage(`Could not save product: ${errorMessage(error)}`);
    } finally {
      setWorking(false);
    }
  }

  async function toggleProduct(product: Product) {
    if (!db) return;

    setWorking(true);

    try {
      const { error } = await db
        .from("products")
        .update({ published: !product.published })
        .eq("id", product.id);

      if (error) throw error;

      setMessage("Product publication status updated.");
      await refresh();
    } catch (error) {
      setMessage(`Update failed: ${errorMessage(error)}`);
    } finally {
      setWorking(false);
    }
  }

  async function deleteProduct(product: Product) {
    if (!db) return;

    const confirmed = window.confirm(
      `Delete "${product.name}" from your website catalogue?`
    );

    if (!confirmed) return;

    setWorking(true);

    try {
      const { error } = await db
        .from("products")
        .delete()
        .eq("id", product.id);

      if (error) throw error;

      const images = product.images?.length
        ? product.images
        : product.image_url
          ? [product.image_url]
          : [];

      let warning = "";

      try {
        await deleteStoredImages(images);
      } catch (cleanupError) {
        warning =
          ` The product was deleted, but some image files could not be removed: ${errorMessage(cleanupError)}`;
      }

      if (editingId === product.id) resetForm();

      setMessage(`Product deleted.${warning}`);
      await refresh();
    } catch (error) {
      setMessage(`Delete failed: ${errorMessage(error)}`);
    } finally {
      setWorking(false);
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <main className="page container narrow">
        <h1>Website administration</h1>
        <div className="notice">Supabase is not configured.</div>
        <Link href="/" className="text-link">Return to website</Link>
      </main>
    );
  }

  return (
    <main className="page container admin-page">
      <div className="admin-heading">
        <div>
          <span className="eyebrow">PRIVATE AREA</span>
          <h1>Website administration</h1>
          <p>
            Manage public website content only. This is not your internal
            business management system.
          </p>
        </div>

        {session && (
          <button
            type="button"
            className="button button-outline"
            onClick={logout}
            disabled={working}
          >
            <LogOut size={16} /> Sign out
          </button>
        )}
      </div>

      {!session ? (
        <form className="admin-login" onSubmit={login}>
          <h2>Administrator login</h2>

          <label>
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>

          <label>
            Password
            <input
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          <button className="button" disabled={working}>
            <LogIn size={16} />
            {working ? "Signing in..." : "Sign in"}
          </button>
        </form>
      ) : (
        <>
          <div className="admin-layout">
            <section className="admin-panel" id="product-form">
              <div className="section-heading">
                <h2>{editingId ? "Edit product" : "Add a product"}</h2>

                {editingId && (
                  <button
                    type="button"
                    className="icon-button"
                    onClick={resetForm}
                    disabled={working}
                  >
                    <X size={17} /> Cancel
                  </button>
                )}
              </div>

              <form onSubmit={saveProduct} className="admin-form">
                <label>
                  Product name
                  <input
                    required
                    value={name}
                    onChange={(event) => {
                      const value = event.target.value;
                      setName(value);
                      if (!editingId) setSlug(makeSlug(value));
                    }}
                    placeholder="e.g. Hardwood Planks"
                  />
                </label>

                <label>
                  URL slug
                  <input
                    required
                    value={slug}
                    onChange={(event) => setSlug(makeSlug(event.target.value))}
                    placeholder="hardwood-planks"
                  />
                </label>

                <label>
                  Product description
                  <textarea
                    required
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Describe this product..."
                  />
                </label>

                <label>
                  Category
                  <select
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                  >
                    <option value="">Uncategorised</option>
                    {categories.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="admin-upload-section">
                  <strong>Product photographs</strong>
                  <p className="muted">
                    Up to {MAX_IMAGES} JPEG, PNG or WebP images.
                    Maximum 5 MB per image.
                  </p>

                  {existingImages.length > 0 && (
                    <>
                      <p className="upload-subheading">Current photographs</p>

                      <div className="upload-previews">
                        {existingImages.map((url, index) => (
                          <div className="upload-preview-card" key={url}>
                            <img src={url} alt={`Product image ${index + 1}`} />

                            <button
                              type="button"
                              className="remove-preview"
                              onClick={() => removeExistingImage(url)}
                              aria-label="Remove photograph"
                            >
                              <X size={15} />
                            </button>

                            {index === 0 ? (
                              <span className="main-image-label">
                                Main image
                              </span>
                            ) : (
                              <button
                                type="button"
                                className="make-main-button"
                                onClick={() => makeMainImage(url)}
                              >
                                Make main image
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  <label className="upload-dropzone">
                    <Upload size={25} />
                    <strong>Add photographs</strong>
                    <span>Select additional images from your device</span>

                    <input
                      className="upload-input"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={chooseImages}
                      disabled={existingImages.length + selectedFiles.length >= MAX_IMAGES}
                    />
                  </label>

                  {previews.length > 0 && (
                    <>
                      <p className="upload-subheading">New photographs</p>

                      <div className="upload-previews">
                        {previews.map((preview, index) => (
                          <div className="upload-preview-card" key={preview.url}>
                            <img
                              src={preview.url}
                              alt={`New image ${index + 1}`}
                            />

                            <button
                              type="button"
                              className="remove-preview"
                              onClick={() => removeSelectedImage(index)}
                              aria-label="Remove selected photograph"
                            >
                              <X size={15} />
                            </button>

                            <small>{preview.file.name}</small>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                <label className="featured-option">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(event) => setFeatured(event.target.checked)}
                  />
                  Feature this product on the homepage
                </label>

                <button className="button" disabled={working}>
                  {editingId ? <Save size={16} /> : <Plus size={16} />}
                  {working
                    ? "Saving..."
                    : editingId
                      ? "Save product changes"
                      : "Publish product"}
                </button>
              </form>
            </section>

            <section className="admin-panel">
              <div className="section-heading">
                <h2>Catalogue products</h2>

                <button
                  type="button"
                  className="icon-button"
                  onClick={refresh}
                  disabled={loading || working}
                  aria-label="Refresh catalogue"
                >
                  <RefreshCw size={17} />
                </button>
              </div>

              {loading ? (
                <p>Loading products...</p>
              ) : products.length > 0 ? (
                <div className="admin-product-list">
                  {products.map((product) => (
                    <div className="admin-product" key={product.id}>
                      <div className="admin-product-image">
                        {product.image_url ? (
                          <img src={product.image_url} alt={product.name} />
                        ) : (
                          <ImageIcon size={22} />
                        )}
                      </div>

                      <div className="admin-product-info">
                        <strong>{product.name}</strong>
                        <small>
                          {product.published ? "Published" : "Hidden"}
                        </small>
                        <small>
                          {product.images?.length ||
                            (product.image_url ? 1 : 0)} photograph(s)
                        </small>
                      </div>

                      <button
                        type="button"
                        onClick={() => startEditing(product)}
                        disabled={working}
                      >
                        <Pencil size={14} /> Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleProduct(product)}
                        disabled={working}
                      >
                        {product.published ? "Unpublish" : "Publish"}
                      </button>

                      <button
                        type="button"
                        className="danger"
                        onClick={() => deleteProduct(product)}
                        disabled={working}
                        aria-label={`Delete ${product.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">No products added yet.</div>
              )}
            </section>
          </div>


<div className="category-management-layout">

  <section className="admin-panel">
    <h2>
      {editingCategoryId ? "Edit category" : "Create a category"}
    </h2>

    <form onSubmit={saveCategory} className="admin-form">

      <label>
        Category name
        <input
          required
          value={categoryFormName}
          onChange={(event) => {
            const value = event.target.value;
            setCategoryFormName(value);
            if (!editingCategoryId) {
              setCategoryFormSlug(makeSlug(value));
            }
          }}
          placeholder="e.g. Roofing Materials"
        />
      </label>

      <label>
        URL slug
        <input
          required
          value={categoryFormSlug}
          onChange={(event) =>
            setCategoryFormSlug(makeSlug(event.target.value))
          }
          placeholder="roofing-materials"
        />
      </label>

      <label>
        Description
        <textarea
          value={categoryFormDescription}
          onChange={(event) =>
            setCategoryFormDescription(event.target.value)
          }
          placeholder="Describe this category..."
        />
      </label>

      <label>
        Display order
        <input
          type="number"
          min="0"
          value={categoryFormOrder}
          onChange={(event) =>
            setCategoryFormOrder(event.target.value)
          }
        />
      </label>


{/* CATEGORY PHOTOGRAPH UPLOAD */}
<div className="admin-upload-section">

  <strong>Category photograph</strong>

  <p className="muted">
    Choose a photograph from your phone or computer.
    JPEG, PNG and WebP are supported. Maximum 5 MB.
  </p>

  {categoryImagePreview ? (
    <div className="category-image-preview">
      <img src={categoryImagePreview} alt="New category photograph" />
      <span>New photograph selected</span>
    </div>
  ) : categoryCurrentImage ? (
    <div className="category-image-preview">
      <img src={categoryCurrentImage} alt="Current category photograph" />
      <span>Current photograph</span>
    </div>
  ) : (
    <div className="category-image-placeholder">
      No category photograph selected
    </div>
  )}

  <label className="upload-dropzone">
    <Upload size={23} />
    <strong>Choose category photograph</strong>
    <span>Select an image from your device</span>

    <input
      className="upload-input"
      type="file"
      accept="image/jpeg,image/png,image/webp"
      onChange={chooseCategoryImage}
    />
  </label>

</div>

{/* FEATURED CATEGORY SETTING */}
<label className="featured-option">
  <input
    type="checkbox"
    checked={categoryFeatured}
    onChange={(event) => setCategoryFeatured(event.target.checked)}
  />
  Feature this category on the homepage
</label>

      <button type="submit" className="button" disabled={working}>
        {editingCategoryId ? "Save category changes" : "Create category"}
      </button>

      {editingCategoryId && (
        <button
          type="button"
          className="button button-outline category-cancel"
          onClick={resetCategoryForm}
          disabled={working}
        >
          Cancel editing
        </button>
      )}

    </form>
  </section>

  <section className="admin-panel">
    <div className="section-heading">
      <h2>Product categories</h2>
      <span>{categories.length} categories</span>
    </div>

    <div className="category-admin-list">
      {categories.map((item) => (
        <div className="category-admin-row" key={item.id}>

          <div className="category-admin-info">
            <strong>{item.name}</strong>
            <small>/{item.slug}</small>
            <small>Display order: {item.sort_order}</small>
          </div>

          <button
            type="button"
            onClick={() => startEditingCategory(item)}
            disabled={working}
          >
            <Pencil size={14} /> Edit
          </button>

          <button
            type="button"
            className="danger"
            onClick={() => deleteCategory(item)}
            disabled={working}
          >
            <Trash2 size={14} /> Delete
          </button>

        </div>
      ))}

      {categories.length === 0 && (
        <div className="empty-state">No categories created yet.</div>
      )}
    </div>
  </section>

</div>


<div className="gallery-management-section">

  {/* GALLERY UPLOAD FORM */}
  <section className="admin-panel">

    <div className="section-heading">
      <div>
        <span className="eyebrow">SHOBI PHOTO COLLECTION</span>
        <h2>Upload gallery photographs</h2>
      </div>

      <span>{galleryItems.length} photographs</span>
    </div>

    <p className="muted">
      These photographs can appear on the homepage slideshow
      and the public gallery.
    </p>

    <form className="admin-form" onSubmit={addGalleryPhotos}>

      <label>
        Photograph caption
        <input
          value={galleryCaption}
          onChange={(event) => setGalleryCaption(event.target.value)}
          placeholder="e.g. Building materials available at Shobi"
        />
      </label>

      <label>
        Starting display order
        <input
          type="number"
          min="0"
          value={galleryStartOrder}
          onChange={(event) => setGalleryStartOrder(event.target.value)}
        />
      </label>

      <label className="upload-dropzone">
        <Upload size={25} />
        <strong>Select gallery photographs</strong>
        <span>Choose images from your phone or computer</span>

        <input
          className="upload-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={chooseGalleryImages}
        />
      </label>

      {galleryPreviews.length > 0 && (
        <div className="upload-previews">
          {galleryPreviews.map((preview, index) => (
            <div className="upload-preview-card" key={preview.url}>
              <img
                src={preview.url}
                alt={`Gallery preview ${index + 1}`}
              />

              <button
                type="button"
                className="remove-preview"
                onClick={() => removeGallerySelection(index)}
                aria-label="Remove photograph"
              >
                <X size={15} />
              </button>

              <small>{preview.file.name}</small>
            </div>
          ))}
        </div>
      )}

      <button
        type="submit"
        className="button"
        disabled={working || galleryFiles.length === 0}
      >
        <Upload size={16} />
        {working ? "Uploading..." : "Upload to gallery"}
      </button>

    </form>
  </section>

  {/* GALLERY PHOTOGRAPH MANAGEMENT */}
  <section className="admin-panel">

    <div className="section-heading">
      <div>
        <span className="eyebrow">PHOTO MANAGEMENT</span>
        <h2>Manage gallery photographs</h2>
      </div>

      <button
        type="button"
        className="icon-button"
        onClick={refresh}
        disabled={working || loading}
        aria-label="Refresh gallery"
      >
        <RefreshCw size={17} />
      </button>
    </div>

    {galleryItems.length === 0 ? (
      <div className="empty-state">
        No gallery photographs have been uploaded yet.
      </div>
    ) : (
      <div className="gallery-admin-grid">

        {galleryItems.map((item) => {
          const draft = galleryDrafts[item.id] || {
            caption: item.caption || "",
            sort_order: item.sort_order,
          };

          return (
            <article className="gallery-admin-card" key={item.id}>

              <div className="gallery-admin-image">
                <img
                  src={item.image_url}
                  alt={item.caption || "Shobi gallery photograph"}
                />

                <span
                  className={
                    item.active
                      ? "gallery-status active"
                      : "gallery-status hidden"
                  }
                >
                  {item.active ? "Published" : "Hidden"}
                </span>
              </div>

              <div className="gallery-admin-fields">

                <label>
                  Caption
                  <input
                    value={draft.caption}
                    onChange={(event) =>
                      setGalleryDrafts((previous) => ({
                        ...previous,
                        [item.id]: {
                          ...draft,
                          caption: event.target.value,
                        },
                      }))
                    }
                    placeholder="Enter photograph caption"
                  />
                </label>

                <label>
                  Display order
                  <input
                    type="number"
                    min="0"
                    value={draft.sort_order}
                    onChange={(event) =>
                      setGalleryDrafts((previous) => ({
                        ...previous,
                        [item.id]: {
                          ...draft,
                          sort_order: Number(event.target.value),
                        },
                      }))
                    }
                  />
                </label>

                <div className="gallery-admin-actions">

                  <button
                    type="button"
                    onClick={() => saveGalleryItem(item)}
                    disabled={working}
                  >
                    <Save size={14} /> Save
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleGalleryItem(item)}
                    disabled={working}
                  >
                    {item.active ? "Hide" : "Publish"}
                  </button>

                  <button
                    type="button"
                    className="danger"
                    onClick={() => deleteGalleryItem(item)}
                    disabled={working}
                  >
                    <Trash2 size={14} /> Delete
                  </button>

                </div>
              </div>
            </article>
          );
        })}

      </div>
    )}
  </section>
</div>


<div className="whatsapp-management-section">

  <section className="admin-panel">

    <div className="section-heading">
      <div>
        <span className="eyebrow">BUSINESS CONTACT SETTINGS</span>
        <h2>
          {editingWaId ? "Edit WhatsApp contact" : "Add WhatsApp contact"}
        </h2>
      </div>

      <span>{waContacts.length} contacts</span>
    </div>

    <p className="muted">
      Manage the WhatsApp numbers customers can use to contact Shobi.
      Use the international format without the plus sign.
    </p>

    <form className="admin-form" onSubmit={saveWhatsAppContact}>

      <label>
        Contact name or label
        <input
          required
          value={waLabel}
          onChange={(event) => setWaLabel(event.target.value)}
          placeholder="e.g. Main Business Line"
        />
      </label>

      <label>
        WhatsApp number
        <input
          required
          type="tel"
          value={waPhone}
          onChange={(event) => setWaPhone(event.target.value)}
          placeholder="e.g. 2348012345678"
        />
      </label>

      <label>
        Contact purpose
        <select
          value={waPurpose}
          onChange={(event) =>
            setWaPurpose(event.target.value as WhatsAppContact["purpose"])
          }
        >
          <option value="all">All enquiries</option>
          <option value="general">General enquiries</option>
          <option value="product">Product enquiries</option>
          <option value="bulk">Bulk supply enquiries</option>
        </select>
      </label>

      <label>
        Display order
        <input
          type="number"
          min="0"
          value={waOrder}
          onChange={(event) => setWaOrder(event.target.value)}
        />
      </label>

      <label className="featured-option">
        <input
          type="checkbox"
          checked={waPrimary}
          onChange={(event) => setWaPrimary(event.target.checked)}
        />
        Set as primary WhatsApp contact
      </label>

      <label className="featured-option">
        <input
          type="checkbox"
          checked={waActive}
          onChange={(event) => setWaActive(event.target.checked)}
        />
        Active — visible to website customers
      </label>

      <button
        type="submit"
        className="button"
        disabled={working}
      >
        {working
          ? "Saving..."
          : editingWaId
            ? "Save contact changes"
            : "Add WhatsApp contact"}
      </button>

      {editingWaId && (
        <button
          type="button"
          className="button button-outline category-cancel"
          onClick={resetWhatsAppForm}
          disabled={working}
        >
          Cancel editing
        </button>
      )}

    </form>

  </section>

  <section className="admin-panel">

    <div className="section-heading">
      <div>
        <span className="eyebrow">CONTACT DIRECTORY</span>
        <h2>Saved WhatsApp contacts</h2>
      </div>

      <button
        type="button"
        className="icon-button"
        onClick={refresh}
        disabled={working || loading}
        aria-label="Refresh WhatsApp contacts"
      >
        <RefreshCw size={17} />
      </button>
    </div>

    {waContacts.length === 0 ? (
      <div className="empty-state">
        No WhatsApp contacts have been added yet.
      </div>
    ) : (
      <div className="whatsapp-contact-list">

        {waContacts.map((item) => (
          <article className="whatsapp-contact-card" key={item.id}>

            <div className="whatsapp-contact-info">

              <strong>{item.label}</strong>

              <span className="whatsapp-number">
                +{item.phone_number}
              </span>

              <small>
                Purpose: {item.purpose}
              </small>

              <div className="whatsapp-contact-badges">
                {item.is_primary && (
                  <span className="contact-primary">Primary</span>
                )}

                <span className={item.active ? "contact-active" : "contact-inactive"}>
                  {item.active ? "Active" : "Inactive"}
                </span>
              </div>

            </div>

            <div className="whatsapp-contact-actions">

              <button
                type="button"
                onClick={() => startEditingWhatsApp(item)}
                disabled={working}
              >
                <Pencil size={14} /> Edit
              </button>

              <button
                type="button"
                onClick={() => toggleWhatsAppContact(item)}
                disabled={working}
              >
                {item.active ? "Deactivate" : "Activate"}
              </button>

              <button
                type="button"
                className="danger"
                onClick={() => deleteWhatsAppContact(item)}
                disabled={working}
              >
                <Trash2 size={14} /> Delete
              </button>

            </div>

          </article>
        ))}

      </div>
    )}

  </section>

</div>

        </>
      )}

      {message && (
        <div className="notice admin-message" role="status">
          {message}
        </div>
      )}
    </main>
  );
}
