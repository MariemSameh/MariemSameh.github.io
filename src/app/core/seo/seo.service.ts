import { Injectable, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { PROFILE } from '../../content/profile';

export interface PageSeo {
  readonly title: string;
  readonly description: string;
  /** Path relative to the site root, e.g. "/projects/wajbah". */
  readonly path: string;
  readonly image?: string;
}

/** Keeps <title>, description, canonical and Open Graph / Twitter tags in sync per route. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);

  update(page: PageSeo): void {
    const base = PROFILE.siteUrl.replace(/\/$/, '');
    const url = base ? `${base}${page.path}` : '';
    const image = page.image ?? '/og-image.png';
    const absImage = base ? `${base}${image}` : image;

    this.title.setTitle(page.title);
    this.meta.updateTag({ name: 'description', content: page.description });
    this.meta.updateTag({ property: 'og:title', content: page.title });
    this.meta.updateTag({ property: 'og:description', content: page.description });
    this.meta.updateTag({ property: 'og:image', content: absImage });
    this.meta.updateTag({ name: 'twitter:title', content: page.title });
    this.meta.updateTag({ name: 'twitter:description', content: page.description });
    this.meta.updateTag({ name: 'twitter:image', content: absImage });

    if (url) {
      this.meta.updateTag({ property: 'og:url', content: url });
      let link = this.doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!link) {
        link = this.doc.createElement('link');
        link.rel = 'canonical';
        this.doc.head.appendChild(link);
      }
      link.href = url;
    }
  }
}
