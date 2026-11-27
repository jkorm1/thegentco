"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Product } from "@/types";
import { Plus, Edit2, Trash2, X } from "lucide-react";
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
const defaultProduct = {
  Product_Name: "",
  Category: "",
  Price: 0,
  Description: "",
  Tie_Image_URL: "",
  Matching_Blazers: [] as string[],
};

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
    setFormData({ ...defaultProduct });
    setIsDialogOpen(true);
  };

  const handleBulkAdd = () => {
    setIsEditing(false);
    setIsBulkMode(true);
    setEditingProduct(null);
    setBulkProducts([{ ...defaultProduct }]);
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

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    if (name === "Matching_Blazers") return;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "Price" ? parseFloat(value) || 0 : value,
    }));
  };

  const handleAddBlazer = () => {
    setFormData((prev) => ({
      ...prev,
      Matching_Blazers: [...prev.Matching_Blazers, ""],
    }));
  };

  const handleRemoveBlazer = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      Matching_Blazers: prev.Matching_Blazers.filter((_, i) => i !== index),
    }));
  };

  const handleBlazerChange = (index: number, value: string) => {
    setFormData((prev) => {
      const updatedBlazers = [...prev.Matching_Blazers];
      updatedBlazers[index] = value;
      return { ...prev, Matching_Blazers: updatedBlazers };
    });
  };
  const handleBulkChange = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    if (name === "Matching_Blazers") return;
    setBulkProducts((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        [name]: name === "Price" ? parseFloat(value) || 0 : value,
      };
      return updated;
    });
  };

  const handleAddBulkBlazer = (prodIndex: number) => {
    setBulkProducts((prev) => {
      const updated = [...prev];
      updated[prodIndex] = {
        ...updated[prodIndex],
        Matching_Blazers: [...(updated[prodIndex].Matching_Blazers || []), ""],
      };
      return updated;
    });
  };

  const handleRemoveBulkBlazer = (prodIndex: number, blazerIndex: number) => {
    setBulkProducts((prev) => {
      const updated = [...prev];
      updated[prodIndex] = {
        ...updated[prodIndex],
        Matching_Blazers: updated[prodIndex].Matching_Blazers.filter(
          (_, i) => i !== blazerIndex,
        ),
      };
      return updated;
    });
  };

  const handleBulkBlazerChange = (
    prodIndex: number,
    blazerIndex: number,
    value: string,
  ) => {
    setBulkProducts((prev) => {
      const updated = [...prev];
      const blazers = [...(updated[prodIndex].Matching_Blazers || [])];
      blazers[blazerIndex] = value;
      updated[prodIndex] = {
        ...updated[prodIndex],
        Matching_Blazers: blazers,
      };
      return updated;
    });
  };

  const addBulkRow = () => {
    setBulkProducts((prev) => [...prev, { ...defaultProduct }]);
  };

  const removeBulkRow = (index: number) => {
    setBulkProducts((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
            className="flex items-center gap-2 text-pimary"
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
                      GHS {product.Price.toFixed(2)}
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
                    <Label>price (GHS) *</Label>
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
                  <div>
                    <Label>Main Tie Image URL *</Label>
                    <Input
                      name="Tie_Image_URL"
                      type="url"
                      value={prod.Tie_Image_URL}
                      onChange={(e) => handleBulkChange(index, e)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Matching Blazers Image URLs</Label>
                    {(prod.Matching_Blazers || []).map(
                      (url: string, bIndex: number) => (
                        <div key={bIndex} className="flex gap-2 items-center">
                          <Input
                            type="url"
                            value={url}
                            onChange={(e) =>
                              handleBulkBlazerChange(
                                index,
                                bIndex,
                                e.target.value,
                              )
                            }
                            placeholder={`Blazer ${bIndex + 1} Image URL`}
                            className="flex-1"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveBulkBlazer(index, bIndex)
                            }
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ),
                    )}
                    <button
                      type="button"
                      onClick={() => handleAddBulkBlazer(index)}
                      className="text-sm text-primary hover:underline flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> Add Matching Blazer
                    </button>
                  </div>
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
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Add All Ties"}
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
                  onChange={handleChange}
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

              <div>
                <Label htmlFor="Tie_Image_URL">Main Tie Image URL *</Label>
                <Input
                  id="Tie_Image_URL"
                  name="Tie_Image_URL"
                  type="url"
                  value={formData.Tie_Image_URL}
                  onChange={handleChange}
                  placeholder="https://example.com/tie.jpg"
                  pattern="https?://.+"
                  title="Please enter a valid URL starting with http:// or https://"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Matching Blazers Image URLs</Label>
                {(formData.Matching_Blazers as string[]).map((url, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <Input
                      type="url"
                      value={url}
                      onChange={(e) =>
                        handleBlazerChange(index, e.target.value)
                      }
                      placeholder={`Blazer ${index + 1} Image URL`}
                      className="flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveBlazer(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={handleAddBlazer}
                  className="text-sm text-primary hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Add Matching Blazer
                </button>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting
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
