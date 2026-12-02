import { privacyStrings } from "@/content/privacy";

export default function PrivacyPage() {
  return (
    <article className="prose prose-slate max-w-none">
      <h1>{privacyStrings.title}</h1>
      <p>{privacyStrings.body1}</p>
      <p>{privacyStrings.body2}</p>
    </article>
  );
}