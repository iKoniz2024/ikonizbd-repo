import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getActiveSortedServices,
  matchesPricingServiceFilter,
  resolveInitialPricingServiceForm,
  resolvePricingServiceSelection,
  type PricingServiceOption,
} from './pricing-service';

const MOCK_SERVICES: PricingServiceOption[] = [
  { _id: '6740a1', slug: 'clipping-path', title: 'Clipping Path', isActive: true, order: 2 },
  { _id: '6740a2', slug: 'beauty-retouch', title: 'Beauty Retouching', isActive: true, order: 1 },
  { _id: '6740a3', slug: 'archived-service', title: 'Archived Service', isActive: false, order: 3 },
];

test('getActiveSortedServices excludes inactive services and sorts by order', () => {
  const result = getActiveSortedServices(MOCK_SERVICES);
  assert.deepEqual(
    result.map((s) => s._id),
    ['6740a2', '6740a1']
  );
});

test('resolvePricingServiceSelection saves selected serviceId, slug, and title', () => {
  const selected = resolvePricingServiceSelection('6740a1', MOCK_SERVICES);
  assert.deepEqual(selected, {
    serviceId: '6740a1',
    serviceSlug: 'clipping-path',
    serviceTitle: 'Clipping Path',
  });

  const cleared = resolvePricingServiceSelection('', MOCK_SERVICES);
  assert.deepEqual(cleared, {
    serviceId: '',
    serviceSlug: 'all',
    serviceTitle: 'All Services',
  });
});

test('resolveInitialPricingServiceForm preserves legacy packages without serviceId', () => {
  const legacyPkg = {
    serviceId: '',
    serviceSlug: 'clipping-path',
    serviceTitle: 'Clipping Path',
  };
  const resolved = resolveInitialPricingServiceForm(legacyPkg, MOCK_SERVICES);
  assert.deepEqual(resolved, {
    serviceId: '6740a1',
    serviceSlug: 'clipping-path',
    serviceTitle: 'Clipping Path',
  });
});

test('matchesPricingServiceFilter matches both new serviceId and legacy serviceSlug packages', () => {
  assert.equal(
    matchesPricingServiceFilter({ serviceId: '6740a1', serviceSlug: 'clipping-path' }, '6740a1', MOCK_SERVICES),
    true
  );
  assert.equal(
    matchesPricingServiceFilter({ serviceId: '', serviceSlug: 'clipping-path' }, '6740a1', MOCK_SERVICES),
    true
  );
  assert.equal(
    matchesPricingServiceFilter({ serviceId: '6740a2', serviceSlug: 'beauty-retouch' }, '6740a1', MOCK_SERVICES),
    false
  );
});
