import type { Metadata } from "next";
import BuyStepsFlow from "./_components/BuyStepsFlow";

export const metadata: Metadata = { title: "خرید استپ" };

export default function BuyStepsPage() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-10 sm:py-14">
      <header className="mb-6 text-center">
        <h1 className="text-2xl font-black text-foreground sm:text-3xl">
          خرید استپ
        </h1>
      </header>
      <BuyStepsFlow />
    </main>
  );
}
