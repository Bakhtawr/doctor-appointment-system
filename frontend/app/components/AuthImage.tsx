"use client";

import { useEffect, useState } from "react";
import { authFetch } from "../lib/auth";

type Props = {
  /** Path stored on the record, e.g. "/uploads/patients/profilePhoto-abc.jpg" */
  src: string;
  alt: string;
  className?: string;
};

/**
 * Shows a protected image. A plain <img> cannot send the login token, so the file is
 * fetched with it and displayed from a temporary object URL.
 */
export default function AuthImage({ src, alt, className }: Props) {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    let url: string | null = null;
    let cancelled = false;

    authFetch(src)
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (!blob || cancelled) return;
        url = URL.createObjectURL(blob);
        setObjectUrl(url);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [src]);

  if (!objectUrl) {
    return <div className={`${className ?? ""} bg-slate-200`} aria-label={alt} />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={objectUrl} alt={alt} className={className} />;
}
