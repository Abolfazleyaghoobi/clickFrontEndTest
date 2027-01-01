export default function FormError({ text }: { text: string | null }) {
  if (!text) return null;

  return (
    <p
      role="alert"
      className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-3 text-xs leading-6 text-rose-600 dark:text-rose-400"
    >
      {text}
    </p>
  );
}
