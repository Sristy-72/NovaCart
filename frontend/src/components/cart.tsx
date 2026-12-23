"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingCart } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import products from "@/lib/products.json";

const key = "novacart.cart";
function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  return () => window.removeEventListener("storage", refresh);
}

function readCart() {
  try {
    return localStorage.getItem(key) || "{}";
  } catch {
    return null;
  }
}

function parseCart(value: string): Record<number, number> {
  const data = JSON.parse(value);
  return Object.fromEntries(products.flatMap(({ id, stock }) =>
    Number.isInteger(data?.[id]) && data[id] > 0 ? [[id, Math.min(stock, data[id])]] : []
  ));
}

function updateCart(id: number, stock: number) {
  const cart = parseCart(readCart() ?? "{}");
  if (stock) {
    if (cart[id] >= stock) return "All available units are already in your cart.";
    cart[id] = (cart[id] || 0) + 1;
  } else {
    delete cart[id];
  }
  localStorage.setItem(key, JSON.stringify(cart));
  window.dispatchEvent(new Event("storage"));
  return "Added to cart.";
}

export function AddToCart({ id, stock }: { id: number; stock: number }) {
  const [message, setMessage] = useState("");
  function add() {
    try {
      setMessage(updateCart(id, stock));
    } catch {
      setMessage("Could not save your cart in this browser.");
    }
  }
  return (
    <div>
      <button onClick={add} className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-foreground font-semibold hover:bg-muted">
        <ShoppingCart size={18} /> Add to Cart
      </button>
      <p role="status" className="mt-2 text-sm">
        {message} {message && <Link className="underline" href="/cart">View cart</Link>}
      </p>
    </div>
  );
}

export default function Cart() {
  const raw = useSyncExternalStore(subscribe, readCart, () => "");
  const [failed, setFailed] = useState(false);
  if (raw === "") return <p>Loading cart...</p>;
  if (!raw || failed) return <p>Could not access your cart in this browser.</p>;
  let cart;
  try {
    cart = parseCart(raw);
  } catch {
    return <p>Could not read your saved cart.</p>;
  }
  const items = products.filter(item => cart[item.id]);
  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 py-8">
      <h1 className="text-3xl font-bold">Your cart</h1>
      {!items.length && <p>Your cart is empty.</p>}
      {items.map(item => (
        <div key={item.id} className="flex items-center gap-4 border-b pb-4">
          <Image src={item.imageUrls[0]} alt="" width={80} height={80} className="rounded-lg" />
          <div className="flex-1">
            <Link href={`/products/${item.id}`} className="font-semibold hover:underline">{item.name}</Link>
            <p>{cart[item.id]} x {item.price.toLocaleString("en-IN", { style: "currency", currency: item.currency })}</p>
          </div>
          <button className="cursor-pointer text-sm underline" onClick={() => {
            try { updateCart(item.id, 0); } catch { setFailed(true); }
          }}>Remove</button>
        </div>
      ))}
      <Link href="/products" className="underline">Continue shopping</Link>
    </div>
  );
}
