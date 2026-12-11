/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Lock,
  ShieldCheck,
  LogOut,
  RefreshCw,
  Loader2,
  Layers,
  Briefcase,
  Plus,
  Pencil,
  Trash2,
  CheckCircle,
  Eye,
  EyeOff,
  Sparkles,
  Star,
  Clock,
  X,
  AlertCircle,
  Image as ImageIcon,
  Home,
  Globe,
  Save,
  Users,
  Building2,
  LayoutDashboard,
  Tags,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { SerializedService, SerializedProject } from '@/lib/cms';
import { MediaFileDetails, MediaFileMeta } from '@/lib/media';
import { HomepageSettings, ProcessSettings, BeforeAfterGalleryItem } from '@/lib/homepage';
import { AboutSettings } from '@/lib/about';
import { SerializedTestimonial } from '@/lib/testimonials';
import { SerializedPricingPackage } from '@/lib/pricing';
import type { SerializedClientBrand } from '@/lib/brands';
import type { ContactSettings } from '@/lib/contact';
import type { SeoSettings } from '@/lib/seo';
import { normalizeCategoryName, type CmsCategory, type CmsCategoryType } from '@/lib/categories';
import {
  notifySiteContentUpdated,
  SITE_CONTENT_UPDATED_EVENT,
} from '@/components/providers/SiteContentSync';
import { useRouter } from 'next/navigation';

const TabLoadingFallback = () => (
  <div className="py-20 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
    <Loader2 className="w-8 h-8 animate-spin mx-auto text-sky-600 mb-2" />
    <p className="text-xs text-slate-500">Loading module...</p>
  </div>
);

const OverviewAnalyticsView = dynamic(
  () => import('@/components/admin/OverviewAnalyticsView').then((m) => m.OverviewAnalyticsView),
  { loading: TabLoadingFallback }
);
const InquiriesCMSView = dynamic(
  () => import('@/components/admin/InquiriesCMSView').then((m) => m.InquiriesCMSView),
  { loading: TabLoadingFallback }
);
const GalleryCMSView = dynamic(
  () => import('@/components/admin/GalleryCMSView').then((m) => m.GalleryCMSView),
  { loading: TabLoadingFallback }
);
const GalleryImagePicker = dynamic(
  () => import('@/components/admin/GalleryImagePicker').then((m) => m.GalleryImagePicker),
  { ssr: false }
);
const AboutCMSView = dynamic(() => import('@/components/admin/AboutCMSView'), {
  loading: TabLoadingFallback,
});
const TestimonialsCMSView = dynamic(() => import('@/components/admin/TestimonialsCMSView'), {
  loading: TabLoadingFallback,
});
const PricingCMSView = dynamic(() => import('@/components/admin/PricingCMSView'), {
  loading: TabLoadingFallback,
});
const BrandsCMSView = dynamic(
  () => import('@/components/admin/BrandsCMSView').then((m) => m.BrandsCMSView),
  { loading: TabLoadingFallback }
);
const ProcessCMSView = dynamic(
  () => import('@/components/admin/ProcessCMSView').then((m) => m.ProcessCMSView),
  { loading: TabLoadingFallback }
);
const ContactCMSView = dynamic(
  () => import('@/components/admin/ContactCMSView').then((m) => m.ContactCMSView),
  { loading: TabLoadingFallback }
);
const SeoCMSView = dynamic(
  () => import('@/components/admin/SeoCMSView').then((m) => m.SeoCMSView),
  { loading: TabLoadingFallback }
);
const CategoryCMSView = dynamic(
  () => import('@/components/admin/CategoryCMSView').then((m) => m.CategoryCMSView),
  { loading: TabLoadingFallback }
);
const AdminConfirmModal = dynamic(
  () => import('@/components/admin/AdminConfirmModal').then((m) => m.AdminConfirmModal),
  { ssr: false }
);

type TabType =
  | 'overview'
  | 'inquiries'
  | 'services'
  | 'projects'
  | 'gallery'
  | 'homepage'
  | 'about'
  | 'team'
  | 'testimonials'
  | 'pricing'
  | 'brands'
  | 'process'
  | 'contact'
  | 'seo'
  | 'categories';

const DYNAMIC_HOMEPAGE_SECTION_IDS = new Set<string>([
  'hero',
  'whyUs',
  'stats',
  'services',
  'beforeAfter',
  'portfolio',
  'process',
  'testimonials',
  'finalCta',
]);

function filterDynamicHomepageSections(settings: HomepageSettings): HomepageSettings {
  const sections = settings.sections
    .filter((section) => DYNAMIC_HOMEPAGE_SECTION_IDS.has(section.id))
    .sort((a, b) => a.order - b.order)
    .map((section, index) => ({ ...section, order: index + 1 }));

  return { ...settings, sections, dynamicSectionsVersion: 3 };
}

interface AdminNavItem {
  key: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  iconClassName?: string;
  active: boolean;
  badge?: number;
  onClick: () => void;
}

function AdminSidebarNav({
  items,
  collapsed,
  onAfterSelect,
}: {
  items: AdminNavItem[];
  collapsed: boolean;
  onAfterSelect?: () => void;
}) {
  return (
    <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto no-scrollbar px-3 py-3 space-y-1">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.key}
            type="button"
            title={collapsed ? item.label : undefined}
            onClick={() => {
              item.onClick();
              onAfterSelect?.();
            }}
            className={`group relative w-full flex items-center ${collapsed ? 'justify-center px-2.5' : 'justify-between px-3.5'
              } py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 ${item.active
                ? 'bg-sky-600 text-white shadow-md shadow-sky-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <Icon
                className={`w-4 h-4 shrink-0 ${item.active ? 'text-white' : item.iconClassName || ''
                  }`}
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </span>
            {!collapsed && typeof item.badge === 'number' && (
              <span
                className={`ml-2 px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${item.active
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}

function AdminSidebarBrand({
  companyLogo,
  companyName,
}: {
  companyLogo?: string;
  companyName?: string;
}) {
  const label = companyName?.trim() || 'Admin CMS';
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      {companyLogo ? (
        <div className="w-9 h-9 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center shadow-xs overflow-hidden shrink-0">
          <img
            src={companyLogo}
            alt={`${label} logo`}
            className="w-full h-full object-contain p-1"
          />
        </div>
      ) : (
        <span className="p-2 rounded-xl bg-sky-600 text-white shadow-sm shadow-sky-600/20 shrink-0">
          <ShieldCheck className="w-4 h-4" />
        </span>
      )}
      <span className="text-sm font-extrabold tracking-tight truncate">{label}</span>
    </div>
  );
}

export function AdminDashboardContent() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  // Login form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Toast notification
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Services State
  const [services, setServices] = useState<SerializedService[]>([]);
  const [fetchingServices, setFetchingServices] = useState(false);
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<SerializedService | null>(null);
  const [savingService, setSavingService] = useState(false);
  const [featureInput, setFeatureInput] = useState('');
  const [categories, setCategories] = useState<CmsCategory[]>([]);
  const [fetchingCategories, setFetchingCategories] = useState(false);
  const categoriesRequestId = useRef(0);
  const [serviceForm, setServiceForm] = useState({
    title: '',
    slug: '',
    category: '',
    shortDesc: '',
    fullDesc: '',
    startingPrice: '$0.99 / image',
    turnaround: '12-24 hours',
    beforeImage: '',
    afterImage: '',
    gallery: [] as string[],
    popular: false,
    isActive: true,
    order: 1,
    features: [] as string[],
  });

  // Projects State
  const [projects, setProjects] = useState<SerializedProject[]>([]);
  const [fetchingProjects, setFetchingProjects] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<SerializedProject | null>(null);
  const [savingProject, setSavingProject] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [projectForm, setProjectForm] = useState({
    title: '',
    slug: '',
    category: '',
    clientType: 'Commercial Client',
    turnaroundTime: '12 Hours',
    beforeImage: '',
    afterImage: '',
    description: '',
    metrics: '99.9% Cleanliness • 4K Export',
    gallery: [] as string[],
    isFeatured: false,
    isActive: true,
    order: 1,
    tags: [] as string[],
  });

  // Shared Gallery CMS state
  const [mediaFiles, setMediaFiles] = useState<MediaFileMeta[]>([]);
  const [fetchingMedia, setFetchingMedia] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Homepage CMS State
  const [homepageSettings, setHomepageSettings] = useState<HomepageSettings | null>(null);
  const [fetchingHomepage, setFetchingHomepage] = useState(false);
  const [savingHomepage, setSavingHomepage] = useState(false);
  const [homepageSubTab, setHomepageSubTab] = useState<
    'beforeAfter' | 'stats' | 'finalCta' | 'services' | 'portfolio' | 'testimonials'
  >('stats');

  // About Us CMS State
  const [aboutSettings, setAboutSettings] = useState<AboutSettings | null>(null);
  const [fetchingAbout, setFetchingAbout] = useState(false);
  const [savingAbout, setSavingAbout] = useState(false);
  const [activeTeamMemberIndex, setActiveTeamMemberIndex] = useState<number | null>(null);

  // Testimonials CMS State
  const [testimonialsList, setTestimonialsList] = useState<SerializedTestimonial[]>([]);
  const testimonialsRequestId = useRef(0);
  const [testimonialsTotal, setTestimonialsTotal] = useState(0);
  const [testimonialsPage, setTestimonialsPage] = useState(1);
  const [testimonialsTotalPages, setTestimonialsTotalPages] = useState(1);
  const [fetchingTestimonials, setFetchingTestimonials] = useState(false);
  const [testimonialSearch, setTestimonialSearch] = useState('');
  const [testimonialStatusFilter, setTestimonialStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [testimonialFeaturedFilter, setTestimonialFeaturedFilter] = useState<'all' | 'featured' | 'standard'>('all');
  const [testimonialRatingFilter, setTestimonialRatingFilter] = useState('all');

  // Pricing Packages CMS State
  const [pricingPackages, setPricingPackages] = useState<SerializedPricingPackage[]>([]);
  const [fetchingPricing, setFetchingPricing] = useState(false);

  // Client Brands & Logos CMS State
  const [brandsList, setBrandsList] = useState<SerializedClientBrand[]>([]);
  const [fetchingBrands, setFetchingBrands] = useState(false);

  // Contact & Social CMS State
  const [contactSettings, setContactSettings] = useState<ContactSettings | null>(null);
  const [fetchingContact, setFetchingContact] = useState(false);

  // Centralized SEO & Metadata CMS State
  const [seoSettings, setSeoSettings] = useState<SeoSettings | null>(null);
  const [fetchingSeo, setFetchingSeo] = useState(false);

  // Media Picker Dialog State
  const [mediaPicker, setMediaPicker] = useState<{
    open: boolean;
    title: string;
    multiple?: boolean;
    targetField?:
    | 'service-before'
    | 'service-after'
    | 'service-gallery'
    | 'project-before'
    | 'project-after'
    | 'project-gallery'
    | 'homepage-before'
    | 'homepage-after'
    | 'homepage-og'
    | 'about-hero'
    | 'about-story'
    | 'about-mission'
    | 'about-vision'
    | 'about-team'
    | 'about-og';
    onSelect?: (url: string) => void;
  } | null>(null);

  // Delete confirmation
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    type: 'service' | 'project' | 'media';
    id: string;
    title: string;
    file?: MediaFileMeta;
  } | null>(null);

  // Universal Update & Action confirmation modal
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    type?: 'update' | 'delete';
    title?: string;
    message?: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm: () => void | Promise<void>;
    onCancel?: () => void;
  } | null>(null);

  // Responsive sidebar & mobile drawer state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const fetchAndSyncSite = async (input: RequestInfo | URL, init: RequestInit) => {
    const response = await fetch(input, init);
    if (response.ok) {
      router.refresh();
      notifySiteContentUpdated();
    }
    return response;
  };

  // Fetch functions
  const fetchServices = useCallback(async () => {
    setFetchingServices(true);
    try {
      const res = await fetch('/api/services?all=true', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success) {
        setServices(data.services || []);
      } else {
        showToast(data.error || 'Failed to load services.', 'error');
      }
    } catch (err) {
      console.error('Fetch services error:', err);
      showToast('Network error loading services.', 'error');
    } finally {
      setFetchingServices(false);
    }
  }, []);

  const fetchProjects = useCallback(async () => {
    setFetchingProjects(true);
    try {
      const res = await fetch('/api/projects?all=true', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success) {
        setProjects(data.projects || []);
      } else {
        showToast(data.error || 'Failed to load projects.', 'error');
      }
    } catch (err) {
      console.error('Fetch projects error:', err);
      showToast('Network error loading projects.', 'error');
    } finally {
      setFetchingProjects(false);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    const requestId = ++categoriesRequestId.current;
    setFetchingCategories(true);
    try {
      const res = await fetch('/api/admin/categories', { cache: 'no-store' });
      const data = await res.json();
      if (requestId !== categoriesRequestId.current) return;
      if (res.ok && data.success) {
        setCategories(data.categories || []);
      } else {
        showToast(data.error || 'Failed to load categories.', 'error');
      }
    } catch (error) {
      console.error('Fetch categories error:', error);
      if (requestId === categoriesRequestId.current) {
        showToast('Network error loading categories.', 'error');
      }
    } finally {
      if (requestId === categoriesRequestId.current) setFetchingCategories(false);
    }
  }, []);

  const fetchMedia = useCallback(async (searchQuery?: string) => {
    setFetchingMedia(true);
    try {
      const url = searchQuery ? `/api/media?search=${encodeURIComponent(searchQuery)}` : '/api/media';
      const res = await fetch(url, { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success) {
        setMediaFiles(data.files || []);
      } else {
        showToast(data.error || 'Failed to load Gallery images.', 'error');
      }
    } catch (err) {
      console.error('Fetch media error:', err);
      showToast('Network error loading Gallery images.', 'error');
    } finally {
      setFetchingMedia(false);
    }
  }, []);

  const fetchHomepage = useCallback(async () => {
    setFetchingHomepage(true);
    try {
      const res = await fetch('/api/homepage', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success && data.settings) {
        setHomepageSettings(filterDynamicHomepageSections(data.settings));
      } else {
        showToast(data.error || 'Failed to load homepage settings.', 'error');
      }
    } catch (err) {
      console.error('Fetch homepage error:', err);
      showToast('Network error loading homepage settings.', 'error');
    } finally {
      setFetchingHomepage(false);
    }
  }, []);

  const fetchAbout = useCallback(async () => {
    setFetchingAbout(true);
    try {
      const res = await fetch('/api/about', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success && data.settings) {
        setAboutSettings(data.settings);
      } else {
        showToast(data.error || 'Failed to load About Us settings.', 'error');
      }
    } catch (err) {
      console.error('Fetch about error:', err);
      showToast('Network error loading About Us settings.', 'error');
    } finally {
      setFetchingAbout(false);
    }
  }, []);

  const fetchTestimonials = useCallback(
    async (
      overridePage?: number,
      overrideSearch?: string,
      overrideStatus?: string,
      overrideFeatured?: string,
      overrideRating?: string
    ) => {
      const requestId = ++testimonialsRequestId.current;
      setFetchingTestimonials(true);
      try {
        const p = overridePage !== undefined ? overridePage : testimonialsPage;
        const s = overrideSearch !== undefined ? overrideSearch : testimonialSearch;
        const st = overrideStatus !== undefined ? overrideStatus : testimonialStatusFilter;
        const f = overrideFeatured !== undefined ? overrideFeatured : testimonialFeaturedFilter;
        const r = overrideRating !== undefined ? overrideRating : testimonialRatingFilter;

        const params = new URLSearchParams();
        params.set('page', String(p));
        params.set('limit', '10');
        if (s.trim()) params.set('search', s.trim());
        if (st !== 'all') params.set('status', st);
        if (f === 'featured') params.set('featured', 'true');
        if (f === 'standard') params.set('featured', 'false');
        if (r !== 'all') params.set('rating', r);

        const res = await fetch(`/api/testimonials?${params.toString()}`, { cache: 'no-store' });
        const data = await res.json();
        if (requestId !== testimonialsRequestId.current) return;
        if (res.ok && data.success) {
          setTestimonialsList(data.testimonials || []);
          setTestimonialsTotal(data.total || 0);
          setTestimonialsPage(data.page || 1);
          setTestimonialsTotalPages(data.totalPages || 1);
        } else {
          showToast(data.error || 'Failed to load testimonials.', 'error');
        }
      } catch (err) {
        console.error('Fetch testimonials error:', err);
        if (requestId === testimonialsRequestId.current) {
          showToast('Network error loading testimonials.', 'error');
        }
      } finally {
        if (requestId === testimonialsRequestId.current) setFetchingTestimonials(false);
      }
    },
    [
      testimonialsPage,
      testimonialSearch,
      testimonialStatusFilter,
      testimonialFeaturedFilter,
      testimonialRatingFilter,
    ]
  );

  const fetchPricingPackages = useCallback(async () => {
    setFetchingPricing(true);
    try {
      const res = await fetch('/api/pricing?status=all', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success) {
        setPricingPackages(data.packages || []);
      } else {
        showToast(data.error || 'Failed to load pricing packages.', 'error');
      }
    } catch (err) {
      console.error('Fetch pricing packages error:', err);
      showToast('Network error loading pricing packages.', 'error');
    } finally {
      setFetchingPricing(false);
    }
  }, []);

  const fetchBrands = useCallback(async () => {
    setFetchingBrands(true);
    try {
      const res = await fetch('/api/brands?status=all', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success) {
        setBrandsList(data.brands || []);
      } else {
        showToast(data.error || 'Failed to load client brands.', 'error');
      }
    } catch (err) {
      console.error('Fetch brands error:', err);
      showToast('Network error loading client brands.', 'error');
    } finally {
      setFetchingBrands(false);
    }
  }, []);

  const fetchContactSettings = useCallback(async () => {
    setFetchingContact(true);
    try {
      const res = await fetch('/api/contact-settings', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success && data.settings) {
        setContactSettings(data.settings);
      } else {
        showToast(data.error || 'Failed to load company profile.', 'error');
      }
    } catch (err) {
      console.error('Fetch contact settings error:', err);
      showToast('Network error loading company profile.', 'error');
    } finally {
      setFetchingContact(false);
    }
  }, []);

  const fetchSeoSettings = useCallback(async () => {
    setFetchingSeo(true);
    try {
      const res = await fetch('/api/seo-settings', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success && data.settings) {
        setSeoSettings(data.settings);
      } else {
        showToast(data.error || 'Failed to load SEO settings.', 'error');
      }
    } catch (err) {
      console.error('Fetch SEO settings error:', err);
      showToast('Network error loading SEO settings.', 'error');
    } finally {
      setFetchingSeo(false);
    }
  }, []);

  const saveCategory = async (input: {
    id?: string;
    name: string;
    type?: CmsCategoryType;
  }): Promise<boolean> => {
    try {
      const editingCategory = input.id
        ? categories.find((category) => category.id === input.id)
        : undefined;
      const res = await fetchAndSyncSite(
        input.id ? `/api/admin/categories/${input.id}` : '/api/admin/categories',
        {
          method: input.id ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input.id ? { name: input.name } : { name: input.name, type: input.type }),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Failed to save category.', 'error');
        return false;
      }

      await fetchCategories();
      if (editingCategory?.type === 'service') await fetchServices();
      if (editingCategory?.type === 'portfolio') await fetchProjects();
      showToast(input.id ? 'Category updated successfully.' : 'Category created successfully.');
      return true;
    } catch (error) {
      console.error('Save category error:', error);
      showToast('Network error saving category.', 'error');
      return false;
    }
  };

  const toggleCategoryStatus = async (category: CmsCategory, isActive: boolean): Promise<boolean> => {
    try {
      const res = await fetchAndSyncSite(`/api/admin/categories/${category.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Failed to update category status.', 'error');
        return false;
      }

      await fetchCategories();
      if (category.type === 'service') await fetchServices();
      else await fetchProjects();
      showToast(`Category ${isActive ? 'activated' : 'deactivated'}.`);
      return true;
    } catch (error) {
      console.error('Update category status error:', error);
      showToast('Network error updating category status.', 'error');
      return false;
    }
  };

  const deleteCategory = async (category: CmsCategory): Promise<boolean> => {
    try {
      const res = await fetchAndSyncSite(`/api/admin/categories/${category.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Failed to delete category.', 'error');
        return false;
      }

      await fetchCategories();
      showToast('Category deleted successfully.');
      return true;
    } catch (error) {
      console.error('Delete category error:', error);
      showToast('Network error deleting category.', 'error');
      return false;
    }
  };

  const loadedResourcesRef = useRef<Set<string>>(new Set());

  const ensureResourceLoaded = useCallback(
    (key: string, fetcher: () => Promise<unknown> | void) => {
      if (loadedResourcesRef.current.has(key)) return;
      loadedResourcesRef.current.add(key);
      void fetcher();
    },
    []
  );

  const loadActiveTabData = useCallback(
    (forceRefresh = false) => {
      if (forceRefresh) {
        loadedResourcesRef.current.clear();
      }

      switch (activeTab) {
        case 'services':
          ensureResourceLoaded('services', fetchServices);
          ensureResourceLoaded('categories', fetchCategories);
          break;
        case 'projects':
          ensureResourceLoaded('projects', fetchProjects);
          ensureResourceLoaded('categories', fetchCategories);
          break;
        case 'categories':
          ensureResourceLoaded('categories', fetchCategories);
          break;
        case 'gallery':
          ensureResourceLoaded('media', () => fetchMedia());
          break;
        case 'homepage':
          ensureResourceLoaded('homepage', fetchHomepage);
          if (homepageSubTab === 'services') {
            ensureResourceLoaded('services', fetchServices);
            ensureResourceLoaded('categories', fetchCategories);
          }
          if (homepageSubTab === 'portfolio') {
            ensureResourceLoaded('projects', fetchProjects);
            ensureResourceLoaded('categories', fetchCategories);
          }
          if (homepageSubTab === 'testimonials') ensureResourceLoaded('testimonials', () => fetchTestimonials());
          break;
        case 'about':
        case 'team':
          ensureResourceLoaded('about', fetchAbout);
          break;
        case 'testimonials':
          ensureResourceLoaded('testimonials', () => fetchTestimonials());
          break;
        case 'pricing':
          ensureResourceLoaded('pricing', fetchPricingPackages);
          loadedResourcesRef.current.add('services');
          void fetchServices();
          break;
        case 'brands':
          ensureResourceLoaded('brands', fetchBrands);
          break;
        case 'process':
          ensureResourceLoaded('homepage', fetchHomepage);
          break;
        case 'contact':
          ensureResourceLoaded('contact', fetchContactSettings);
          break;
        case 'seo':
          ensureResourceLoaded('seo', fetchSeoSettings);
          break;
        case 'overview':
        case 'inquiries':
        default:
          break;
      }
    },
    [
      activeTab,
      homepageSubTab,
      ensureResourceLoaded,
      fetchServices,
      fetchCategories,
      fetchProjects,
      fetchMedia,
      fetchHomepage,
      fetchAbout,
      fetchTestimonials,
      fetchPricingPackages,
      fetchBrands,
      fetchContactSettings,
      fetchSeoSettings,
    ]
  );

  // Lock outer document scroll on Admin pages so only the dashboard content pane scrolls
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevGutter = html.style.scrollbarGutter;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    html.style.scrollbarGutter = 'auto';

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      html.style.scrollbarGutter = prevGutter;
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        loadActiveTabData(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, loadActiveTabData]);

  useEffect(() => {
    if (isAuthenticated && mediaPicker?.open) {
      ensureResourceLoaded('media', () => fetchMedia());
    }
  }, [isAuthenticated, mediaPicker?.open, ensureResourceLoaded, fetchMedia]);

  useEffect(() => {
    const handleRemoteContentUpdate = (event: Event) => {
      if (
        !isAuthenticated ||
        !(event instanceof CustomEvent) ||
        event.detail?.remote !== true
      ) {
        return;
      }

      loadActiveTabData(true);
    };

    window.addEventListener(SITE_CONTENT_UPDATED_EVENT, handleRemoteContentUpdate);
    return () => window.removeEventListener(SITE_CONTENT_UPDATED_EVENT, handleRemoteContentUpdate);
  }, [isAuthenticated, loadActiveTabData]);

  const loadAllDashboardData = useCallback(() => {
    const keys = [
      'services',
      'projects',
      'categories',
      'testimonials',
      'pricing',
      'brands',
      'media',
      'homepage',
      'about',
      'contact',
      'seo',
    ];
    for (const key of keys) {
      loadedResourcesRef.current.add(key);
    }
    return Promise.allSettled([
      fetchServices(),
      fetchProjects(),
      fetchCategories(),
      fetchTestimonials(),
      fetchPricingPackages(),
      fetchBrands(),
      fetchMedia(),
      fetchHomepage(),
      fetchAbout(),
      fetchContactSettings(),
      fetchSeoSettings(),
    ]);
  }, [
    fetchServices,
    fetchProjects,
    fetchCategories,
    fetchTestimonials,
    fetchPricingPackages,
    fetchBrands,
    fetchMedia,
    fetchHomepage,
    fetchAbout,
    fetchContactSettings,
    fetchSeoSettings,
  ]);

  const checkSession = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/me', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated) {
          setIsAuthenticated(true);
          void loadAllDashboardData();
          return;
        }
      }
      setIsAuthenticated(false);
    } catch {
      setIsAuthenticated(false);
    }
  }, [loadAllDashboardData]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    checkSession();
  }, [checkSession]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLoginError('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setIsAuthenticated(true);
        await loadAllDashboardData();
        showToast('Signed in successfully!');
      } else {
        setLoginError(data.error || 'Invalid credentials');
      }
    } catch {
      setLoginError('Server connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } catch (err) {
      console.warn('Logout error:', err);
    } finally {
      setIsAuthenticated(false);
      setServices([]);
      setProjects([]);
      setCategories([]);
      setMediaFiles([]);
      setHomepageSettings(null);
      setAboutSettings(null);
      setTestimonialsList([]);
      setPricingPackages([]);
      setBrandsList([]);
      setContactSettings(null);
      setSeoSettings(null);
      showToast('Signed out');
    }
  };

  // -------------------------------------------------------------
  // HOMEPAGE CMS HANDLERS
  // -------------------------------------------------------------
  const executeSaveHomepage = async (settingsToSave: HomepageSettings | null = homepageSettings) => {
    if (!settingsToSave) return;

    setSavingHomepage(true);
    try {
      const res = await fetchAndSyncSite('/api/homepage', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(filterDynamicHomepageSections(settingsToSave)),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Homepage changes saved.');
        setHomepageSettings(filterDynamicHomepageSections(data.settings));
      } else {
        showToast(data.error || 'Failed to save homepage settings', 'error');
      }
    } catch {
      showToast('Network error saving homepage settings', 'error');
    } finally {
      setSavingHomepage(false);
    }
  };

  const handleSaveHomepage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!homepageSettings) return;

    setConfirmDialog({
      isOpen: true,
      type: 'update',
      title: 'Save Homepage Settings?',
      message: 'Are you sure you want to save and publish these changes to the homepage?',
      confirmText: 'Save Changes',
      onConfirm: async () => {
        setConfirmDialog(null);
        await executeSaveHomepage();
      },
    });
  };

  const addBeforeAfterItem = () => {
    setHomepageSettings((current) => {
      if (!current) return current;
      const items = current.beforeAfter.items || [];
      const nextOrder = items.reduce((highest, item) => Math.max(highest, item.order), 0) + 1;
      const newItem: BeforeAfterGalleryItem = {
        id: `before-after-${Date.now()}`,
        title: `Before & After ${nextOrder}`,
        beforeImage: '',
        afterImage: '',
        beforeLabel: 'Before',
        afterLabel: 'After',
        isActive: true,
        order: nextOrder,
      };
      return {
        ...current,
        beforeAfter: { ...current.beforeAfter, items: [...items, newItem] },
      };
    });
  };

  const updateBeforeAfterItem = (id: string, updates: Partial<BeforeAfterGalleryItem>) => {
    setHomepageSettings((current) => current
      ? {
        ...current,
        beforeAfter: {
          ...current.beforeAfter,
          items: (current.beforeAfter.items || []).map((item) =>
            item.id === id ? { ...item, ...updates } : item
          ),
        },
      }
      : current
    );
  };

  const removeBeforeAfterItem = (id: string) => {
    setHomepageSettings((current) => current
      ? {
        ...current,
        beforeAfter: {
          ...current.beforeAfter,
          items: (current.beforeAfter.items || [])
            .filter((item) => item.id !== id)
            .map((item, index) => ({ ...item, order: index + 1 })),
        },
      }
      : current
    );
  };

  const executeSaveAbout = async () => {
    if (!aboutSettings) return;
    setSavingAbout(true);
    try {
      const res = await fetchAndSyncSite('/api/about', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(aboutSettings),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast('About Us content & layout saved successfully!');
        setAboutSettings(data.settings);
      } else {
        showToast(data.error || 'Failed to save About Us content', 'error');
      }
    } catch {
      showToast('Network error saving About Us settings', 'error');
    } finally {
      setSavingAbout(false);
    }
  };

  const handleSaveAbout = async () => {
    if (!aboutSettings) return;
    setConfirmDialog({
      isOpen: true,
      type: 'update',
      title: 'Save About Us Settings?',
      message: 'Are you sure you want to update and publish these changes to the About Us page?',
      confirmText: 'Save Changes',
      onConfirm: async () => {
        setConfirmDialog(null);
        await executeSaveAbout();
      },
    });
  };

  // -------------------------------------------------------------
  // TESTIMONIALS CMS HANDLERS
  // -------------------------------------------------------------
  const executeSaveTestimonial = async (
    data: Partial<SerializedTestimonial>,
    id?: string
  ): Promise<boolean> => {
    try {
      const url = id ? `/api/testimonials/${id}` : '/api/testimonials';
      const method = id ? 'PUT' : 'POST';

      const res = await fetchAndSyncSite(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const resData = await res.json();
      if (res.ok && resData.success) {
        showToast(id ? 'Testimonial updated successfully!' : 'Testimonial created successfully!');
        await fetchTestimonials();
        return true;
      } else {
        showToast(resData.error || 'Failed to save testimonial', 'error');
        return false;
      }
    } catch {
      showToast('Network error saving testimonial', 'error');
      return false;
    }
  };

  const handleSaveTestimonial = async (
    data: Partial<SerializedTestimonial>,
    id?: string
  ): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      setConfirmDialog({
        isOpen: true,
        type: 'update',
        title: id ? 'Update Testimonial?' : 'Add Testimonial?',
        message: `Are you sure you want to ${id ? 'update' : 'add'} the review by "${data.clientName || 'this client'}"?`,
        confirmText: id ? 'Update' : 'Add',
        onConfirm: async () => {
          setConfirmDialog(null);
          const success = await executeSaveTestimonial(data, id);
          resolve(success);
        },
        onCancel: () => resolve(false),
      });
    });
  };

  const handleDeleteTestimonial = async (id: string): Promise<boolean> => {
    try {
      const res = await fetchAndSyncSite(`/api/testimonials/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Testimonial deleted successfully!');
        await fetchTestimonials();
        return true;
      } else {
        showToast(data.error || 'Failed to delete testimonial', 'error');
        return false;
      }
    } catch {
      showToast('Network error deleting testimonial', 'error');
      return false;
    }
  };

  const handleToggleTestimonialActive = async (t: SerializedTestimonial) => {
    try {
      const res = await fetchAndSyncSite(`/api/testimonials/${t._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !t.isActive }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchTestimonials();
        showToast(`Testimonial ${!t.isActive ? 'activated' : 'deactivated'}`);
      } else {
        showToast(data.error || 'Failed to update testimonial status', 'error');
      }
    } catch {
      showToast('Failed to toggle status', 'error');
    }
  };

  const handleToggleTestimonialFeatured = async (t: SerializedTestimonial) => {
    try {
      const res = await fetchAndSyncSite(`/api/testimonials/${t._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFeatured: !t.isFeatured }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchTestimonials();
        showToast(`Testimonial marked as ${!t.isFeatured ? 'featured' : 'standard'}`);
      } else {
        showToast(data.error || 'Failed to update testimonial featured status', 'error');
      }
    } catch {
      showToast('Failed to toggle featured status', 'error');
    }
  };

  // -------------------------------------------------------------
  // PRICING CMS HANDLERS
  // -------------------------------------------------------------
  const executeSavePricingPackage = async (
    data: Partial<SerializedPricingPackage>,
    id?: string
  ): Promise<boolean> => {
    try {
      const url = id ? `/api/pricing/${id}` : '/api/pricing';
      const method = id ? 'PUT' : 'POST';

      const res = await fetchAndSyncSite(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const resData = await res.json();
      if (res.ok && resData.success) {
        showToast(id ? 'Pricing package updated successfully!' : 'Pricing package created successfully!');
        await fetchPricingPackages();
        return true;
      } else {
        showToast(resData.error || 'Failed to save pricing package', 'error');
        return false;
      }
    } catch {
      showToast('Network error saving pricing package', 'error');
      return false;
    }
  };

  const handleSavePricingPackage = async (
    data: Partial<SerializedPricingPackage>,
    id?: string
  ): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      setConfirmDialog({
        isOpen: true,
        type: 'update',
        title: id ? 'Update Pricing Package?' : 'Create Pricing Package?',
        message: `Are you sure you want to ${id ? 'update' : 'create'} the package "${data.name || 'this package'}"?`,
        confirmText: id ? 'Update' : 'Create',
        onConfirm: async () => {
          setConfirmDialog(null);
          const success = await executeSavePricingPackage(data, id);
          resolve(success);
        },
        onCancel: () => resolve(false),
      });
    });
  };

  const handleDeletePricingPackage = async (id: string): Promise<boolean> => {
    try {
      const res = await fetchAndSyncSite(`/api/pricing/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Pricing package deleted successfully!');
        await fetchPricingPackages();
        return true;
      } else {
        showToast(data.error || 'Failed to delete pricing package', 'error');
        return false;
      }
    } catch {
      showToast('Network error deleting pricing package', 'error');
      return false;
    }
  };

  const handleTogglePricingActive = async (pkg: SerializedPricingPackage) => {
    try {
      const res = await fetchAndSyncSite(`/api/pricing/${pkg._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !pkg.isActive }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchPricingPackages();
        showToast(`Package ${!pkg.isActive ? 'activated' : 'deactivated'}`);
      } else {
        showToast(data.error || 'Failed to update package status', 'error');
      }
    } catch {
      showToast('Failed to toggle status', 'error');
    }
  };

  const handleTogglePricingPopular = async (pkg: SerializedPricingPackage) => {
    try {
      const res = await fetchAndSyncSite(`/api/pricing/${pkg._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPopular: !pkg.isPopular }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchPricingPackages();
        showToast(`Package marked as ${!pkg.isPopular ? 'popular' : 'standard'}`);
      } else {
        showToast(data.error || 'Failed to update package popular status', 'error');
      }
    } catch {
      showToast('Failed to toggle popular status', 'error');
    }
  };

  const handleTogglePricingFeatured = async (pkg: SerializedPricingPackage) => {
    try {
      const res = await fetchAndSyncSite(`/api/pricing/${pkg._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFeatured: !pkg.isFeatured }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchPricingPackages();
        showToast(`Package marked as ${!pkg.isFeatured ? 'featured' : 'standard'}`);
      } else {
        showToast(data.error || 'Failed to update package featured status', 'error');
      }
    } catch {
      showToast('Failed to toggle featured status', 'error');
    }
  };

  // -------------------------------------------------------------
  // CLIENT BRANDS & LOGOS CMS HANDLERS
  // -------------------------------------------------------------
  const executeSaveBrand = async (data: Partial<SerializedClientBrand>): Promise<boolean> => {
    try {
      const url = data._id ? `/api/brands/${data._id}` : '/api/brands';
      const method = data._id ? 'PUT' : 'POST';

      const res = await fetchAndSyncSite(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const resData = await res.json();
      if (res.ok && resData.success) {
        showToast(data._id ? 'Brand updated successfully!' : 'Brand created successfully!');
        await fetchBrands();
        return true;
      } else {
        showToast(resData.message || resData.error || 'Failed to save brand', 'error');
        return false;
      }
    } catch {
      showToast('Network error saving brand', 'error');
      return false;
    }
  };

  const handleSaveBrand = async (data: Partial<SerializedClientBrand>): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      setConfirmDialog({
        isOpen: true,
        type: 'update',
        title: data._id ? 'Update Client Brand?' : 'Add Client Brand?',
        message: `Are you sure you want to ${data._id ? 'update' : 'add'} the client brand "${data.name || 'this brand'}"?`,
        confirmText: data._id ? 'Update' : 'Add',
        onConfirm: async () => {
          setConfirmDialog(null);
          const success = await executeSaveBrand(data);
          resolve(success);
        },
        onCancel: () => resolve(false),
      });
    });
  };

  const handleDeleteBrand = async (id: string): Promise<boolean> => {
    try {
      const res = await fetchAndSyncSite(`/api/brands/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Brand deleted successfully!');
        await fetchBrands();
        return true;
      } else {
        showToast(data.message || data.error || 'Failed to delete brand', 'error');
        return false;
      }
    } catch {
      showToast('Network error deleting brand', 'error');
      return false;
    }
  };

  const handleToggleBrandActive = async (brand: SerializedClientBrand) => {
    try {
      const res = await fetchAndSyncSite(`/api/brands/${brand._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !brand.isActive }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchBrands();
        showToast(`Brand ${!brand.isActive ? 'activated' : 'deactivated'}`);
      } else {
        showToast(data.error || 'Failed to update brand status', 'error');
      }
    } catch {
      showToast('Failed to toggle status', 'error');
    }
  };

  const handleToggleBrandFeatured = async (brand: SerializedClientBrand) => {
    try {
      const res = await fetchAndSyncSite(`/api/brands/${brand._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFeatured: !brand.isFeatured }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchBrands();
        showToast(`Brand marked as ${!brand.isFeatured ? 'featured' : 'standard'}`);
      } else {
        showToast(data.error || 'Failed to update brand featured status', 'error');
      }
    } catch {
      showToast('Failed to toggle featured status', 'error');
    }
  };

  // -------------------------------------------------------------
  // WORKFLOW & PROCESS CMS HANDLERS
  // -------------------------------------------------------------
  const executeSaveWorkflow = async (updatedProcess: ProcessSettings): Promise<boolean> => {
    try {
      const res = await fetchAndSyncSite('/api/workflow', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProcess),
      });

      const resData = await res.json();
      if (res.ok && resData.success) {
        showToast('Workflow & Process steps updated successfully!');
        if (homepageSettings) {
          setHomepageSettings({
            ...homepageSettings,
            process: resData.process || updatedProcess,
          });
        }
        return true;
      } else {
        showToast(resData.error || 'Failed to update workflow', 'error');
        return false;
      }
    } catch {
      showToast('Network error updating workflow', 'error');
      return false;
    }
  };

  const handleSaveWorkflow = async (updatedProcess: ProcessSettings): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      setConfirmDialog({
        isOpen: true,
        type: 'update',
        title: 'Update Workflow Steps?',
        message: 'Are you sure you want to save and publish these changes to the workflow steps?',
        confirmText: 'Save Changes',
        onConfirm: async () => {
          setConfirmDialog(null);
          const success = await executeSaveWorkflow(updatedProcess);
          resolve(success);
        },
        onCancel: () => resolve(false),
      });
    });
  };

  // -------------------------------------------------------------
  // CONTACT & SOCIAL CMS HANDLERS
  // -------------------------------------------------------------
  const executeSaveContactSettings = async (settings: ContactSettings): Promise<boolean> => {
    try {
      const res = await fetchAndSyncSite('/api/contact-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      const resData = await res.json();
      if (res.ok && resData.success) {
        showToast('Company profile updated successfully!');
        setContactSettings(resData.settings || settings);
        return true;
      } else {
        showToast(resData.error || 'Failed to update contact settings', 'error');
        return false;
      }
    } catch {
      showToast('Network error updating contact settings', 'error');
      return false;
    }
  };

  const handleSaveContactSettings = async (settings: ContactSettings): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      setConfirmDialog({
        isOpen: true,
        type: 'update',
        title: 'Update Company Profile?',
        message: 'Are you sure you want to save changes to the company profile, contact channels, offices, and social links?',
        confirmText: 'Save Changes',
        onConfirm: async () => {
          setConfirmDialog(null);
          const success = await executeSaveContactSettings(settings);
          resolve(success);
        },
        onCancel: () => resolve(false),
      });
    });
  };

  // -------------------------------------------------------------
  // CENTRALIZED SEO & METADATA CMS HANDLERS
  // -------------------------------------------------------------
  const executeSaveSeoSettings = async (settings: SeoSettings): Promise<boolean> => {
    try {
      const res = await fetchAndSyncSite('/api/seo-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      const resData = await res.json();
      if (res.ok && resData.success) {
        showToast('Search and social settings saved.');
        setSeoSettings(resData.settings || settings);
        return true;
      } else {
        showToast(resData.error || 'Failed to update SEO settings', 'error');
        return false;
      }
    } catch {
      showToast('Network error updating SEO settings', 'error');
      return false;
    }
  };

  const handleSaveSeoSettings = async (settings: SeoSettings): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      setConfirmDialog({
        isOpen: true,
        type: 'update',
        title: 'Update SEO Settings?',
        message: 'Are you sure you want to save and apply these SEO changes across the website?',
        confirmText: 'Save',
        onConfirm: async () => {
          setConfirmDialog(null);
          const success = await executeSaveSeoSettings(settings);
          resolve(success);
        },
        onCancel: () => resolve(false),
      });
    });
  };

  // -------------------------------------------------------------
  // MEDIA UPLOAD & MANAGEMENT HANDLERS
  // -------------------------------------------------------------
  const handleUploadFiles = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    setUploadingMedia(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append('files', f));

      const res = await fetchAndSyncSite('/api/media', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.success) {
        const uploadMessage = data.message || 'Image(s) uploaded successfully!';
        showToast(
          data.errors?.length ? `${uploadMessage} ${data.errors.join(' ')}` : uploadMessage,
          data.errors?.length ? 'error' : 'success'
        );
        await fetchMedia();
        return data.files as MediaFileMeta[];
      } else {
        showToast(data.error || 'Upload failed', 'error');
      }
    } catch {
      showToast('Upload error. Please check network.', 'error');
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSaveMediaDetails = async (
    file: MediaFileMeta,
    details: MediaFileDetails
  ): Promise<boolean> => {
    try {
      const response = await fetchAndSyncSite(`/api/media/${encodeURIComponent(file.filename)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(details),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        showToast(data.error || 'Failed to update image details.', 'error');
        return false;
      }

      showToast('Gallery image details updated.');
      await fetchMedia();
      return true;
    } catch {
      showToast('Network error updating image details.', 'error');
      return false;
    }
  };

  const executeReplaceMediaFile = async (file: MediaFileMeta, replacement: File) => {
    try {
      const formData = new FormData();
      formData.append('file', replacement);
      const response = await fetchAndSyncSite(`/api/media/${encodeURIComponent(file.filename)}`, {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        showToast(data.error || 'Failed to replace image.', 'error');
        await fetchMedia();
        return;
      }

      showToast(data.message || 'Image replaced safely across its current usages.');
      await fetchMedia();
    } catch {
      showToast('Network error replacing image.', 'error');
      await fetchMedia();
    }
  };

  const handleReplaceMediaFile = (file: MediaFileMeta, replacement: File) => {
    const usageCount = file.usage?.length || 0;
    setConfirmDialog({
      isOpen: true,
      type: 'update',
      title: 'Replace Gallery Image?',
      message: usageCount
        ? `The new image will replace this image in all ${usageCount} listed website location(s). The old file will be retained if any references cannot be safely updated.`
        : 'The new image will replace this unused Gallery asset. Its title, category, description, and tags will be kept.',
      confirmText: 'Replace Image',
      onConfirm: async () => {
        setConfirmDialog(null);
        await executeReplaceMediaFile(file, replacement);
      },
    });
  };

  const detachGalleryImageUsages = async (file: MediaFileMeta) => {
    try {
      const response = await fetchAndSyncSite(`/api/media/${encodeURIComponent(file.filename)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'detach' }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        showToast(data.error || 'Failed to detach image references.', 'error');
        await fetchMedia();
        return;
      }

      showToast(data.message || 'Image removed from this page. It remains in the image library.');
      setDeleteDialog(null);
      await fetchMedia();
    } catch {
      showToast('Network error detaching image references.', 'error');
    }
  };

  const replaceGalleryImageUsages = async (
    file: MediaFileMeta,
    replacement: MediaFileMeta
  ) => {
    try {
      const response = await fetchAndSyncSite(`/api/media/${encodeURIComponent(file.filename)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'replace-references',
          replacementFilename: replacement.filename,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        showToast(data.error || 'Failed to replace image references.', 'error');
        await fetchMedia();
        return;
      }

      showToast(data.message || 'Image references updated.');
      await fetchMedia();
    } catch {
      showToast('Network error replacing image references.', 'error');
    }
  };

  const openGalleryReferenceReplacement = (file: MediaFileMeta) => {
    setMediaPicker({
      open: true,
      title: `Replace uses of ${file.title}`,
      onSelect: (url) => {
        const replacement = mediaFiles.find((candidate) => candidate.url === url);
        if (!replacement || replacement.filename === file.filename) {
          showToast('Choose a different image.', 'error');
          return;
        }
        setDeleteDialog(null);
        void replaceGalleryImageUsages(file, replacement);
      },
    });
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Image URL copied to clipboard!');
    } catch {
      showToast('Unable to copy the image URL.', 'error');
    }
  };

  // -------------------------------------------------------------
  // SERVICES CMS HANDLERS
  // -------------------------------------------------------------
  const openNewServiceModal = () => {
    setEditingService(null);
    setServiceForm({
      title: '',
      slug: '',
      category: categories.find((category) => category.type === 'service' && category.isActive)?.name || '',
      shortDesc: '',
      fullDesc: '',
      startingPrice: '$0.99 / image',
      turnaround: '12-24 hours',
      beforeImage: '',
      afterImage: '',
      gallery: [],
      popular: false,
      isActive: true,
      order: services.length + 1,
      features: ['100% Hand-Drawn Pen Tool Paths', 'Transparent or Pure White Background', '24h Delivery'],
    });
    setServiceModalOpen(true);
  };

  const openEditServiceModal = (s: SerializedService) => {
    setEditingService(s);
    setServiceForm({
      title: s.title,
      slug: s.slug,
      category: s.category,
      shortDesc: s.shortDesc,
      fullDesc: s.fullDesc || s.shortDesc,
      startingPrice: s.startingPrice,
      turnaround: s.turnaround || '24 Hours',
      beforeImage: s.beforeImage || '',
      afterImage: s.afterImage || '',
      gallery: s.gallery || [],
      popular: !!s.popular,
      isActive: s.isActive ?? true,
      order: s.order || 1,
      features: s.features || [],
    });
    setServiceModalOpen(true);
  };

  const executeSaveService = async () => {
    setSavingService(true);
    try {
      const url = editingService
        ? `/api/services/${editingService._id}`
        : '/api/services';
      const method = editingService ? 'PUT' : 'POST';

      const res = await fetchAndSyncSite(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(serviceForm),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast(editingService ? 'Service updated successfully!' : 'Service created successfully!');
        setServiceModalOpen(false);
        await fetchServices();
      } else {
        showToast(data.error || 'Failed to save service', 'error');
      }
    } catch {
      showToast('Network error saving service', 'error');
    } finally {
      setSavingService(false);
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceForm.title || !serviceForm.category || !serviceForm.shortDesc || !serviceForm.startingPrice) {
      showToast('Please fill out all required fields', 'error');
      return;
    }

    setConfirmDialog({
      isOpen: true,
      type: 'update',
      title: editingService ? 'Update Service?' : 'Create Service?',
      message: editingService
        ? `Are you sure you want to update "${serviceForm.title}" with these changes?`
        : `Are you sure you want to create and publish "${serviceForm.title}"?`,
      confirmText: editingService ? 'Update' : 'Create',
      onConfirm: async () => {
        setConfirmDialog(null);
        await executeSaveService();
      },
    });
  };

  const toggleServiceActive = async (s: SerializedService) => {
    const nextStatus = !s.isActive;
    setConfirmDialog({
      isOpen: true,
      type: 'update',
      title: `${nextStatus ? 'Activate' : 'Deactivate'} Service?`,
      message: `Are you sure you want to ${nextStatus ? 'activate' : 'deactivate'} "${s.title}"?`,
      confirmText: nextStatus ? 'Activate' : 'Deactivate',
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          const res = await fetchAndSyncSite(`/api/services/${s._id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isActive: nextStatus }),
          });
          const data = await res.json();
          if (res.ok && data.success) {
            await fetchServices();
            showToast(`Service ${nextStatus ? 'activated' : 'deactivated'}`);
          } else {
            showToast(data.error || 'Failed to update service status', 'error');
          }
        } catch {
          showToast('Failed to toggle status', 'error');
        }
      },
    });
  };

  // -------------------------------------------------------------
  // PROJECTS CMS HANDLERS
  // -------------------------------------------------------------
  const openNewProjectModal = () => {
    setEditingProject(null);
    setProjectForm({
      title: '',
      slug: '',
      category: categories.find((category) => category.type === 'portfolio' && category.isActive)?.name || '',
      clientType: 'Commercial Studio',
      turnaroundTime: '12 Hours',
      beforeImage: '',
      afterImage: '',
      description: 'Detailed commercial photo retouching with pixel-level precision.',
      metrics: '99.9% Cleanliness • 4K Export',
      gallery: [],
      isFeatured: false,
      isActive: true,
      order: projects.length + 1,
      tags: ['Jewelry', 'Macro'],
    });
    setProjectModalOpen(true);
  };

  const openEditProjectModal = (p: SerializedProject) => {
    setEditingProject(p);
    setProjectForm({
      title: p.title,
      slug: p.slug,
      category: p.category,
      clientType: p.clientType,
      turnaroundTime: p.turnaroundTime || '24 Hours',
      beforeImage: p.beforeImage || '',
      afterImage: p.afterImage || '',
      description: p.description,
      metrics: p.metrics || 'Commercial Precision',
      gallery: p.gallery || [],
      isFeatured: !!p.isFeatured,
      isActive: p.isActive ?? true,
      order: p.order || 1,
      tags: p.tags || [],
    });
    setProjectModalOpen(true);
  };

  const executeSaveProject = async () => {
    setSavingProject(true);
    try {
      const url = editingProject
        ? `/api/projects/${editingProject._id}`
        : '/api/projects';
      const method = editingProject ? 'PUT' : 'POST';

      const res = await fetchAndSyncSite(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectForm),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast(editingProject ? 'Project updated successfully!' : 'Project created successfully!');
        setProjectModalOpen(false);
        await fetchProjects();
      } else {
        showToast(data.error || 'Failed to save project', 'error');
      }
    } catch {
      showToast('Network error saving project', 'error');
    } finally {
      setSavingProject(false);
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectForm.title || !projectForm.category || !projectForm.description) {
      showToast('Please fill out all required fields', 'error');
      return;
    }

    setConfirmDialog({
      isOpen: true,
      type: 'update',
      title: editingProject ? 'Update Project?' : 'Create Project?',
      message: editingProject
        ? `Are you sure you want to update "${projectForm.title}" with these changes?`
        : `Are you sure you want to create and publish "${projectForm.title}"?`,
      confirmText: editingProject ? 'Update' : 'Create',
      onConfirm: async () => {
        setConfirmDialog(null);
        await executeSaveProject();
      },
    });
  };

  const toggleProjectActive = async (p: SerializedProject) => {
    const nextStatus = !p.isActive;
    setConfirmDialog({
      isOpen: true,
      type: 'update',
      title: `${nextStatus ? 'Activate' : 'Deactivate'} Project?`,
      message: `Are you sure you want to ${nextStatus ? 'activate' : 'deactivate'} "${p.title}"?`,
      confirmText: nextStatus ? 'Activate' : 'Deactivate',
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          const res = await fetchAndSyncSite(`/api/projects/${p._id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isActive: nextStatus }),
          });
          const data = await res.json();
          if (res.ok && data.success) {
            await fetchProjects();
            showToast(`Project ${nextStatus ? 'activated' : 'deactivated'}`);
          } else {
            showToast(data.error || 'Failed to update project status', 'error');
          }
        } catch {
          showToast('Failed to toggle status', 'error');
        }
      },
    });
  };

  // -------------------------------------------------------------
  // DELETE HANDLER
  // -------------------------------------------------------------
  const confirmDelete = async (detachMediaUsages = false) => {
    if (!deleteDialog) return;
    const { type, id } = deleteDialog;

    try {
      let endpoint = '';
      if (type === 'service') endpoint = `/api/services/${id}`;
      else if (type === 'project') endpoint = `/api/projects/${id}`;
      else if (type === 'media') {
        endpoint = `/api/media/${encodeURIComponent(id)}${detachMediaUsages ? '?detach=true' : ''}`;
      }

      const res = await fetchAndSyncSite(endpoint, { method: 'DELETE' });
      const data = await res.json();

      if (!res.ok || !data.success) {
        showToast(data.error || 'Delete failed', 'error');
        if (type === 'media') {
          if (Array.isArray(data.usages)) {
            setDeleteDialog((current) =>
              current?.file ? { ...current, file: { ...current.file, usage: data.usages } } : current
            );
          }
          await fetchMedia();
        }
        return;
      }

      showToast(data.message || `${type.charAt(0).toUpperCase() + type.slice(1)} deleted successfully`);
      if (type === 'service') await fetchServices();
      else if (type === 'project') await fetchProjects();
      else if (type === 'media') await fetchMedia();
      setDeleteDialog(null);
    } catch {
      showToast('Error deleting item', 'error');
    }
  };

  // Handle media selection into forms
  const selectMediaItem = (itemUrl: string) => {
    if (!mediaPicker) return;

    if (mediaPicker.targetField === 'service-before') {
      setServiceForm((prev) => ({ ...prev, beforeImage: itemUrl }));
    } else if (mediaPicker.targetField === 'service-after') {
      setServiceForm((prev) => ({ ...prev, afterImage: itemUrl }));
    } else if (mediaPicker.targetField === 'service-gallery') {
      setServiceForm((prev) => ({
        ...prev,
        gallery: prev.gallery.includes(itemUrl) ? prev.gallery : [...prev.gallery, itemUrl],
      }));
    } else if (mediaPicker.targetField === 'project-before') {
      setProjectForm((prev) => ({ ...prev, beforeImage: itemUrl }));
    } else if (mediaPicker.targetField === 'project-after') {
      setProjectForm((prev) => ({ ...prev, afterImage: itemUrl }));
    } else if (mediaPicker.targetField === 'project-gallery') {
      setProjectForm((prev) => ({
        ...prev,
        gallery: prev.gallery.includes(itemUrl) ? prev.gallery : [...prev.gallery, itemUrl],
      }));
    } else if (mediaPicker.targetField === 'homepage-before' && homepageSettings) {
      setHomepageSettings({
        ...homepageSettings,
        beforeAfter: { ...homepageSettings.beforeAfter, beforeImage: itemUrl },
      });
    } else if (mediaPicker.targetField === 'homepage-after' && homepageSettings) {
      setHomepageSettings({
        ...homepageSettings,
        beforeAfter: { ...homepageSettings.beforeAfter, afterImage: itemUrl },
      });
    } else if (mediaPicker.targetField === 'homepage-og' && homepageSettings) {
      setHomepageSettings({
        ...homepageSettings,
        seo: { ...homepageSettings.seo, ogImage: itemUrl },
      });
    } else if (mediaPicker.targetField === 'about-hero' && aboutSettings) {
      setAboutSettings({
        ...aboutSettings,
        hero: { ...aboutSettings.hero, image: itemUrl },
      });
    } else if (mediaPicker.targetField === 'about-story' && aboutSettings) {
      setAboutSettings({
        ...aboutSettings,
        story: { ...aboutSettings.story, image: itemUrl },
      });
    } else if (mediaPicker.targetField === 'about-mission' && aboutSettings) {
      setAboutSettings({
        ...aboutSettings,
        missionVision: { ...aboutSettings.missionVision, missionImage: itemUrl },
      });
    } else if (mediaPicker.targetField === 'about-vision' && aboutSettings) {
      setAboutSettings({
        ...aboutSettings,
        missionVision: { ...aboutSettings.missionVision, visionImage: itemUrl },
      });
    } else if (mediaPicker.targetField === 'about-og' && aboutSettings) {
      setAboutSettings({
        ...aboutSettings,
        seo: { ...aboutSettings.seo, ogImage: itemUrl },
      });
    } else if (
      mediaPicker.targetField === 'about-team' &&
      aboutSettings &&
      activeTeamMemberIndex !== null
    ) {
      const updated = [...aboutSettings.team.members];
      if (updated[activeTeamMemberIndex]) {
        updated[activeTeamMemberIndex] = {
          ...updated[activeTeamMemberIndex],
          photo: itemUrl,
        };
        setAboutSettings({
          ...aboutSettings,
          team: { ...aboutSettings.team, members: updated },
        });
      }
    }

    if (mediaPicker.onSelect) {
      mediaPicker.onSelect(itemUrl);
    }

    if (!mediaPicker.multiple) {
      setMediaPicker(null);
    }
  };

  // Initial loading state while verifying session cookie
  if (isAuthenticated === null) {
    return (
      <div className="h-dvh overflow-y-auto no-scrollbar py-8 flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex items-center gap-3 text-slate-500 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-sky-600" />
          <span>Verifying secure administrative session...</span>
        </div>
      </div>
    );
  }

  // Login Form
  if (!isAuthenticated) {
    return (
      <div className="h-dvh overflow-y-auto no-scrollbar py-8 flex items-center justify-center bg-slate-100 dark:bg-slate-950 px-3 sm:px-4">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8">
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-sky-600 text-white mx-auto flex items-center justify-center shadow-md shadow-sky-600/30 mb-4">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Sign In</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Sign in with administrative credentials
            </p>
          </div>

          {loginError && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                placeholder="admin@ikoniz.com"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                placeholder="••••••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow-md shadow-sky-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              <span>Authenticate Session</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // AUTHENTICATED DASHBOARD VIEW
  // -------------------------------------------------------------
  const navItems: AdminNavItem[] = [
    {
      key: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
      active: activeTab === 'overview',
      onClick: () => setActiveTab('overview'),
    },
    {
      key: 'inquiries',
      label: 'Inquiries',
      icon: AlertCircle,
      active: activeTab === 'inquiries',
      onClick: () => setActiveTab('inquiries'),
    },
    {
      key: 'homepage',
      label: 'Homepage',
      icon: Home,
      active: activeTab === 'homepage' && (homepageSubTab === 'stats' || homepageSubTab === 'finalCta'),
      onClick: () => {
        setActiveTab('homepage');
        setHomepageSubTab('stats');
        if (!homepageSettings) fetchHomepage();
      },
    },
    {
      key: 'contact',
      label: 'Company Profile',
      icon: Building2,
      iconClassName: 'text-emerald-500',
      active: activeTab === 'contact',
      onClick: () => {
        setActiveTab('contact');
        if (!contactSettings) fetchContactSettings();
      },
    },
    {
      key: 'about',
      label: 'About Us',
      icon: Users,
      active: activeTab === 'about',
      onClick: () => {
        setActiveTab('about');
        if (!aboutSettings) fetchAbout();
      },
    },
    {
      key: 'team',
      label: 'Team Members',
      icon: Users,
      active: activeTab === 'team',
      onClick: () => {
        setActiveTab('team');
        if (!aboutSettings) fetchAbout();
      },
    },
    {
      key: 'services',
      label: 'Services & Pricing',
      icon: Layers,
      active: activeTab === 'homepage' && homepageSubTab === 'services',
      onClick: () => {
        setActiveTab('homepage');
        setHomepageSubTab('services');
        fetchServices();
      },
    },
    {
      key: 'portfolio',
      label: 'Portfolio',
      icon: Briefcase,
      active: activeTab === 'homepage' && homepageSubTab === 'portfolio',
      onClick: () => {
        setActiveTab('homepage');
        setHomepageSubTab('portfolio');
        fetchProjects();
      },
    },
    {
      key: 'beforeAfter',
      label: 'Before & After',
      icon: ImageIcon,
      active: activeTab === 'homepage' && homepageSubTab === 'beforeAfter',
      onClick: () => {
        setActiveTab('homepage');
        setHomepageSubTab('beforeAfter');
      },
    },
    {
      key: 'testimonials',
      label: 'Testimonials',
      icon: Star,
      active: activeTab === 'homepage' && homepageSubTab === 'testimonials',
      onClick: () => {
        setActiveTab('homepage');
        setHomepageSubTab('testimonials');
        fetchTestimonials();
      },
    },
    {
      key: 'categories',
      label: 'Categories',
      icon: Tags,
      active: activeTab === 'categories',
      badge: categories.length,
      onClick: () => {
        setActiveTab('categories');
        fetchCategories();
      },
    },
    {
      key: 'brands',
      label: 'Client Logos',
      icon: Building2,
      iconClassName: 'text-indigo-500',
      active: activeTab === 'brands',
      badge: brandsList.length,
      onClick: () => {
        setActiveTab('brands');
        fetchBrands();
      },
    },
    {
      key: 'gallery',
      label: 'Image Library',
      icon: ImageIcon,
      active: activeTab === 'gallery',
      onClick: () => {
        setActiveTab('gallery');
        fetchMedia();
      },
    },
    {
      key: 'process',
      label: 'Workflow',
      icon: Clock,
      active: activeTab === 'process',
      onClick: () => {
        setActiveTab('process');
        if (!homepageSettings) fetchHomepage();
      },
    },
    {
      key: 'pricing',
      label: 'Pricing Packages',
      icon: Sparkles,
      active: activeTab === 'pricing',
      onClick: () => {
        setActiveTab('pricing');
        fetchPricingPackages();
      },
    },
    {
      key: 'seo',
      label: 'SEO & Sharing',
      icon: Globe,
      active: activeTab === 'seo',
      onClick: () => {
        setActiveTab('seo');
        if (!seoSettings) fetchSeoSettings();
      },
    },
  ];

  return (
    <div className="h-dvh overflow-hidden flex flex-col py-3 sm:py-6 bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Toast Alert */}
      {toast && (
        <div
          className={`fixed bottom-4 left-4 right-4 sm:bottom-6 sm:left-auto sm:right-6 z-50 max-w-[calc(100vw-2rem)] px-4 py-3 rounded-xl shadow-lg border text-sm font-semibold flex items-center gap-2.5 animate-in slide-in-from-bottom-5 ${toast.type === 'error'
            ? 'bg-rose-600 text-white border-rose-700'
            : 'bg-emerald-600 text-white border-emerald-700'
            }`}
        >
          {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Mobile Slide-In Drawer & Overlay */}
      <div
        className={`fixed inset-0 z-50 md:hidden transition-opacity duration-300 ${mobileDrawerOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
          }`}
        aria-hidden={!mobileDrawerOpen}
      >
        <div
          onClick={() => setMobileDrawerOpen(false)}
          className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
        />
        <aside
          aria-label="Mobile admin sidebar"
          className={`relative flex h-full w-72 max-w-[85vw] flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-2xl transition-transform duration-300 ease-out ${mobileDrawerOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
        >
          <div className="flex items-center justify-between px-4 py-4 border-b border-slate-200 dark:border-slate-800">
            <AdminSidebarBrand
              companyLogo={contactSettings?.companyLogo}
              companyName={contactSettings?.companyName}
            />
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              aria-label="Close navigation menu"
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <AdminSidebarNav
            items={navItems}
            collapsed={false}
            onAfterSelect={() => setMobileDrawerOpen(false)}
          />
          <div className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                void loadAllDashboardData();
                showToast('Refreshed data');
                setMobileDrawerOpen(false);
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileDrawerOpen(false);
                void handleLogout();
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-bold hover:bg-rose-100 dark:hover:bg-rose-900 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>
      </div>

      <div className="max-w-[1600px] mx-auto w-full flex-1 min-h-0 px-2 sm:px-5 lg:px-6">
        <div className="flex h-full items-stretch gap-4 lg:gap-5 xl:gap-6 min-h-0">
          {/* Desktop / Tablet Collapsible Left Sidebar */}
          <aside
            aria-label="Admin sidebar"
            className={`hidden md:flex flex-col shrink-0 h-full rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm transition-[width] duration-300 ease-out overflow-hidden ${sidebarCollapsed ? 'w-20' : 'w-56 xl:w-64'
              }`}
          >
            <div
              className={`flex items-center ${sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4'
                } py-4 border-b border-slate-100 dark:border-slate-800`}
            >
              {!sidebarCollapsed && (
                <AdminSidebarBrand
                  companyLogo={contactSettings?.companyLogo}
                  companyName={contactSettings?.companyName}
                />
              )}
              <button
                type="button"
                onClick={() => setSidebarCollapsed((prev) => !prev)}
                aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="w-4 h-4" />
                ) : (
                  <PanelLeftClose className="w-4 h-4" />
                )}
              </button>
            </div>

            <AdminSidebarNav items={navItems} collapsed={sidebarCollapsed} />
          </aside>

          {/* Right Main Dashboard Content */}
          <div className="flex-1 min-w-0 h-full flex flex-col min-h-0">
            {/* Top Header Bar */}
            <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between pb-5 mb-5 border-b border-slate-200 dark:border-slate-800 gap-4">
              <div className="flex items-start sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(true)}
                  aria-label="Open navigation menu"
                  className="md:hidden inline-flex items-center justify-center p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 shadow-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="hidden md:inline-flex p-2 rounded-xl bg-sky-600 text-white shadow-md shadow-sky-600/20">
                      <ShieldCheck className="w-5 h-5" />
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Admin Dashboard</h1>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Update your website content and company details.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    void loadAllDashboardData();
                    showToast('Refreshed data');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-bold hover:bg-rose-100 dark:hover:bg-rose-900 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar pr-1 pb-2">

            {/* ========================================================= */}
            {/* TAB: DYNAMIC HOMEPAGE SECTIONS */}
            {/* ========================================================= */}
            {activeTab === 'homepage' && (
              <div className="space-y-6">
                <div className="flex flex-col gap-4 bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-bold flex items-center gap-2">
                        <Home className="w-5 h-5 text-sky-600" />
                        <span>
                          {homepageSubTab === 'stats' && 'Homepage Statistics'}
                          {homepageSubTab === 'finalCta' && 'Final CTA & Social Links'}
                          {homepageSubTab === 'beforeAfter' && 'Before & After'}
                          {homepageSubTab === 'services' && 'Services & Pricing'}
                          {homepageSubTab === 'portfolio' && 'Portfolio'}
                          {homepageSubTab === 'testimonials' && 'Testimonials'}
                        </span>
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Edit content shown in this homepage section.
                      </p>
                    </div>

                    {(homepageSubTab === 'beforeAfter' || homepageSubTab === 'stats' || homepageSubTab === 'finalCta') && (
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleSaveHomepage()}
                          disabled={savingHomepage}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-md shadow-sky-600/20 transition-all hover:scale-105 disabled:opacity-50"
                        >
                          {savingHomepage ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Save className="w-4 h-4" />
                          )}
                          <span>Save Changes</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    {([
                      { id: 'stats', label: 'Stats' },
                      { id: 'finalCta', label: 'Final CTA' },
                      { id: 'beforeAfter', label: 'Before & After' },
                      { id: 'services', label: 'Services' },
                      { id: 'portfolio', label: 'Portfolio' },
                      { id: 'testimonials', label: 'Testimonials' },
                    ] as const).map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          setHomepageSubTab(sub.id);
                          if (sub.id === 'services') fetchServices();
                          if (sub.id === 'portfolio') fetchProjects();
                          if (sub.id === 'testimonials') fetchTestimonials();
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${homepageSubTab === sub.id
                          ? 'bg-sky-600 text-white shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                          }`}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>
                </div>

                {fetchingHomepage || !homepageSettings ? (
                  <div className="p-12 text-center text-slate-400 flex items-center justify-center gap-2 text-sm">
                    <Loader2 className="w-5 h-5 animate-spin text-sky-600" />
                    <span>Loading homepage...</span>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {homepageSubTab === 'beforeAfter' && (
                      <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Before & After Gallery</h3>
                            <p className="text-xs text-slate-500 mt-1">
                              Add or remove before-and-after image pairs.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={addBeforeAfterItem}
                            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shrink-0"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add Pair
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider mb-1">Section Title</label>
                            <input
                              type="text"
                              value={homepageSettings.beforeAfter.title}
                              onChange={(e) => setHomepageSettings({
                                ...homepageSettings,
                                beforeAfter: { ...homepageSettings.beforeAfter, title: e.target.value },
                              })}
                              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider mb-1">Section Subtitle</label>
                            <input
                              type="text"
                              value={homepageSettings.beforeAfter.subtitle}
                              onChange={(e) => setHomepageSettings({
                                ...homepageSettings,
                                beforeAfter: { ...homepageSettings.beforeAfter, subtitle: e.target.value },
                              })}
                              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm"
                            />
                          </div>
                        </div>

                        {(homepageSettings.beforeAfter.items || [])
                          .slice()
                          .sort((a, b) => a.order - b.order)
                          .map((item) => (
                            <div key={item.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
                              <div className="flex items-center justify-between gap-3">
                                <input
                                  type="text"
                                  aria-label="Comparison title"
                                  value={item.title}
                                  onChange={(e) => updateBeforeAfterItem(item.id, { title: e.target.value })}
                                  placeholder="Comparison title"
                                  className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm font-semibold"
                                />
                                <label className="flex items-center gap-2 text-xs font-semibold whitespace-nowrap">
                                  <input
                                    type="checkbox"
                                    checked={item.isActive}
                                    onChange={(e) => updateBeforeAfterItem(item.id, { isActive: e.target.checked })}
                                    className="accent-sky-600"
                                  />
                                  Published
                                </label>
                                <button
                                  type="button"
                                  onClick={() => removeBeforeAfterItem(item.id)}
                                  aria-label={`Remove ${item.title}`}
                                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {(['before', 'after'] as const).map((side) => {
                                  const imageUrl = side === 'before' ? item.beforeImage : item.afterImage;
                                  const field = side === 'before' ? 'beforeImage' : 'afterImage';
                                  const labelField = side === 'before' ? 'beforeLabel' : 'afterLabel';
                                  const labelValue = side === 'before' ? item.beforeLabel : item.afterLabel;
                                  return (
                                    <div key={side} className="space-y-2">
                                      <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold uppercase tracking-wider">{side} image</span>
                                        <button
                                          type="button"
                                          onClick={() => setMediaPicker({
                                            open: true,
                                            title: `Select ${side} image`,
                                            onSelect: (url) => updateBeforeAfterItem(item.id, { [field]: url }),
                                          })}
                                          className="text-[11px] font-bold text-sky-600 hover:text-sky-700"
                                        >
                                          Upload / Choose
                                        </button>
                                      </div>
                                      <input
                                        type="text"
                                        value={imageUrl}
                                        onChange={(e) => updateBeforeAfterItem(item.id, { [field]: e.target.value })}
                                        placeholder="/api/media/... or image URL"
                                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
                                      />
                                      {imageUrl && (
                                        <div className="flex items-center gap-2">
                                          <img src={imageUrl} alt={`${side} preview`} className="h-20 w-28 rounded-lg border object-cover" />
                                          <button
                                            type="button"
                                            onClick={() => updateBeforeAfterItem(item.id, { [field]: '' })}
                                            className="text-xs font-semibold text-rose-600 hover:text-rose-700"
                                          >
                                            Remove image
                                          </button>
                                        </div>
                                      )}
                                      <input
                                        type="text"
                                        value={labelValue}
                                        onChange={(e) => updateBeforeAfterItem(item.id, { [labelField]: e.target.value })}
                                        aria-label={`${side} image label`}
                                        placeholder={`${side} label`}
                                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
                                      />
                                    </div>
                                  );
                                })}
                              </div>
                              <label className="flex items-center gap-2 text-xs font-semibold">
                                Display order
                                <input
                                  type="number"
                                  min="1"
                                  value={item.order}
                                  onChange={(e) => updateBeforeAfterItem(item.id, { order: Math.max(1, Number(e.target.value) || 1) })}
                                  className="w-20 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                                />
                              </label>
                            </div>
                          ))}

                        {(homepageSettings.beforeAfter.items || []).length === 0 && (
                          <p className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500">
                            No comparisons yet. Add a pair to publish the Before & After section.
                          </p>
                        )}
                      </div>
                    )}

                    {/* 4. STATS & CLIENT LOGOS SUBTAB */}
                    {homepageSubTab === 'stats' && (
                      <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                        <div>
                          <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-1">
                            Studio Statistics Counters
                          </h3>
                          <p className="text-xs text-slate-500 mb-4">
                            Numeric metrics displayed on the homepage stats bar.
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {homepageSettings.stats.map((st, idx) => (
                              <div
                                key={idx}
                                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2"
                              >
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={st.value}
                                    onChange={(e) => {
                                      const updated = [...homepageSettings.stats];
                                      updated[idx].value = e.target.value;
                                      setHomepageSettings({ ...homepageSettings, stats: updated });
                                    }}
                                    placeholder="500K+"
                                    className="w-1/3 px-3 py-1.5 rounded-lg border font-bold text-sky-600 dark:text-sky-400 text-xs sm:text-sm bg-white dark:bg-slate-900"
                                  />
                                  <input
                                    type="text"
                                    value={st.label}
                                    onChange={(e) => {
                                      const updated = [...homepageSettings.stats];
                                      updated[idx].label = e.target.value;
                                      setHomepageSettings({ ...homepageSettings, stats: updated });
                                    }}
                                    placeholder="Images Delivered"
                                    className="w-2/3 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white dark:bg-slate-900 font-semibold"
                                  />
                                </div>
                                <input
                                  type="text"
                                  value={st.description || ''}
                                  onChange={(e) => {
                                    const updated = [...homepageSettings.stats];
                                    updated[idx].description = e.target.value;
                                    setHomepageSettings({ ...homepageSettings, stats: updated });
                                  }}
                                  placeholder="Description footnote..."
                                  className="w-full px-3 py-1.5 rounded-lg border text-[11px] bg-white dark:bg-slate-900 text-slate-500"
                                />
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                            <div>
                              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                Client Brand Logos / Names
                              </h4>
                              <p className="text-[11px] text-slate-400">
                                Add and update the logos shown on the homepage in Client Logos.
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveTab('brands');
                                  fetchBrands();
                                }}
                                className="text-xs font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800"
                              >
                                <Building2 className="w-3.5 h-3.5" />
                                <span>Open Client Logos ({brandsList.length})</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setHomepageSettings({
                                    ...homepageSettings,
                                    clientLogos: [...homepageSettings.clientLogos, { name: 'New Brand Client' }],
                                  });
                                }}
                                className="text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800"
                              >
                                <Plus className="w-3.5 h-3.5" /> Quick Add
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {homepageSettings.clientLogos.map((cl, idx) => (
                              <div
                                key={idx}
                                className="inline-flex items-center gap-2 p-1.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
                              >
                                <input
                                  type="text"
                                  value={cl.name}
                                  onChange={(e) => {
                                    const updated = [...homepageSettings.clientLogos];
                                    updated[idx].name = e.target.value;
                                    setHomepageSettings({ ...homepageSettings, clientLogos: updated });
                                  }}
                                  className="bg-transparent font-bold focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = homepageSettings.clientLogos.filter((_, i) => i !== idx);
                                    setHomepageSettings({ ...homepageSettings, clientLogos: updated });
                                  }}
                                  className="text-slate-400 hover:text-rose-500"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 7. FINAL CTA & SOCIALS SUBTAB */}
                    {homepageSubTab === 'finalCta' && (
                      <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                          Final Conversion Banner & Social Handles
                        </h3>

                        <div className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                                Button headline
                              </label>
                              <input
                                type="text"
                                value={homepageSettings.finalCta.title}
                                onChange={(e) =>
                                  setHomepageSettings({
                                    ...homepageSettings,
                                    finalCta: { ...homepageSettings.finalCta, title: e.target.value },
                                  })
                                }
                                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                                Contact / Order Email
                              </label>
                              <input
                                type="email"
                                value={homepageSettings.finalCta.email}
                                onChange={(e) =>
                                  setHomepageSettings({
                                    ...homepageSettings,
                                    finalCta: { ...homepageSettings.finalCta, email: e.target.value },
                                  })
                                }
                                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                              Button description
                            </label>
                            <textarea
                              rows={2}
                              value={homepageSettings.finalCta.description}
                              onChange={(e) =>
                                setHomepageSettings({
                                  ...homepageSettings,
                                  finalCta: { ...homepageSettings.finalCta, description: e.target.value },
                                })
                              }
                              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none"
                            />
                          </div>

                          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3">
                              Social Media Profiles
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                              <div>
                                <span className="block text-slate-400 mb-1">Facebook URL</span>
                                <input
                                  type="text"
                                  value={homepageSettings.socialLinks.facebook || ''}
                                  onChange={(e) =>
                                    setHomepageSettings({
                                      ...homepageSettings,
                                      socialLinks: { ...homepageSettings.socialLinks, facebook: e.target.value },
                                    })
                                  }
                                  className="w-full px-3 py-2 rounded-xl border bg-slate-50 dark:bg-slate-950"
                                />
                              </div>

                              <div>
                                <span className="block text-slate-400 mb-1">Instagram URL</span>
                                <input
                                  type="text"
                                  value={homepageSettings.socialLinks.instagram || ''}
                                  onChange={(e) =>
                                    setHomepageSettings({
                                      ...homepageSettings,
                                      socialLinks: { ...homepageSettings.socialLinks, instagram: e.target.value },
                                    })
                                  }
                                  className="w-full px-3 py-2 rounded-xl border bg-slate-50 dark:bg-slate-950"
                                />
                              </div>

                              <div>
                                <span className="block text-slate-400 mb-1">LinkedIn URL</span>
                                <input
                                  type="text"
                                  value={homepageSettings.socialLinks.linkedin || ''}
                                  onChange={(e) =>
                                    setHomepageSettings({
                                      ...homepageSettings,
                                      socialLinks: { ...homepageSettings.socialLinks, linkedin: e.target.value },
                                    })
                                  }
                                  className="w-full px-3 py-2 rounded-xl border bg-slate-50 dark:bg-slate-950"
                                />
                              </div>

                              <div>
                                <span className="block text-slate-400 mb-1">WhatsApp / Phone</span>
                                <input
                                  type="text"
                                  value={homepageSettings.socialLinks.whatsapp || ''}
                                  onChange={(e) =>
                                    setHomepageSettings({
                                      ...homepageSettings,
                                      socialLinks: { ...homepageSettings.socialLinks, whatsapp: e.target.value },
                                    })
                                  }
                                  className="w-full px-3 py-2 rounded-xl border bg-slate-50 dark:bg-slate-950"
                                />
                              </div>
                            </div>

                            <div className="mt-4 p-3.5 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                              <div>
                                <p className="font-bold text-sky-900 dark:text-sky-200">
                                  Looking for the full company profile?
                                </p>
                                <p className="text-slate-500 dark:text-slate-400 text-[11px]">
                                  Edit your company details, contact information and social links.
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveTab('contact');
                                  if (!contactSettings) fetchContactSettings();
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 text-white font-bold hover:bg-sky-500 transition-colors shrink-0 shadow-sm"
                              >
                                <Building2 className="w-3.5 h-3.5" />
                                <span>Open Company Profile</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ========================================================= */}
            {/* TAB: ABOUT US CMS */}
            {/* ========================================================= */}
            {(activeTab === 'about' || activeTab === 'team') && (
              fetchingAbout && !aboutSettings ? (
                <div className="bg-white dark:bg-slate-900 p-12 text-center rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-center gap-3 text-sm text-slate-500">
                  <Loader2 className="w-5 h-5 animate-spin text-sky-600" />
                  <span>Loading About Us...</span>
                </div>
              ) : aboutSettings ? (
                <AboutCMSView
                  key={activeTab === 'team' ? 'team-members-only' : 'full-about-cms'}
                  settings={aboutSettings}
                  setSettings={setAboutSettings}
                  onSave={handleSaveAbout}
                  saving={savingAbout}
                  teamOnly={activeTab === 'team'}
                  onOpenMediaPicker={(field, teamIdx, onSelect) => {
                    setActiveTeamMemberIndex(teamIdx ?? null);
                    setMediaPicker({
                      open: true,
                      title: `Select Image for About Us (${field})`,
                      targetField: field,
                      onSelect,
                    });
                  }}
                />
              ) : null
            )}

            {/* ========================================================= */}
            {/* TAB 0: EXECUTIVE OVERVIEW & ANALYTICS VIEW */}
            {/* ========================================================= */}
            {activeTab === 'overview' && (
              <OverviewAnalyticsView
                onNavigateTab={(tab) => {
                  if (tab === 'services' || tab === 'pricing' || tab === 'projects' || tab === 'testimonials') {
                    setActiveTab('homepage');
                    setHomepageSubTab(
                      tab === 'services' || tab === 'pricing'
                        ? 'services'
                        : tab === 'projects'
                          ? 'portfolio'
                          : 'testimonials'
                    );
                    if (tab === 'services' || tab === 'pricing') fetchServices();
                    if (tab === 'projects') fetchProjects();
                    if (tab === 'testimonials') fetchTestimonials();
                  } else if (tab === 'homepage') {
                    setActiveTab('homepage');
                    setHomepageSubTab('stats');
                  } else {
                    if (tab === 'contact' && !contactSettings) fetchContactSettings();
                    if (tab === 'seo' && !seoSettings) fetchSeoSettings();
                    if (tab === 'about' && !aboutSettings) fetchAbout();
                    setActiveTab(tab as TabType);
                  }
                }}
              />
            )}

            {/* ========================================================= */}
            {/* TAB 1: INQUIRIES & LEAD MANAGEMENT VIEW */}
            {/* ========================================================= */}
            {activeTab === 'inquiries' && (
              <InquiriesCMSView onShowToast={showToast} />
            )}

            {/* ========================================================= */}
            {/* TAB 2: SERVICES CMS VIEW */}
            {/* ========================================================= */}
            {activeTab === 'homepage' && homepageSubTab === 'services' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div>
                    <h2 className="text-lg font-bold">Services</h2>
                    <p className="text-xs text-slate-500">
                      Add and update the services shown on your website.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openNewServiceModal}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-md shadow-sky-600/20 transition-all hover:scale-105"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Service</span>
                  </button>
                </div>

                {fetchingServices ? (
                  <div className="p-12 text-center text-slate-400 flex items-center justify-center gap-2 text-sm">
                    <Loader2 className="w-5 h-5 animate-spin text-sky-600" />
                    <span>Loading services...</span>
                  </div>
                ) : services.length === 0 ? (
                  <div className="bg-white dark:bg-slate-900 p-12 text-center rounded-2xl border border-slate-200 dark:border-slate-800">
                    <p className="text-slate-500 text-sm mb-4">No services yet.</p>
                    <button
                      type="button"
                      onClick={openNewServiceModal}
                      className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold"
                    >
                      Create First Service
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {services.map((s) => (
                      <div
                        key={s._id}
                        className={`bg-white dark:bg-slate-900 rounded-2xl border ${s.isActive
                          ? 'border-slate-200 dark:border-slate-800'
                          : 'border-rose-200 dark:border-rose-950 opacity-60'
                          } overflow-hidden shadow-sm flex flex-col justify-between`}
                      >
                        <div>
                          {/* Thumbnail */}
                          <div className="relative aspect-[16/9] bg-slate-100 dark:bg-slate-800">
                            {s.afterImage || s.beforeImage ? (
                              <img
                                src={s.afterImage || s.beforeImage}
                                alt={s.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-400">
                                <ImageIcon className="w-8 h-8" />
                              </div>
                            )}
                            <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-slate-900/80 text-white text-[10px] font-bold">
                              {s.category}
                            </div>
                            {s.popular && (
                              <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-amber-500 text-white text-[10px] font-bold flex items-center gap-1">
                                <Star className="w-3 h-3" /> Popular
                              </div>
                            )}
                            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[11px] bg-slate-900/80 backdrop-blur-sm px-2.5 py-1 rounded-lg text-white">
                              <span className="font-extrabold text-sky-400">{s.startingPrice}</span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {s.turnaround || '24h'}
                              </span>
                            </div>
                          </div>

                          {/* Content */}
                          <div className="p-4 space-y-2">
                            <div className="flex items-center justify-between">
                              <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">
                                {s.title}
                              </h3>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${s.isActive
                                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                                  }`}
                              >
                                {s.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                              {s.shortDesc}
                            </p>
                            <div className="text-[11px] text-slate-400">
                              Page address: <code className="text-sky-600 font-mono">#{s.slug}</code>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between mt-3">
                          <button
                            type="button"
                            onClick={() => toggleServiceActive(s)}
                            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white font-semibold"
                          >
                            {s.isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5 text-emerald-500" />}
                            <span>{s.isActive ? 'Hide' : 'Publish'}</span>
                          </button>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditServiceModal(s)}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                              title="Edit Service"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteDialog({
                                  open: true,
                                  type: 'service',
                                  id: s._id,
                                  title: s.title,
                                })
                              }
                              className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-rose-600"
                              title="Delete Service"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ========================================================= */}
            {/* TAB 3: PORTFOLIO CMS VIEW */}
            {/* ========================================================= */}
            {activeTab === 'homepage' && homepageSubTab === 'portfolio' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div>
                    <h2 className="text-lg font-bold">Portfolio</h2>
                    <p className="text-xs text-slate-500">
                      Add and update the projects shown in your portfolio.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openNewProjectModal}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-md shadow-sky-600/20 transition-all hover:scale-105"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Project</span>
                  </button>
                </div>

                {fetchingProjects ? (
                  <div className="p-12 text-center text-slate-400 flex items-center justify-center gap-2 text-sm">
                    <Loader2 className="w-5 h-5 animate-spin text-sky-600" />
                    <span>Loading projects...</span>
                  </div>
                ) : projects.length === 0 ? (
                  <div className="bg-white dark:bg-slate-900 p-12 text-center rounded-2xl border border-slate-200 dark:border-slate-800">
                    <p className="text-slate-500 text-sm mb-4">No portfolio projects yet.</p>
                    <button
                      type="button"
                      onClick={openNewProjectModal}
                      className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold"
                    >
                      Create First Project
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {projects.map((p) => (
                      <div
                        key={p._id}
                        className={`bg-white dark:bg-slate-900 rounded-2xl border ${p.isActive
                          ? 'border-slate-200 dark:border-slate-800'
                          : 'border-rose-200 dark:border-rose-950 opacity-60'
                          } overflow-hidden shadow-sm flex flex-col justify-between`}
                      >
                        <div>
                          {/* Thumbnail */}
                          <div className="relative aspect-[16/10] bg-slate-100 dark:bg-slate-800">
                            {p.afterImage || p.beforeImage ? (
                              <img
                                src={p.afterImage || p.beforeImage}
                                alt={p.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-400">
                                <ImageIcon className="w-8 h-8" />
                              </div>
                            )}
                            <div className="absolute top-2 left-2 px-2.5 py-1 rounded-md bg-slate-900/80 text-white text-xs font-bold">
                              {p.category}
                            </div>
                            {p.isFeatured && (
                              <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-amber-500 text-white text-[10px] font-bold flex items-center gap-1">
                                <Sparkles className="w-3 h-3" /> Featured
                              </div>
                            )}
                            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-xs bg-slate-900/85 backdrop-blur-sm px-3 py-1.5 rounded-xl text-white">
                              <span className="text-slate-300">{p.clientType}</span>
                              <span className="flex items-center gap-1 text-emerald-400 font-bold">
                                <Clock className="w-3.5 h-3.5" /> {p.turnaroundTime}
                              </span>
                            </div>
                          </div>

                          {/* Content */}
                          <div className="p-5 space-y-2">
                            <div className="flex items-center justify-between">
                              <h3 className="font-bold text-base text-slate-900 dark:text-white line-clamp-1">
                                {p.title}
                              </h3>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${p.isActive
                                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                                  }`}
                              >
                                {p.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                              {p.description}
                            </p>
                            <div className="text-xs text-sky-600 dark:text-sky-400 font-semibold">
                              {p.metrics}
                            </div>

                            {p.gallery && p.gallery.length > 0 && (
                              <div className="pt-2">
                                <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
                                  Gallery ({p.gallery.length})
                                </span>
                                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                                  {p.gallery.map((imgUrl, gIdx) => (
                                    <img
                                      key={gIdx}
                                      src={imgUrl}
                                      alt={`Gallery ${gIdx + 1}`}
                                      className="w-10 h-10 rounded-lg object-cover border border-slate-200 dark:border-slate-800 shrink-0"
                                    />
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="p-5 pt-0 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between mt-3">
                          <button
                            type="button"
                            onClick={() => toggleProjectActive(p)}
                            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white font-semibold"
                          >
                            {p.isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5 text-emerald-500" />}
                            <span>{p.isActive ? 'Hide' : 'Publish'}</span>
                          </button>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditProjectModal(p)}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                              title="Edit Project"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteDialog({
                                  open: true,
                                  type: 'project',
                                  id: p._id,
                                  title: p.title,
                                })
                              }
                              className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-rose-600"
                              title="Delete Project"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ========================================================= */}
            {/* TAB: TESTIMONIALS & REVIEWS CMS VIEW */}
            {/* ========================================================= */}
            {activeTab === 'homepage' && homepageSubTab === 'testimonials' && (
              <TestimonialsCMSView
                testimonials={testimonialsList}
                total={testimonialsTotal}
                page={testimonialsPage}
                totalPages={testimonialsTotalPages}
                loading={fetchingTestimonials}
                search={testimonialSearch}
                setSearch={(val) => {
                  setTestimonialSearch(val);
                  fetchTestimonials(1, val);
                }}
                statusFilter={testimonialStatusFilter}
                setStatusFilter={(val) => {
                  setTestimonialStatusFilter(val);
                  fetchTestimonials(1, undefined, val);
                }}
                featuredFilter={testimonialFeaturedFilter}
                setFeaturedFilter={(val) => {
                  setTestimonialFeaturedFilter(val);
                  fetchTestimonials(1, undefined, undefined, val);
                }}
                ratingFilter={testimonialRatingFilter}
                setRatingFilter={(val) => {
                  setTestimonialRatingFilter(val);
                  fetchTestimonials(1, undefined, undefined, undefined, val);
                }}
                onPageChange={(p) => {
                  setTestimonialsPage(p);
                  fetchTestimonials(p);
                }}
                onRefresh={() => fetchTestimonials()}
                onSave={handleSaveTestimonial}
                onDelete={handleDeleteTestimonial}
                onToggleActive={handleToggleTestimonialActive}
                onToggleFeatured={handleToggleTestimonialFeatured}
                onOpenMediaPicker={(target, onSelect) => {
                  setMediaPicker({
                    open: true,
                    title: target === 'avatar' ? 'Select Client Photo' : 'Select Company Logo',
                    onSelect,
                  });
                }}
              />
            )}

            {/* ========================================================= */}
            {/* TAB: PRICING & PACKAGES CMS VIEW */}
            {/* ========================================================= */}
            {activeTab === 'pricing' && (
              <PricingCMSView
                packages={pricingPackages}
                services={services}
                loading={fetchingPricing}
                loadingServices={fetchingServices}
                onRefresh={() => {
                  void fetchPricingPackages();
                  void fetchServices();
                }}
                onSave={handleSavePricingPackage}
                onDelete={handleDeletePricingPackage}
                onToggleActive={handleTogglePricingActive}
                onTogglePopular={handleTogglePricingPopular}
                onToggleFeatured={handleTogglePricingFeatured}
              />
            )}

            {/* ========================================================= */}
            {/* TAB: CATEGORY MANAGEMENT */}
            {/* ========================================================= */}
            {activeTab === 'categories' && (
              <CategoryCMSView
                categories={categories}
                loading={fetchingCategories}
                onSave={saveCategory}
                onToggleStatus={toggleCategoryStatus}
                onDelete={deleteCategory}
              />
            )}

            {/* ========================================================= */}
            {/* TAB: CLIENT BRANDS & LOGOS CMS VIEW */}
            {/* ========================================================= */}
            {activeTab === 'brands' && (
              <BrandsCMSView
                brands={brandsList}
                loading={fetchingBrands}
                onRefresh={() => fetchBrands()}
                onSave={handleSaveBrand}
                onDelete={handleDeleteBrand}
                onToggleActive={handleToggleBrandActive}
                onToggleFeatured={handleToggleBrandFeatured}
                onOpenMediaPicker={(onSelect) => {
                  setMediaPicker({
                    open: true,
                    title: 'Choose client logo',
                    onSelect,
                  });
                }}
              />
            )}

            {/* ========================================================= */}
            {/* TAB: PROCESS & WORKFLOW CMS VIEW */}
            {/* ========================================================= */}
            {activeTab === 'process' && (
              homepageSettings ? (
                <ProcessCMSView
                  key={String(homepageSettings.updatedAt || 'process-tab')}
                  initialProcess={homepageSettings.process}
                  loading={savingHomepage}
                  onSave={handleSaveWorkflow}
                  onOpenMediaPicker={(onSelect) => {
                    setMediaPicker({
                      open: true,
                      title: 'Choose step image',
                      onSelect,
                    });
                  }}
                />
              ) : (
                <div className="py-20 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-sky-600 mb-2" />
                  <p className="text-xs text-slate-500">Loading workflow configuration...</p>
                </div>
              )
            )}

            {/* ========================================================= */}
            {/* TAB: COMPANY PROFILE CMS VIEW */}
            {/* ========================================================= */}
            {activeTab === 'contact' && (
              contactSettings ? (
                <ContactCMSView
                  key={contactSettings.updatedAt || 'contact-tab'}
                  initialSettings={contactSettings}
                  loading={fetchingContact}
                  onSave={handleSaveContactSettings}
                  onOpenMediaPicker={(onSelect, title) => {
                    setMediaPicker({
                      open: true,
                      title: title || 'Choose company image',
                      onSelect,
                    });
                  }}
                />
              ) : (
                <div className="py-20 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-sky-600 mb-2" />
                  <p className="text-xs text-slate-500">Loading company profile...</p>
                </div>
              )
            )}

            {/* ========================================================= */}
            {/* TAB: CENTRALIZED SEO & METADATA CMS VIEW */}
            {/* ========================================================= */}
            {activeTab === 'seo' && (
              seoSettings ? (
                <SeoCMSView
                  key={seoSettings.updatedAt || 'seo-tab'}
                  initialSettings={seoSettings}
                  loading={fetchingSeo}
                  onSave={handleSaveSeoSettings}
                  onOpenMediaPicker={(onSelect) => {
                    setMediaPicker({
                      open: true,
                      title: 'Choose sharing image',
                      onSelect,
                    });
                  }}
                />
              ) : (
                <div className="py-20 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-sky-600 mb-2" />
                  <p className="text-xs text-slate-500">Loading search and social settings...</p>
                </div>
              )
            )}

            {activeTab === 'gallery' && (
              <GalleryCMSView
                files={mediaFiles}
                loading={fetchingMedia}
                uploading={uploadingMedia}
                onUpload={handleUploadFiles}
                onUpdate={handleSaveMediaDetails}
                onReplace={handleReplaceMediaFile}
                onDelete={(file) => setDeleteDialog({
                  open: true,
                  type: 'media',
                  id: file.filename,
                  title: file.title,
                  file,
                })}
                onCopy={copyToClipboard}
              />
            )}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* SERVICE MODAL (CREATE / EDIT) */}
      {/* ========================================================= */}
      {serviceModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm overflow-hidden">
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 lg:p-8 max-h-[calc(100dvh-2rem)] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-sky-600" />
                <span>{editingService ? 'Edit Service' : 'Add New Service'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setServiceModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="space-y-4">
              <p className="text-xs text-slate-500">Fields marked * are required. Other fields are optional.</p>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Service details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Service Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={serviceForm.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setServiceForm((prev) => {
                        const prevAutoSlug = prev.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                        const shouldAutoSync = !prev.slug || prev.slug === prevAutoSlug;
                        return {
                          ...prev,
                          title,
                          slug: shouldAutoSync ? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : prev.slug,
                        };
                      });
                    }}
                    placeholder="e.g. Custom Web & Mobile Application Development"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Page URL ending *
                  </label>
                  <input
                    type="text"
                    required
                    value={serviceForm.slug}
                    onChange={(e) => setServiceForm({ ...serviceForm, slug: e.target.value })}
                    placeholder="custom-web-mobile-app"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  <p className="mt-1 text-[10px] text-slate-500">Use letters and hyphens, for example: photo-retouching.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold uppercase tracking-wider">
                      Category *
                    </label>
                    <span className="text-[10px] text-slate-400">Services only</span>
                  </div>
                  <select
                    required
                    value={serviceForm.category}
                    onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="" disabled>
                      {fetchingCategories ? 'Loading categories...' : 'Select a Services category'}
                    </option>
                    {categories
                      .filter(
                        (category) =>
                          category.type === 'service' &&
                          (category.isActive ||
                            normalizeCategoryName(category.name) ===
                            normalizeCategoryName(serviceForm.category))
                      )
                      .map((category) => (
                        <option key={category.id} value={category.name} disabled={!category.isActive}>
                          {category.name}{category.isActive ? '' : ' (Inactive)'}
                        </option>
                      ))}
                  </select>
                  {categories.every((category) => category.type !== 'service' || !category.isActive) && (
                    <p className="mt-1 text-[10px] text-amber-600">Add an active Services category in Category Management first.</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Service Price *
                  </label>
                  <input
                    type="text"
                    required
                    value={serviceForm.startingPrice}
                    onChange={(e) => setServiceForm({ ...serviceForm, startingPrice: e.target.value })}
                    placeholder="$0.99 / image"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none"
                  />
                  <p className="mt-1 text-[10px] text-slate-500">
                    This price is shown on both the Services and Pricing pages.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Delivery time (optional)
                  </label>
                  <input
                    type="text"
                    value={serviceForm.turnaround}
                    onChange={(e) => setServiceForm({ ...serviceForm, turnaround: e.target.value })}
                    placeholder="12-24 hours"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Short description *
                </label>
                <textarea
                  rows={2}
                  required
                  value={serviceForm.shortDesc}
                  onChange={(e) => setServiceForm({ ...serviceForm, shortDesc: e.target.value })}
                  placeholder="Concise overview for cards and listings..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Full description (optional)
                </label>
                <textarea
                  rows={3}
                  value={serviceForm.fullDesc}
                  onChange={(e) => setServiceForm({ ...serviceForm, fullDesc: e.target.value })}
                  placeholder="Detailed studio breakdown and technical deliverables..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none"
                />
              </div>

              {/* Images with Gallery CMS Picker */}
              <h4 className="pt-2 text-sm font-bold text-slate-800 dark:text-slate-200">Images (optional)</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold uppercase tracking-wider">
                      Main image
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setMediaPicker({
                          open: true,
                          title: 'Select Main Service Image',
                          targetField: 'service-after',
                        })
                      }
                      className="text-[11px] font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1"
                    >
                      <ImageIcon className="w-3 h-3" />
                      <span>Choose from Gallery</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={serviceForm.afterImage}
                    onChange={(e) => setServiceForm({ ...serviceForm, afterImage: e.target.value })}
                    placeholder="/api/media/... or https://..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none"
                  />
                  {serviceForm.afterImage && (
                    <div className="mt-2 flex items-center gap-2">
                      <img src={serviceForm.afterImage} alt="Service main preview" className="h-16 w-20 rounded-lg border object-cover" />
                      <button type="button" onClick={() => setServiceForm((prev) => ({ ...prev, afterImage: '' }))} className="text-xs font-semibold text-rose-600 hover:text-rose-700">
                        Remove image
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold uppercase tracking-wider">
                      Before image (optional)
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setMediaPicker({
                          open: true,
                          title: 'Select Before Image',
                          targetField: 'service-before',
                        })
                      }
                      className="text-[11px] font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1"
                    >
                      <ImageIcon className="w-3 h-3" />
                      <span>Choose from Gallery</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={serviceForm.beforeImage}
                    onChange={(e) => setServiceForm({ ...serviceForm, beforeImage: e.target.value })}
                    placeholder="Optional preview / showcase image"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none"
                  />
                  {serviceForm.beforeImage && (
                    <div className="mt-2 flex items-center gap-2">
                      <img src={serviceForm.beforeImage} alt="Service before preview" className="h-16 w-20 rounded-lg border object-cover" />
                      <button type="button" onClick={() => setServiceForm((prev) => ({ ...prev, beforeImage: '' }))} className="text-xs font-semibold text-rose-600 hover:text-rose-700">
                        Remove image
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold uppercase tracking-wider">
                    More service images (optional)
                  </label>
                  <button
                    type="button"
                    onClick={() => setMediaPicker({
                      open: true,
                      title: 'Add Images to Service Gallery',
                      multiple: true,
                      targetField: 'service-gallery',
                    })}
                    className="text-[11px] font-bold text-sky-600 hover:text-sky-700"
                  >
                    Choose images
                  </button>
                </div>
                {serviceForm.gallery.length > 0 ? (
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {serviceForm.gallery.map((imageUrl, imageIndex) => (
                      <div key={`${imageUrl}-${imageIndex}`} className="relative aspect-square rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 group">
                        <img src={imageUrl} alt={`Service gallery image ${imageIndex + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          aria-label={`Remove service gallery image ${imageIndex + 1}`}
                          onClick={() => setServiceForm((prev) => ({
                            ...prev,
                            gallery: prev.gallery.filter((_, index) => index !== imageIndex),
                          }))}
                          className="absolute top-1 right-1 p-1 rounded-md bg-rose-600 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No additional images attached.</p>
                )}
              </div>

              {/* Dynamic Features List */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Key features (optional)
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    placeholder="Add feature item..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (featureInput.trim()) {
                          setServiceForm((prev) => ({
                            ...prev,
                            features: [...prev.features, featureInput.trim()],
                          }));
                          setFeatureInput('');
                        }
                      }
                    }}
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (featureInput.trim()) {
                        setServiceForm((prev) => ({
                          ...prev,
                          features: [...prev.features, featureInput.trim()],
                        }));
                        setFeatureInput('');
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold hover:bg-slate-300 dark:hover:bg-slate-700"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {serviceForm.features.map((feat, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300"
                    >
                      <span>{feat}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setServiceForm((prev) => ({
                            ...prev,
                            features: prev.features.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-slate-400 hover:text-rose-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={serviceForm.isActive}
                    onChange={(e) => setServiceForm({ ...serviceForm, isActive: e.target.checked })}
                    className="rounded text-sky-600 focus:ring-sky-500"
                  />
                  <span>Show on website</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={serviceForm.popular}
                    onChange={(e) => setServiceForm({ ...serviceForm, popular: e.target.checked })}
                    className="rounded text-sky-600 focus:ring-sky-500"
                  />
                  <span>Mark as popular</span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setServiceModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingService}
                  className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-md shadow-sky-600/20 disabled:opacity-50 flex items-center gap-2"
                >
                  {savingService && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingService ? 'Save Changes' : 'Add Service'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* PROJECT MODAL (CREATE / EDIT) */}
      {/* ========================================================= */}
      {projectModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm overflow-hidden">
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 lg:p-8 max-h-[calc(100dvh-2rem)] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-sky-600" />
                <span>{editingProject ? 'Edit Portfolio Project' : 'Add New Portfolio Project'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setProjectModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-4">
              <p className="text-xs text-slate-500">Fields marked * are required. Other fields are optional.</p>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Project details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={projectForm.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setProjectForm((prev) => {
                        const prevAutoSlug = prev.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                        const shouldAutoSync = !prev.slug || prev.slug === prevAutoSlug;
                        return {
                          ...prev,
                          title,
                          slug: shouldAutoSync ? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : prev.slug,
                        };
                      });
                    }}
                    placeholder="e.g. Luxury Watch Macro Refinement"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Page URL ending *
                  </label>
                  <input
                    type="text"
                    required
                    value={projectForm.slug}
                    onChange={(e) => setProjectForm({ ...projectForm, slug: e.target.value })}
                    placeholder="luxury-watch-macro-refinement"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  <p className="mt-1 text-[10px] text-slate-500">Use letters and hyphens, for example: luxury-watch.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Category *
                  </label>
                  <select
                    required
                    value={projectForm.category}
                    onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="" disabled>
                      {fetchingCategories ? 'Loading categories...' : 'Select a Portfolio category'}
                    </option>
                    {categories
                      .filter((category) => category.type === 'portfolio' && (category.isActive || category.name === projectForm.category))
                      .map((category) => (
                        <option key={category.id} value={category.name} disabled={!category.isActive}>
                          {category.name}{category.isActive ? '' : ' (Inactive)'}
                        </option>
                      ))}
                  </select>
                  {categories.every((category) => category.type !== 'portfolio' || !category.isActive) && (
                    <p className="mt-1 text-[10px] text-amber-600">Add an active Portfolio category in Category Management first.</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Client name (optional)
                  </label>
                  <input
                    type="text"
                    value={projectForm.clientType}
                    onChange={(e) => setProjectForm({ ...projectForm, clientType: e.target.value })}
                    placeholder="e.g. Swiss Timepiece Brand"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Delivery time (optional)
                  </label>
                  <input
                    type="text"
                    value={projectForm.turnaroundTime}
                    onChange={(e) => setProjectForm({ ...projectForm, turnaroundTime: e.target.value })}
                    placeholder="12 Hours"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Project description *
                </label>
                <textarea
                  rows={2}
                  required
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                  placeholder="Explain the scope of retouching work performed..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Project highlights (optional)
                </label>
                <input
                  type="text"
                  value={projectForm.metrics}
                  onChange={(e) => setProjectForm({ ...projectForm, metrics: e.target.value })}
                  placeholder="e.g. 99.9% Cleanliness • 4K Export"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none"
                />
              </div>

              {/* Before/After with Media Picker */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold uppercase tracking-wider">
                      Before Image URL
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setMediaPicker({
                          open: true,
                          title: 'Select Before Image',
                          targetField: 'project-before',
                        })
                      }
                      className="text-[11px] font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1"
                    >
                      <ImageIcon className="w-3 h-3" />
                      <span>Choose from Gallery</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={projectForm.beforeImage}
                    onChange={(e) => setProjectForm({ ...projectForm, beforeImage: e.target.value })}
                    placeholder="/api/media/... or https://..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none"
                  />
                  {projectForm.beforeImage && (
                    <div className="mt-2 flex items-center gap-2">
                      <img src={projectForm.beforeImage} alt="Project before preview" className="h-16 w-20 rounded-lg border object-cover" />
                      <button type="button" onClick={() => setProjectForm((prev) => ({ ...prev, beforeImage: '' }))} className="text-xs font-semibold text-rose-600 hover:text-rose-700">
                        Remove image
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold uppercase tracking-wider">
                      After Image URL
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setMediaPicker({
                          open: true,
                          title: 'Select After Image',
                          targetField: 'project-after',
                        })
                      }
                      className="text-[11px] font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1"
                    >
                      <ImageIcon className="w-3 h-3" />
                      <span>Choose from Gallery</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={projectForm.afterImage}
                    onChange={(e) => setProjectForm({ ...projectForm, afterImage: e.target.value })}
                    placeholder="/api/media/... or https://..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none"
                  />
                  {projectForm.afterImage && (
                    <div className="mt-2 flex items-center gap-2">
                      <img src={projectForm.afterImage} alt="Project after preview" className="h-16 w-20 rounded-lg border object-cover" />
                      <button type="button" onClick={() => setProjectForm((prev) => ({ ...prev, afterImage: '' }))} className="text-xs font-semibold text-rose-600 hover:text-rose-700">
                        Remove image
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Gallery Images */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold uppercase tracking-wider">
                    Gallery Images ({projectForm.gallery.length})
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setMediaPicker({
                        open: true,
                        title: 'Add Images to Project Gallery',
                        multiple: true,
                        targetField: 'project-gallery',
                      })
                    }
                    className="text-[11px] font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>+ Add Images from Library</span>
                  </button>
                </div>

                {projectForm.gallery.length > 0 ? (
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                    {projectForm.gallery.map((imgUrl, gIdx) => (
                      <div key={gIdx} className="relative aspect-square rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 group">
                        <img src={imgUrl} alt={`Gallery item ${gIdx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setProjectForm((prev) => ({
                              ...prev,
                              gallery: prev.gallery.filter((_, i) => i !== gIdx),
                            }))
                          }
                          className="absolute top-1 right-1 p-1 rounded-md bg-rose-600 text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No additional gallery images attached.</p>
                )}
              </div>

              {/* Tags */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Tags
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="Add tag..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (tagInput.trim()) {
                          setProjectForm((prev) => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
                          setTagInput('');
                        }
                      }
                    }}
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (tagInput.trim()) {
                        setProjectForm((prev) => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
                        setTagInput('');
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold hover:bg-slate-300 dark:hover:bg-slate-700"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {projectForm.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setProjectForm((prev) => ({
                            ...prev,
                            tags: prev.tags.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-slate-400 hover:text-rose-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={projectForm.isActive}
                    onChange={(e) => setProjectForm({ ...projectForm, isActive: e.target.checked })}
                    className="rounded text-sky-600 focus:ring-sky-500"
                  />
                  <span>Active & Published</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={projectForm.isFeatured}
                    onChange={(e) => setProjectForm({ ...projectForm, isFeatured: e.target.checked })}
                    className="rounded text-sky-600 focus:ring-sky-500"
                  />
                  <span>Featured Project</span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setProjectModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProject}
                  className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-md shadow-sky-600/20 disabled:opacity-50 flex items-center gap-2"
                >
                  {savingProject && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingProject ? 'Save Changes' : 'Create Project'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MEDIA SELECTOR MODAL (PICKER FOR FORMS) */}
      {/* ========================================================= */}
      {mediaPicker && (
        <GalleryImagePicker
          title={mediaPicker.title}
          files={mediaFiles}
          loading={fetchingMedia}
          uploading={uploadingMedia}
          multiple={mediaPicker.multiple}
          onSelect={selectMediaItem}
          onUpload={handleUploadFiles}
          onClose={() => setMediaPicker(null)}
        />
      )}

      {/* ========================================================= */}
      {/* DELETE CONFIRMATION MODAL */}
      {/* ========================================================= */}
      {deleteDialog && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm">
          {deleteDialog.type === 'media' && deleteDialog.file ? (
            <div className="w-full max-w-xl max-h-[calc(100dvh-2rem)] overflow-y-auto no-scrollbar space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950">
                  <Trash2 className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">Manage Gallery image</h4>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Choose how to handle <strong>{deleteDialog.title}</strong> and its current website references.
                  </p>
                </div>
              </div>

              {deleteDialog.file.usage?.length ? (
                <div className="max-h-48 overflow-y-auto no-scrollbar rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/60 dark:bg-amber-950/20">
                  <p className="text-xs font-bold text-amber-800 dark:text-amber-300">
                    Used in {deleteDialog.file.usage.length} location{deleteDialog.file.usage.length === 1 ? '' : 's'}
                  </p>
                  <ul className="mt-2 space-y-2">
                    {deleteDialog.file.usage.map((usage, index) => (
                      <li
                        key={`${usage.collection}-${usage.documentId}-${usage.fieldPath}-${index}`}
                        className="break-all text-[11px] text-slate-600 dark:text-slate-300"
                      >
                        <span className="font-semibold">{usage.label}</span>
                        <span className="text-slate-400"> · {usage.fieldPath}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
                  This image is not currently referenced by website content.
                </p>
              )}

              <div className="grid gap-2 sm:grid-cols-2">
                {deleteDialog.file.usage?.length ? (
                  <>
                    <button
                      type="button"
                      onClick={() => openGalleryReferenceReplacement(deleteDialog.file!)}
                      className="rounded-xl border border-sky-200 px-3 py-2.5 text-xs font-bold text-sky-700 hover:bg-sky-50 dark:border-sky-900 dark:text-sky-300 dark:hover:bg-sky-950/40"
                    >
                      Replace uses with another Gallery image
                    </button>
                    <button
                      type="button"
                      onClick={() => void detachGalleryImageUsages(deleteDialog.file!)}
                      className="rounded-xl border border-amber-200 px-3 py-2.5 text-xs font-bold text-amber-800 hover:bg-amber-50 dark:border-amber-900 dark:text-amber-300 dark:hover:bg-amber-950/40"
                    >
                      Detach references (keep image)
                    </button>
                    <button
                      type="button"
                      onClick={() => void confirmDelete(true)}
                      className="rounded-xl bg-rose-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-rose-700 sm:col-span-2"
                    >
                      Detach all references and delete image
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => void confirmDelete()}
                    className="rounded-xl bg-rose-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-rose-700 sm:col-span-2"
                  >
                    Confirm delete image
                  </button>
                )}
              </div>

              <div className="flex justify-end border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setDeleteDialog(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950">
                <Trash2 className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white">Confirm Delete</h4>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Are you sure you want to delete &ldquo;{deleteDialog.title}&rdquo;? This action cannot be undone.
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteDialog(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void confirmDelete()}
                  className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-rose-600/20 hover:bg-rose-700"
                >
                  Yes, Delete
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* UNIVERSAL CONFIRMATION MODAL (UPDATE & ACTIONS) */}
      {/* ========================================================= */}
      {confirmDialog && (
        <AdminConfirmModal
          isOpen={confirmDialog.isOpen}
          type={confirmDialog.type || 'update'}
          title={confirmDialog.title}
          message={confirmDialog.message}
          confirmText={confirmDialog.confirmText}
          cancelText={confirmDialog.cancelText}
          onConfirm={confirmDialog.onConfirm}
          onCancel={() => {
            confirmDialog.onCancel?.();
            setConfirmDialog(null);
          }}
        />
      )}
    </div>
  );
}
