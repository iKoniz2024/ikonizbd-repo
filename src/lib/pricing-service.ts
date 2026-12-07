export interface PricingServiceOption {
  _id: string;
  slug: string;
  title: string;
  isActive?: boolean;
  order?: number;
}

export interface PricingServiceSelection {
  serviceId: string;
  serviceSlug: string;
  serviceTitle: string;
}

export function getActiveSortedServices<T extends PricingServiceOption>(services: T[]): T[] {
  return [...services]
    .filter((s) => s.isActive !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function resolvePricingServiceSelection<T extends PricingServiceOption>(
  selectedValue: string,
  services: T[],
  fallback?: Partial<PricingServiceSelection>
): PricingServiceSelection {
  if (!selectedValue || selectedValue === 'all') {
    return {
      serviceId: '',
      serviceSlug: 'all',
      serviceTitle: 'All Services',
    };
  }

  const found = services.find((s) => s._id === selectedValue || s.slug === selectedValue);
  if (found) {
    return {
      serviceId: found._id,
      serviceSlug: found.slug,
      serviceTitle: found.title,
    };
  }

  return {
    serviceId: selectedValue,
    serviceSlug: fallback?.serviceSlug || selectedValue,
    serviceTitle: fallback?.serviceTitle || selectedValue,
  };
}

export function resolveInitialPricingServiceForm<T extends PricingServiceOption>(
  pkg: { serviceId?: string; serviceSlug?: string; serviceTitle?: string },
  services: T[]
): PricingServiceSelection {
  const matched = services.find(
    (s) =>
      (pkg.serviceId && s._id === pkg.serviceId) ||
      (pkg.serviceSlug && pkg.serviceSlug !== 'all' && s.slug === pkg.serviceSlug)
  );

  if (matched) {
    return {
      serviceId: matched._id,
      serviceSlug: matched.slug,
      serviceTitle: matched.title,
    };
  }

  return {
    serviceId: pkg.serviceId || '',
    serviceSlug: pkg.serviceSlug || 'all',
    serviceTitle: pkg.serviceTitle || 'All Services',
  };
}

export function matchesPricingServiceFilter<T extends PricingServiceOption>(
  pkg: { serviceId?: string; serviceSlug?: string },
  serviceFilter: string,
  services: T[]
): boolean {
  if (!serviceFilter || serviceFilter === 'all') return true;
  if (pkg.serviceId && pkg.serviceId === serviceFilter) return true;
  const selected = services.find((s) => s._id === serviceFilter || s.slug === serviceFilter);
  if (selected) {
    return pkg.serviceSlug === selected.slug;
  }
  return pkg.serviceSlug === serviceFilter;
}
