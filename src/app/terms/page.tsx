import { termsStrings } from "@/content/terms";

export default function TermsPage() {
  return (
    <article className="prose prose-slate max-w-none">
      <h1>{termsStrings.title}</h1>
      <p>
        {termsStrings.body1Intro} <code>{termsStrings.figuresCoverageFile}</code>.
      </p>
      <p>{termsStrings.body2}</p>
    </article>
  );
}