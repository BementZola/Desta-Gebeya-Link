import Link from 'next/link';
import { Truck, ShieldCheck, MapPin, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';

const FEATURES = [
  { icon: Store, title: 'Wholesale catalog', text: 'Shopkeepers browse products from verified suppliers.' },
  { icon: ShieldCheck, title: 'Escrow payments', text: 'Telebirr-style escrow protects both sides until delivery.' },
  { icon: MapPin, title: 'Live GPS tracking', text: 'Follow deliveries on a live map, updated every few seconds.' },
  { icon: Truck, title: 'OTP delivery proof', text: 'Email OTP confirms receipt and auto-releases payment.' },
];

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <span className="flex items-center gap-2 text-xl font-bold text-brand">
          <Store /> DESTA B2B MARKET
        </span>
        <div className="flex gap-2">
          <Link href="/login"><Button variant="outline">Login</Button></Link>
          <Link href="/register"><Button>Get started</Button></Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-16 text-center">
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Ethiopia’s digital supply chain, from supplier to shop shelf.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
          Connect shopkeepers, suppliers and delivery agents on one platform with
          escrow payments, live delivery tracking and OTP-verified handover.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/register"><Button size="lg">Create an account</Button></Link>
          <Link href="/products"><Button size="lg" variant="outline">Browse products</Button></Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-20 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => (
          <div key={f.title} className="rounded-xl border border-slate-200 bg-white p-6">
            <f.icon className="mb-3 text-brand" />
            <h3 className="font-semibold">{f.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{f.text}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
