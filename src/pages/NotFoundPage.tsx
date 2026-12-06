import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => (
  <div className="bg-[#F6F6F3] text-[#111111] pt-28 pb-24">
    <div className="mx-auto max-w-2xl px-6 text-center space-y-5">
      <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5A5A55]">Page Not Found</p>
      <h1 className="font-editorial text-4xl">We couldn’t find that page.</h1>
      <p className="text-sm text-[#5A5A55]">
        It may have been renamed or moved. Try discovering records or searching the directory.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-[#111111] text-white px-5 py-3 font-mono text-xs uppercase tracking-[0.1em]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Home</span>
        </Link>
        <Link
          to="/discover"
          className="inline-flex items-center gap-2 border border-[#111111] px-5 py-3 font-mono text-xs uppercase tracking-[0.1em]"
        >
          <span>Discover</span>
        </Link>
      </div>
    </div>
  </div>
);
