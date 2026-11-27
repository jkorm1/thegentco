"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Navigation } from "@/components/common/Navigation";
import { LoginModal } from "@/components/modals/LoginModal";
import { ProductShowcase } from "@/components/landing/ProductShowcase";
import { Footer } from "@/components/common/Footer";

export default function ProductsPage() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const router = useRouter();

  return (
    <main className="bg-background min-h-screen pt-16">
      <Navigation onLoginClick={() => setIsLoginOpen(true)} />
      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <button
          onClick={() => router.back()}
          className="mb-8 flex items-center gap-2 text-sm font-medium text-foreground/70 hover:text-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <h1 className="text-3xl font-extrabold text-primary mb-8">
          All Products
        </h1>
        <ProductShowcase showAll />
      </div>

      <Footer />
    </main>
  );
}
