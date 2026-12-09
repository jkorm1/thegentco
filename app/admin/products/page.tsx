"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Product } from "@/types";
import { Plus, Edit2, Trash2, X, ImagePlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const PRODUCT_CATEGORIES = ["Neckties", "Bow Ties", "Skinny Ties"];
const MAX_BLAZERS = 4;

const defaultProduct = {
  Product_Name: "",
  Category: "",
  Price: 0,
  Description: "",
  Tie_Image_URL: "",
  Matching_Blazers: [] as string[],
};

// Uploads one file to Cloudinary through our API route and returns its URL
async function uploadImage(file: File, folder: string): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("folder", folder);

  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Upload failed");
  return data.url as string;
}

type ImageFieldsProps = {
  tieUrl: string;
  blazers: string[];
  onTieChange: (url: string) => void;
  // Takes an updater so several uploads finishing at once never overwrite each other
  onBlazersChange: (updater: (prev: string[]) => string[]) => void;
  // +1 when an upload starts, -1 when it ends (lets the parent disable Save)
  onBusyChange: (delta: number) => void;
};

// One tie image + its matching blazers. Used by both single and bulk mode,
// so every tie always saves together with its own blazers.
function ImageFields({
  tieUrl,
  blazers,
  onTieChange,
  onBlazersChange,
  onBusyChange,
}: ImageFieldsProps) {
  const [tieUploading, setTieUploading] = useState(false);
  const [blazerUploading, setBlazerUploading] = useState(false);
  const [error, setError] = useState("");
  const tieInputRef = useRef<HTMLInputElement>(null);
  const blazerInputRef = useRef<HTMLInputElement>(null);

  const handleTiePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allows picking the same file again later
    if (!file) return;

    setError("");
    setTieUploading(true);
    onBusyChange(1);
    try {
      const url = await uploadImage(file, "ties");
      onTieChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Tie upload failed");
    } finally {
      setTieUploading(false);
      onBusyChange(-1);
    }
  };

  const handleBlazerPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = "";
    if (picked.length === 0) return;

    const slots = MAX_BLAZERS - blazers.length;
    if (slots <= 0) {
      setError(`You can add up to ${MAX_BLAZERS} matching blazers.`);
      return;
    }

    const files = picked.slice(0, slots);
    setError(
      picked.length > slots
        ? `Only ${slots} more blazer(s) allowed. Extra files were skipped.`
        : "",
    );
    setBlazerUploading(true);
    onBusyChange(1);
    try {
      const results = await Promise.allSettled(
        files.map((f) => uploadImage(f, "blazers")),
      );
      const urls = results
        .filter(
          (r): r is PromiseFulfilledResult<string> => r.status === "fulfilled",
        )
        .map((r) => r.value);

      if (urls.length > 0) {
        onBlazersChange((prev) => [...prev, ...urls]);
      }
      if (urls.length < files.length) {
        setError("Some blazer images failed to upload. Please try them again.");
      }
    } finally {
      setBlazerUploading(false);
      onBusyChange(-1);
    }
  };

  return (
    <div className="space-y-4">
      {/* Main tie image */}
      <div className="space-y-2">
        <Label>Main Tie Image *</Label>
        <div className="flex items-center gap-3">
          <div className="w-20 h-20 rounded-lg border border-border bg-primary/5 overflow-hidden flex items-center justify-center">
            {tieUploading ? (
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
            ) : tieUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={tieUrl}
                alt="Tie preview"
                className="w-full h-full object-contain"
              />
            ) : (
              <ImagePlus className="w-5 h-5 text-foreground/40" />
            )}
          </div>
          <div className="flex flex-col gap-1">
            <input
              ref={tieInputRef}
              type="file"
              accept="image/*"
              onChange={handleTiePick}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={tieUploading}
              onClick={() => tieInputRef.current?.click()}
            >
              {tieUrl ? "Replace image" : "Choose from gallery"}
            </Button>
            {tieUrl && !tieUploading && (
              <button
                type="button"
                onClick={() => onTieChange("")}
                className="text-xs text-red-500 hover:text-red-700 text-left"
              >
                Remove
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Matching blazers */}
      <div className="space-y-2">
        <Label>
          Matching Blazers ({blazers.length}/{MAX_BLAZERS})
        </Label>
        <div className="flex flex-wrap gap-3">
          {blazers.map((url, i) => (
            <div
              key={`${url}-${i}`}
              className="relative w-20 h-20 rounded-lg border border-border overflow-hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`Blazer ${i + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                aria-label={`Remove blazer ${i + 1}`}
                onClick={() =>
                  onBlazersChange((prev) => prev.filter((_, idx) => idx !== i))
                }
                className="absolute top-1 right-1 rounded-full bg-white/90 p-0.5 text-red-500 hover:text-red-700 shadow"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}

          {blazerUploading && (
            <div className="w-20 h-20 rounded-lg border border-dashed border-border flex items-center justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
            </div>
          )}

          {blazers.length < MAX_BLAZERS && !blazerUploading && (
            <>
              <input
                ref={blazerInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleBlazerPick}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => blazerInputRef.current?.click()}
                className="w-20 h-20 rounded-lg border-2 border-dashed border-border text-foreground/60 hover:text-primary hover:border-primary flex flex-col items-center justify-center gap-1 text-xs"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </>
          )}
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({ ...defaultProduct });
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [bulkProducts, setBulkProducts] = useState([{ ...defaultProduct }]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  // Number of image uploads currently running (Save is disabled while > 0)
  const [uploadingCount, setUploadingCount] = useState(0);

  const handleBusyChange = (delta: number) => {
    setUploadingCount((c) => Math.max(0, c + delta));
  };

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch("/api/products");
        const data = await response.json();
        if (data.success) {
          setProducts(data.data);
        }
      } catch (err) {
        console.error("Failed to load products:", err);
      } finally {
        setIsLoading(false);
      }
    }

    loadProducts();
  }, []);

  const handleAddProduct = () => {
    setIsEditing(false);
    setIsBulkMode(false);
    setEditingProduct(null);
    setFormData({ ...defaultProduct, Matching_Blazers: [] });
    setIsDialogOpen(true);
  };

  const handleBulkAdd = () => {
    setIsEditing(false);
    setIsBulkMode(true);
    setEditingProduct(null);
    setBulkProducts([{ ...defaultProduct, Matching_Blazers: [] }]);
    setIsDialogOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setIsEditing(true);
    setIsBulkMode(false);
    setEditingProduct(product);
    setFormData({
      Product_Name: product.Product_Name,
      Category: product.Category,
      Price: product.Price,
      Description: product.Description || "",
      Tie_Image_URL: product.Tie_Image_URL || "",
      Matching_Blazers: Array.isArray(product.Matching_Blazers)
        ? product.Matching_Blazers
        : [],
    });
    setIsDialogOpen(true);
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setProducts(products.filter((p) => p.Product_ID !== productId));
        setMessage({ type: "success", text: "Product deleted successfully!" });
      } else {
        const data = await response.json();
        setMessage({
          type: "error",
          text: data.error || "Failed to delete product",
        });
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: "An error occurred. Please try again.",
      });
    }
  };

  // ---------- Single mode handlers ----------

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "Price" ? parseFloat(value) || 0 : value,
    }));
  };

  const handleTieChange = (url: string) => {
    setFormData((prev) => ({ ...prev, Tie_Image_URL: url }));
  };

  const handleBlazersChange = (updater: (prev: string[]) => string[]) => {
    setFormData((prev) => ({
      ...prev,
      Matching_Blazers: updater(prev.Matching_Blazers),
    }));
  };

  // ---------- Bulk mode handlers ----------

  const handleBulkChange = (
    index: number,
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setBulkProducts((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        [name]: name === "Price" ? parseFloat(value) || 0 : value,
      };
      return updated;
    });
  };

  const handleBulkTieChange = (index: number, url: string) => {
    setBulkProducts((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], Tie_Image_URL: url };
      return updated;
    });
  };

  const handleBulkBlazersChange = (
    index: number,
    updater: (prev: string[]) => string[],
  ) => {
    setBulkProducts((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        Matching_Blazers: updater(updated[index].Matching_Blazers || []),
      };
      return updated;
    });
  };

  const addBulkRow = () => {
    setBulkProducts((prev) => [
      ...prev,
      { ...defaultProduct, Matching_Blazers: [] },
    ]);
  };

  const removeBulkRow = (index: number) => {
    setBulkProducts((prev) => prev.filter((_, i) => i !== index));
  };

  // ---------- Submit ----------

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadingCount > 0) return;

    // File pickers can't use the browser's "required", so check the tie image here
    const missingTie = isBulkMode
      ? bulkProducts.some((p) => !p.Tie_Image_URL)
      : !formData.Tie_Image_URL;
    if (missingTie) {
      setMessage({
        type: "error",
        text: "Please upload a main image for every tie.",
      });
      return;
    }

    setIsSubmitting(true);
    setMessage({ type: "", text: "" });

    try {
      if (isBulkMode) {
        const response = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bulk: bulkProducts }),
        });

        const data = await response.json();

        if (response.ok) {
          setMessage({ type: "success", text: "Products added successfully!" });
          setIsDialogOpen(false);
        } else {
          setMessage({
            type: "error",
            text: data.error || "Failed to add products",
          });
        }
      } else {
        const url =
          isEditing && editingProduct
            ? `/api/products/${editingProduct.Product_ID}`
            : "/api/products";

        const method = isEditing ? "PUT" : "POST";

        const response = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });

        const data = await response.json();

        if (response.ok) {
          setMessage({
            type: "success",
            text: isEditing
              ? "Product updated successfully!"
              : "Product added successfully!",
          });
          setIsDialogOpen(false);
        } else {
          setMessage({
            type: "error",
            text: data.error || "Failed to save product",
          });
        }
      }

      // Refresh the product list
      const productsResponse = await fetch("/api/products");
      const productsData = await productsResponse.json();
      if (productsData.success) {
        setProducts(productsData.data);
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: "An error occurred. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitDisabled = isSubmitting || uploadingCount > 0;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex justify-between items-start"
      >
        <div>
          <h1 className="text-3xl font-bold text-primary">Products</h1>
          <p className="text-foreground/60 mt-1">Manage your tie inventory</p>
        </div>
        <div className="flex gap-2 text-primary">
          <Button
            onClick={handleBulkAdd}
            variant="outline"
            className="flex items-center gap-2 text-primary"
          >
            <Plus className="w-4 h-4 text-primary" />
            Bulk Add
          </Button>
          <Button
            onClick={handleAddProduct}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Tie
          </Button>
        </div>
      </motion.div>

      {message.text && (
        <div
          className={`p-4 rounded-lg ${
            message.type === "success"
              ? "bg-green-50 text-green-800"
              : "bg-red-50 text-red-800"
          }`}
        >
          {message.text}
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-lg overflow-hidden"
      >
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-6 h-6 border-4 border-accent/30 border-t-accent rounded-full animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="p-8 text-center text-foreground/60">
            No products found. Add your first tie to get started.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-primary/5">
                  <th className="px-6 py-3 text-left font-semibold text-primary">
                    Tie
                  </th>
                  <th className="px-6 py-3 text-left font-semibold text-primary">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left font-semibold text-primary">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left font-semibold text-primary">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((product: any, index: number) => (
                  <tr
                    key={`${product.Product_ID}-${index}`}
                    className="border-b border-border hover:bg-primary/5 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {product.Tie_Image_URL && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.Tie_Image_URL}
                            alt={product.Product_Name}
                            className="w-10 h-10 rounded object-cover"
                          />
                        )}
                        <div>
                          <p className="text-foreground font-medium">
                            {product.Product_Name}
                          </p>
                          <p className="text-xs text-foreground/60">
                            {product.Description?.substring(0, 50)}
                            {product.Description &&
                            product.Description.length > 50
                              ? "..."
                              : ""}
                          </p>
                          {Array.isArray(product.Matching_Blazers) &&
                            product.Matching_Blazers.length > 0 && (
                              <div className="flex gap-1 mt-1">
                                {product.Matching_Blazers.map(
                                  (url: string, i: number) => (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      key={i}
                                      src={url}
                                      alt={`Match ${i + 1}`}
                                      className="w-6 h-6 rounded object-cover border border-border"
                                    />
                                  ),
                                )}
                              </div>
                            )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-foreground/60">
                      {product.Category}
                    </td>
                    <td className="px-6 py-4 font-semibold text-primary">
                      GHS {Number(product.Price).toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditProduct(product)}
                          className="p-2 hover:bg-accent/10 rounded transition-colors"
                        >
                          <Edit2 className="w-4 h-4 text-foreground/60" />
                        </button>
                        <button
                          onClick={() =>
                            handleDeleteProduct(product.Product_ID)
                          }
                          className="p-2 hover:bg-red-500/20 rounded transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* Add/Edit/Bulk Add Product Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isEditing
                ? "Edit Tie"
                : isBulkMode
                  ? "Bulk Add Ties"
                  : "Add New Tie"}
            </DialogTitle>
          </DialogHeader>

          {isBulkMode ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              {bulkProducts.map((prod, index) => (
                <div
                  key={index}
                  className="p-4 border border-border rounded-lg space-y-4 relative"
                >
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-primary">
                      Tie {index + 1}
                    </h3>
                    {bulkProducts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeBulkRow(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div>
                    <Label>Tie Name *</Label>
                    <Input
                      name="Product_Name"
                      value={prod.Product_Name}
                      onChange={(e) => handleBulkChange(index, e)}
                      required
                    />
                  </div>
                  <div>
                    <Label>Category *</Label>
                    <select
                      name="Category"
                      value={prod.Category}
                      onChange={(e) => handleBulkChange(index, e)}
                      className="w-full px-4 py-2 border border-border rounded-lg"
                      required
                    >
                      <option value="">Select a category</option>
                      {PRODUCT_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label>Price (GHS) *</Label>
                    <Input
                      name="Price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={prod.Price}
                      onChange={(e) => handleBulkChange(index, e)}
                      required
                    />
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea
                      name="Description"
                      value={prod.Description}
                      onChange={(e) => handleBulkChange(index, e)}
                      rows={2}
                    />
                  </div>

                  <ImageFields
                    tieUrl={prod.Tie_Image_URL}
                    blazers={prod.Matching_Blazers || []}
                    onTieChange={(url) => handleBulkTieChange(index, url)}
                    onBlazersChange={(updater) =>
                      handleBulkBlazersChange(index, updater)
                    }
                    onBusyChange={handleBusyChange}
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={addBulkRow}
                className="w-full py-2 border-2 border-dashed border-border rounded-lg text-foreground/60 hover:text-primary hover:border-primary flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add Another Tie
              </button>
              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitDisabled}>
                  {uploadingCount > 0
                    ? "Uploading images..."
                    : isSubmitting
                      ? "Saving..."
                      : "Add All Ties"}
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="Product_Name">Tie Name *</Label>
                <Input
                  id="Product_Name"
                  name="Product_Name"
                  value={formData.Product_Name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <Label htmlFor="Category">Category *</Label>
                <select
                  id="Category"
                  name="Category"
                  value={formData.Category}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      Category: e.target.value,
                    }))
                  }
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                >
                  <option value="">Select a category</option>
                  {PRODUCT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="Price">Price (GHS) *</Label>
                <Input
                  id="Price"
                  name="Price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.Price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <Label htmlFor="Description">Description</Label>
                <Textarea
                  id="Description"
                  name="Description"
                  value={formData.Description}
                  onChange={handleChange}
                  rows={3}
                />
              </div>

              <ImageFields
                tieUrl={formData.Tie_Image_URL}
                blazers={formData.Matching_Blazers}
                onTieChange={handleTieChange}
                onBlazersChange={handleBlazersChange}
                onBusyChange={handleBusyChange}
              />

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitDisabled}>
                  {uploadingCount > 0
                    ? "Uploading images..."
                    : isSubmitting
                      ? "Saving..."
                      : isEditing
                        ? "Update Tie"
                        : "Add Tie"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
