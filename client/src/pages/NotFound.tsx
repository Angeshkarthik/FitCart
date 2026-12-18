import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 lg:px-8">
      <p className="text-xs font-bold tracking-widest text-neutral-500 uppercase">Error 404</p>
      <h1 className="mt-2 font-display text-5xl font-extrabold tracking-tight text-neutral-950 uppercase">
        Page Not Found
      </h1>
      <p className="mt-3 text-sm text-neutral-600">
        The page you are looking for does not exist or has been moved.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-neutral-950 px-6 py-3 text-xs font-bold tracking-widest text-white uppercase transition-colors hover:bg-neutral-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          to="/products"
          className="inline-flex items-center border border-neutral-300 bg-white px-6 py-3 text-xs font-bold tracking-widest text-neutral-950 uppercase transition-colors hover:border-neutral-950"
        >
          Shop Equipment
        </Link>
      </div>
    </div>
  );
}
