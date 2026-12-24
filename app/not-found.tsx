import Link from "next/link";

export default function NotFound() {
  return (
    <article className="recipe">
      <header className="title">
        <div>
          <h1>Missing ingredient</h1>
          <p>There’s no page at this address. <Link href="/">See the recipes</Link>.</p>
        </div>
      </header>
    </article>
  );
}
